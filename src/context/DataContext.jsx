import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { createDemoWorkspace } from '../lib/demoData'
import { rankResourcePartners } from '../lib/resourceEngine'
import { isDemoMode, isSupabaseConfigured } from '../lib/supabase'
import * as repository from '../services/zivaRepository'
import { useAuth } from './AuthContext.jsx'

const DataContext = createContext(null)
const DEMO_WORKSPACE_KEY = 'ziva-demo-workspace-v5'
const useDemoWorkspace = isDemoMode || !isSupabaseConfigured

function loadDemoWorkspace() {
  const stored = localStorage.getItem(DEMO_WORKSPACE_KEY)
  if (stored) {
    try {
      return JSON.parse(stored)
    } catch {
      localStorage.removeItem(DEMO_WORKSPACE_KEY)
    }
  }
  const seeded = createDemoWorkspace()
  localStorage.setItem(DEMO_WORKSPACE_KEY, JSON.stringify(seeded))
  return seeded
}

function withRelations(workspace) {
  const organisationsById = new Map(workspace.organisations.map((org) => [org.id, org]))
  return {
    ...workspace,
    reports: workspace.reports.map((report) => ({
      ...report,
      organisation: organisationsById.get(report.organisation_id) || null,
    })),
    inventory: workspace.inventory.map((item) => ({
      ...item,
      organisation: organisationsById.get(item.organisation_id) || null,
    })),
    requests: workspace.requests.map((request) => ({
      ...request,
      requesting_organisation:
        organisationsById.get(request.requesting_organisation_id) || null,
      assigned_organisation:
        organisationsById.get(request.assigned_organisation_id) || null,
      recommended_organisation:
        organisationsById.get(request.recommended_organisation_id) || null,
    })),
  }
}

function persistDemo(nextWorkspace) {
  localStorage.setItem(DEMO_WORKSPACE_KEY, JSON.stringify(nextWorkspace))
  return withRelations(nextWorkspace)
}

function randomId(prefix) {
  const cryptoId = globalThis.crypto?.randomUUID?.()
  return cryptoId || `${prefix}-${Date.now()}-${Math.round(Math.random() * 100000)}`
}

function resourceLabel(resourceKey) {
  return (
    {
      medical_kits: 'Responder medical kits',
      water_packs: 'Water purification packs',
      food_packs: 'Food packs',
      shelter_kits: 'Shelter kits',
    }[resourceKey] || resourceKey
  )
}

function applyDemoRequestAction(workspace, requestId, action, organisationId, note = '') {
  const next = structuredClone(workspace)
  const request = next.requests.find((item) => item.id === requestId)
  if (!request) throw new Error('Resource request not found')
  const event = {
    id: randomId('event'),
    request_id: requestId,
    event_type: action,
    organisation_id: organisationId || request.assigned_organisation_id || null,
    note,
    created_at: new Date().toISOString(),
  }

  if (action === 'send') {
    request.status = 'sent'
    request.assigned_organisation_id = organisationId
  }

  if (action === 'reject') {
    const rejected = request.assigned_organisation_id || organisationId
    request.status = 'rejected'
    request.rejected_organisation_ids = [
      ...(request.rejected_organisation_ids || []),
      rejected,
    ].filter(Boolean)
    request.assigned_organisation_id = null
  }

  if (action === 'accept') {
    const assignedOrganisationId = request.assigned_organisation_id || organisationId
    const stock = next.inventory.find(
      (item) =>
        item.organisation_id === assignedOrganisationId &&
        item.resource_key === request.resource_key,
    )
    if (!stock || stock.available <= 0) throw new Error('No available stock')
    const allocation = Math.min(Number(request.quantity), Number(stock.available))
    stock.available -= allocation
    stock.deployed += allocation
    request.status = 'accepted'
    request.assigned_organisation_id = assignedOrganisationId
    request.quantity_allocated = allocation
    request.accepted_at = new Date().toISOString()
    next.deployments.push({
      id: randomId('deployment'),
      organisation_id: assignedOrganisationId,
      resource_request_id: request.id,
      location_id: request.location_id,
      resource_key: request.resource_key,
      quantity: allocation,
      status: 'dispatched',
      dispatched_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
    })
  }

  if (action === 'fulfil') {
    request.status = 'fulfilled'
    request.fulfilled_at = new Date().toISOString()
    next.deployments = next.deployments.map((deployment) =>
      deployment.resource_request_id === request.id
        ? { ...deployment, status: 'delivered', delivered_at: new Date().toISOString() }
        : deployment,
    )
  }

  request.updated_at = new Date().toISOString()
  next.requestEvents.push(event)
  return next
}

