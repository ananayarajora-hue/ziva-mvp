import { requireSupabase } from '../lib/supabase'

function unwrap(result) {
  if (result.error) throw result.error
  return result.data
}

export async function fetchWorkspace() {
  const client = requireSupabase()
  const [
    locations,
    reports,
    organisations,
    inventory,
    requests,
    requestEvents,
    deployments,
    alertReviews,
    routePlans,
    attachments,
    sharedInformation,
  ] = await Promise.all([
    client.from('locations').select('*').order('priority', { ascending: false }),
    client
      .from('reports')
      .select('*, organisation:organisations!reports_organisation_id_fkey(*)')
      .order('submitted_at', { ascending: false }),
    client.from('organisations').select('*').order('owner_type').order('name'),
    client
      .from('inventory')
      .select('*, organisation:organisations!inventory_organisation_id_fkey(*)')
      .order('item_name'),
    client
      .from('resource_requests')
      .select(
        '*, requesting_organisation:organisations!resource_requests_requesting_organisation_id_fkey(*), assigned_organisation:organisations!resource_requests_assigned_organisation_id_fkey(*), recommended_organisation:organisations!resource_requests_recommended_organisation_id_fkey(*)',
      )
      .order('requested_at', { ascending: false }),
    client.from('resource_request_events').select('*').order('created_at'),
    client.from('deployments').select('*').order('created_at', { ascending: false }),
    client.from('alert_reviews').select('*'),
    client
      .from('route_plans')
      .select('*, stops:route_stops(*)')
      .order('created_at', { ascending: false }),
    client.from('report_attachments').select('*'),
    client
      .from('shared_information')
      .select('*')
      .order('created_at', { ascending: false }),
  ])

  return {
    locations: unwrap(locations),
    reports: unwrap(reports),
    organisations: unwrap(organisations),
    inventory: unwrap(inventory),
    requests: unwrap(requests),
    requestEvents: unwrap(requestEvents),
    deployments: unwrap(deployments),
    alertReviews: unwrap(alertReviews),
    routePlans: unwrap(routePlans).map((route) => ({
      ...route,
      stops: [...(route.stops || [])].sort((a, b) => a.stop_order - b.stop_order),
    })),
    attachments: unwrap(attachments),
    sharedInformation: unwrap(sharedInformation),
  }
}

export function subscribeToWorkspace(onChange) {
  const client = requireSupabase()
  const tables = [
    'reports',
    'resource_requests',
    'inventory',
    'deployments',
    'route_plans',
    'alert_reviews',
  ]
  const channel = tables.reduce(
    (current, table) =>
      current.on(
        'postgres_changes',
        { event: '*', schema: 'public', table },
        () => onChange(table),
      ),
    client.channel('ziva-workspace'),
  )

  channel.subscribe()
  return () => client.removeChannel(channel)
}

export async function markAlertReviewed(locationId, note = '') {
  const client = requireSupabase()
  const {
    data: { user },
  } = await client.auth.getUser()
  return unwrap(
    await client.from('alert_reviews').upsert(
      {
        location_id: locationId,
        reviewed_by: user.id,
        action_note: note,
        reviewed_at: new Date().toISOString(),
      },
      { onConflict: 'location_id,reviewed_by' },
    ),
  )
}

export async function createResourceRequest(values) {
  const client = requireSupabase()
  const {
    data: { user },
  } = await client.auth.getUser()
  const payload = {
    request_code: `REQ-${Date.now().toString().slice(-8)}`,
    requested_by: user.id,
    status: 'pending_review',
    rejected_organisation_ids: [],
    ...values,
  }
  return unwrap(await client.from('resource_requests').insert(payload).select().single())
}

export async function actionResourceRequest(requestId, action, organisationId, note = '') {
  const client = requireSupabase()
  return unwrap(
    await client.rpc('action_resource_request', {
      p_request_id: requestId,
      p_action: action,
      p_organisation_id: organisationId || null,
      p_note: note || null,
    }),
  )
}

export async function updateReport(reportId, patch) {
  const client = requireSupabase()
  return unwrap(
    await client.from('reports').update(patch).eq('id', reportId).select().single(),
  )
}

export async function updateInventoryItem(inventoryId, patch) {
  const client = requireSupabase()
  return unwrap(
    await client
      .from('inventory')
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq('id', inventoryId)
      .select()
      .single(),
  )
}

export async function createRoutePlan(route, vehicle = '4x4') {
  const client = requireSupabase()
  const {
    data: { user },
  } = await client.auth.getUser()
  const plan = unwrap(
    await client
      .from('route_plans')
      .insert({
        name: route.isAlternative ? 'Alternative route' : 'Suggested route',
        team_name: route.team.name,
        start_name: route.start.name,
        start_latitude: route.start.latitude,
        start_longitude: route.start.longitude,
        vehicle,
        estimated_distance_km: route.estimatedDistanceKm,
        estimated_travel_minutes: route.estimatedTravelMinutes,
        is_alternative: route.isAlternative,
        status: 'pending_review',
        generated_by: user.id,
      })
      .select()
      .single(),
  )

  const stops = route.stops.map((stop) => ({
    route_plan_id: plan.id,
    location_id: stop.id,
    stop_order: stop.order,
    reason: stop.reason,
    distance_km: stop.legDistanceKm,
    travel_minutes: stop.travelMinutes,
    road_status: stop.road_status,
    warning: stop.road_warning,
  }))
  if (stops.length) unwrap(await client.from('route_stops').insert(stops))
  return plan
}

export async function approveRoutePlan(routePlanId, approved) {
  const client = requireSupabase()
  const {
    data: { user },
  } = await client.auth.getUser()
  return unwrap(
    await client
      .from('route_plans')
      .update({
        status: approved ? 'approved' : 'rejected',
        approved_by: user.id,
        approved_at: new Date().toISOString(),
      })
      .eq('id', routePlanId)
      .select()
      .single(),
  )
}

function numberOrNull(value) {
  if (value === '' || value === undefined || value === null) return null
  const number = Number(value)
  return Number.isFinite(number) ? number : null
}

export async function submitFieldReport(form, files = []) {
  const client = requireSupabase()
  const {
    data: { user },
  } = await client.auth.getUser()
  const immediateNeeds = form.immediateNeeds.filter(
    (need) => need.description || need.people || need.severity !== 'Low',
  )
  const reportPayload = {
    reference_code: `ZV-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`,
    location_id: form.locationId || null,
    location_name: form.locationName,
    latitude: numberOrNull(form.latitude),
    longitude: numberOrNull(form.longitude),
    created_by: user.id,
    organisation_id: form.organisationId || null,
    title: form.title || `${form.priority} ${form.category} assessment`,
    source: 'Mobile assessment',
    category: form.category,
    priority: form.priority,
    verification_status: 'Unverified',
    report_status: 'open',
    report_date: form.reportDate,
    incident_date: form.incidentDate || null,
    completed_by: form.completedBy,
    country: form.country,
    disaster_type: form.disasterType,
    region: form.region,
    district: form.district,
    subdistrict: form.subdistrict,
    population_total: numberOrNull(form.totalPopulation),
    population_affected: numberOrNull(form.numberAffected),
    dead: numberOrNull(form.dead) || 0,
    injured: numberOrNull(form.injured) || 0,
    missing: numberOrNull(form.missing) || 0,
    displaced: numberOrNull(form.displaced) || 0,
    population_source: form.populationSource,
    affected_population_location: form.affectedPopulationLocation,
    accessible: form.accessible,
    population_moving: form.populationMoving === 'Yes',
    movement_destination: form.movementDestination,
    road_status: form.roadStatus.toLowerCase(),
    road_access: form.roadAccess,
    security_concerns: form.securityConcerns,
    access_source: form.accessSource,
    immediate_needs: immediateNeeds,
    vulnerable_groups: form.vulnerableGroups,
    response_actions: form.responseActions,
    stock_status: form.stockStatus,
    assigned_to: form.organisationsAssigned,
    notes: form.submissionNotes,
    source_references: form.sourceReferences,
  }
  const report = unwrap(
    await client.from('reports').insert(reportPayload).select().single(),
  )

  const uploaded = []
  for (const file of files) {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-')
    const storagePath = `${user.id}/${report.id}/${crypto.randomUUID()}-${safeName}`
    unwrap(
      await client.storage
        .from('report-evidence')
        .upload(storagePath, file, { contentType: file.type, upsert: false }),
    )
    const attachment = unwrap(
      await client
        .from('report_attachments')
        .insert({
          report_id: report.id,
          uploaded_by: user.id,
          storage_path: storagePath,
          file_name: file.name,
          content_type: file.type,
          size_bytes: file.size,
        })
        .select()
        .single(),
    )
    uploaded.push(attachment)
  }

  let resourceRequest = null
  if (form.resourceRequestNeeded === 'yes') {
    resourceRequest = await createResourceRequest({
      report_id: report.id,
      location_id: form.locationId || null,
      requesting_organisation_id: form.organisationId || null,
      resource_key: form.requestedResourceKey,
      resource_label: form.requestedResourceLabel,
      quantity: Number(form.requestedQuantity),
      urgency: form.resourceUrgency,
      reason: form.resourceRequestReason,
    })
  }

  return { report, attachments: uploaded, resourceRequest }
}

export async function createSignedAttachmentUrl(storagePath) {
  const client = requireSupabase()
  const result = await client.storage
    .from('report-evidence')
    .createSignedUrl(storagePath, 60 * 10)
  return unwrap(result).signedUrl
}