export function DataProvider({ children }) {
  const { user, profile } = useAuth()
  const [workspace, setWorkspace] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const next = useDemoWorkspace
        ? withRelations(loadDemoWorkspace())
        : await repository.fetchWorkspace()
      setWorkspace(next)
    } catch (fetchError) {
      setError(fetchError.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!user) return
    refresh()
    if (useDemoWorkspace) return undefined
    return repository.subscribeToWorkspace(refresh)
  }, [refresh, user])

  function updateDemo(mutator) {
    const base = withRelations(loadDemoWorkspace())
    const raw = structuredClone({
      ...base,
      reports: base.reports.map(({ organisation, ...report }) => report),
      inventory: base.inventory.map(({ organisation, ...item }) => item),
      requests: base.requests.map(
        ({
          requesting_organisation,
          assigned_organisation,
          recommended_organisation,
          ...request
        }) => request,
      ),
    })
    const next = mutator(raw)
    const related = persistDemo(next)
    setWorkspace(related)
    return related
  }

  async function reviewAlert(locationId, note = 'Reviewed by operations') {
    if (useDemoWorkspace) {
      updateDemo((current) => ({
        ...current,
        alertReviews: [
          ...current.alertReviews.filter((review) => review.location_id !== locationId),
          {
            location_id: locationId,
            reviewed_by: profile?.id,
            reviewed_at: new Date().toISOString(),
            action_note: note,
          },
        ],
      }))
      return
    }
    await repository.markAlertReviewed(locationId, note)
    await refresh()
  }

  async function actionRequest(requestId, action, organisationId, note = '') {
    if (useDemoWorkspace) {
      const updatedWorkspace = updateDemo((current) =>
        applyDemoRequestAction(current, requestId, action, organisationId, note),
      )
      return updatedWorkspace.requests.find((request) => request.id === requestId)
    }
    const updatedRequest = await repository.actionResourceRequest(
      requestId,
      action,
      organisationId,
      note,
    )
    await refresh()
    return updatedRequest
  }

  async function resetDemoWorkspace() {
    if (useDemoWorkspace) {
      const seeded = createDemoWorkspace()
      localStorage.setItem(DEMO_WORKSPACE_KEY, JSON.stringify(seeded))
      setWorkspace(withRelations(seeded))
      return
    }
    await refresh()
  }

  async function createRequest(values) {
    if (useDemoWorkspace) {
      updateDemo((current) => ({
        ...current,
        requests: [
          {
            id: randomId('request'),
            request_code: `REQ-${Date.now().toString().slice(-6)}`,
            requested_by: profile?.id,
            status: 'pending_review',
            rejected_organisation_ids: [],
            requested_at: new Date().toISOString(),
            quantity_allocated: 0,
            ...values,
          },
          ...current.requests,
        ],
      }))
      return
    }
    await repository.createResourceRequest(values)
    await refresh()
  }

  async function saveRoute(route) {
    if (useDemoWorkspace) {
      const plan = {
        id: randomId('route'),
        name: route.isAlternative ? 'Alternative route' : 'Suggested route',
        team_name: route.team.name,
        start_name: route.start.name,
        start_latitude: route.start.latitude,
        start_longitude: route.start.longitude,
        vehicle: route.team.vehicles[0],
        estimated_distance_km: route.estimatedDistanceKm,
        estimated_travel_minutes: route.estimatedTravelMinutes,
        is_alternative: route.isAlternative,
        status: 'pending_review',
        generated_by: profile?.id,
        created_at: new Date().toISOString(),
        stops: route.stops.map((stop) => ({
          id: randomId('route-stop'),
          location_id: stop.id,
          stop_order: stop.order,
          reason: stop.reason,
          distance_km: stop.legDistanceKm,
          travel_minutes: stop.travelMinutes,
          road_status: stop.road_status,
          warning: stop.road_warning,
        })),
      }
      updateDemo((current) => ({
        ...current,
        routePlans: [plan, ...current.routePlans],
      }))
      return plan
    }
    const plan = await repository.createRoutePlan(route, route.team.vehicles[0])
    await refresh()
    return plan
  }

  async function approveRoute(routePlanId, approved = true) {
    if (useDemoWorkspace) {
      updateDemo((current) => ({
        ...current,
        routePlans: current.routePlans.map((plan) =>
          plan.id === routePlanId
            ? {
                ...plan,
                status: approved ? 'approved' : 'rejected',
                approved_by: profile?.id,
                approved_at: new Date().toISOString(),
              }
            : plan,
        ),
      }))
      return
    }
    await repository.approveRoutePlan(routePlanId, approved)
    await refresh()
  }

  async function updateReport(reportId, patch) {
    if (useDemoWorkspace) {
      updateDemo((current) => ({
        ...current,
        reports: current.reports.map((report) =>
          report.id === reportId ? { ...report, ...patch } : report,
        ),
      }))
      return
    }
    await repository.updateReport(reportId, patch)
    await refresh()
  }

  async function updateInventoryItem(inventoryId, patch) {
    if (useDemoWorkspace) {
      updateDemo((current) => ({
        ...current,
        inventory: current.inventory.map((item) =>
          item.id === inventoryId
            ? {
                ...item,
                ...patch,
                updated_at: new Date().toISOString(),
              }
            : item,
        ),
      }))
      return
    }
    await repository.updateInventoryItem(inventoryId, patch)
    await refresh()
  }

  async function submitReport(form, files = []) {
    if (useDemoWorkspace) {
      updateDemo((current) => {
        const id = randomId('report')
        const immediateNeeds = form.immediateNeeds.filter(
          (need) => need.description || need.people || need.severity !== 'Low',
        )
        const report = {
          id,
          reference_code: `ZV-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`,
          location_id: form.locationId || null,
          location_name: form.locationName,
          latitude: Number(form.latitude) || null,
          longitude: Number(form.longitude) || null,
          created_by: profile?.id,
          organisation_id: form.organisationId || profile?.organisation_id || null,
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
          population_total: Number(form.totalPopulation) || null,
          population_affected: Number(form.numberAffected) || null,
          dead: Number(form.dead) || 0,
          injured: Number(form.injured) || 0,
          missing: Number(form.missing) || 0,
          displaced: Number(form.displaced) || 0,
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
          submitted_at: new Date().toISOString(),
        }
        const requests =
          form.resourceRequestNeeded === 'yes'
            ? [
                {
                  id: randomId('request'),
                  request_code: `REQ-${Date.now().toString().slice(-6)}`,
                  report_id: id,
                  location_id: form.locationId || null,
                  requesting_organisation_id:
                    form.organisationId || profile?.organisation_id || null,
                  resource_key: form.requestedResourceKey,
                  resource_label: resourceLabel(form.requestedResourceKey),
                  quantity: Number(form.requestedQuantity),
                  quantity_allocated: 0,
                  urgency: form.resourceUrgency,
                  reason: form.resourceRequestReason,
                  status: 'pending_review',
                  rejected_organisation_ids: [],
                  requested_at: new Date().toISOString(),
                },
              ]
            : []
        return {
          ...current,
          reports: [report, ...current.reports],
          requests: [...requests, ...current.requests],
        }
      })
      return
    }
    await repository.submitFieldReport(form, files)
    await refresh()
  }

  const value = useMemo(() => {
    const data = workspace || {
      locations: [],
      reports: [],
      organisations: [],
      inventory: [],
      requests: [],
      requestEvents: [],
      deployments: [],
      alertReviews: [],
      routePlans: [],
      attachments: [],
      sharedInformation: [],
    }
    return {
      ...data,
      loading,
      error,
      refresh,
      reviewAlert,
      actionRequest,
      createRequest,
      saveRoute,
      approveRoute,
      updateReport,
      updateInventoryItem,
      submitReport,
      resetDemoWorkspace,
      useDemoWorkspace,
      rankPartners: (request) =>
        rankResourcePartners(request, data.organisations, data.inventory, data.locations),
    }
  }, [workspace, loading, error, refresh])

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData() {
  const context = useContext(DataContext)
  if (!context) throw new Error('useData must be used inside DataProvider')
  return context
}
