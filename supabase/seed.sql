insert into public.organisations (
  id, name, owner_type, organisation_type, activity, location_name,
  latitude, longitude, status, deployment_summary, map_layer,
  activity_short, families_reached, map_color
) values
  ('00000000-0000-4000-8000-000000000001', 'Ziva Team Alpha', 'ziva_internal', 'Field response team', 'Rapid assessment and medical first response', 'Cebu Operations Centre', 10.3157, 123.8854, 'available', 'Standby at Cebu Operations Centre', 'Rescue', 'Ziva medical route team', 0, '#ff6b3d'),
  ('00000000-0000-4000-8000-000000000002', 'Ziva Operations Desk', 'ziva_internal', 'Coordination cell', 'Verification, routing, approvals, and partner requests', 'Cebu Operations Centre', 10.3157, 123.8854, 'active', 'Managing report verification and dispatch approvals', 'Assessment', 'Operations desk', 0, '#f2c94c'),
  ('00000000-0000-4000-8000-000000000003', 'WaterAid Cebu', 'external_partner', 'NGO', 'Water trucking and purification support', 'Barangay Mabini', 10.3529, 123.8921, 'active', 'One truck assigned to Mabini', 'Relief', 'Water relief team', 280, '#7c3aed'),
  ('00000000-0000-4000-8000-000000000004', 'Cebu Health Cluster', 'external_partner', 'Cluster partner', 'Clinic support and medicine restock', 'Barangay Guadalupe', 10.3341, 123.8742, 'active', 'Clinic support team in Guadalupe', 'Medical', 'Medical support unit', 145, '#2878d8'),
  ('00000000-0000-4000-8000-000000000005', 'WFP Food Distribution Charlie', 'external_partner', 'NGO', 'Food distribution', 'Carreta', 10.3149, 123.9104, 'available', 'Food distribution team available for reassignment', 'Food', 'Food Distribution Charlie', 450, '#36b46c'),
  ('00000000-0000-4000-8000-000000000006', 'Philippine Red Cross Flood Relief Alpha', 'external_partner', 'NGO', 'Flood relief and rescue support', 'Barangay Pasil', 10.2943, 123.8939, 'active', 'Flood relief team monitoring closed-road evacuation zone', 'Rescue', 'Flood Relief Team Alpha', 210, '#ff6b3d'),
  ('00000000-0000-4000-8000-000000000007', 'UNICEF Medical Unit Bravo', 'external_partner', 'UN agency', 'Mobile health kit deployment and child protection checks', 'Barangay Guadalupe', 10.3341, 123.8742, 'active', 'Medical Unit Bravo is supporting clinic overflow in Guadalupe', 'Medical', 'Medical Unit Bravo', 320, '#2878d8')
on conflict (id) do update set
  name = excluded.name,
  activity = excluded.activity,
  status = excluded.status,
  deployment_summary = excluded.deployment_summary,
  map_layer = excluded.map_layer,
  activity_short = excluded.activity_short,
  families_reached = excluded.families_reached,
  map_color = excluded.map_color;

insert into public.locations (
  id, name, latitude, longitude, need, need_category, medical_urgency,
  priority, assigned_organisations, assessed, organisations_covering,
  last_updated_at, road_status, road_warning, security_status,
  required_vehicle, community_reached, status
) values
  ('san-roque', 'Barangay San Roque', 10.3298, 123.9144, 'Critical medical support', 'Medical', 'critical', 5, 0, true, 0, now() - interval '3 hours', 'open', 'Passable for 4x4 vehicles. Expect debris on shoulder roads.', 'clear', '4x4', false, 'critical'),
  ('mabini', 'Barangay Mabini', 10.3529, 123.8921, 'Water shortage', 'Water', 'moderate', 4, 1, true, 1, now() - interval '14 hours', 'partial', 'Northern access is partially blocked. Use the coastal road.', 'clear', 'truck', true, 'warning'),
  ('esperanza', 'Barangay Esperanza', 10.2865, 123.9302, 'Unassessed community', 'Assessment', 'unknown', 4, 0, false, 0, null, 'open', 'Main route open. Confirm bridge condition before departure.', 'clear', '4x4', false, 'warning'),
  ('guadalupe', 'Barangay Guadalupe', 10.3341, 123.8742, 'Medicine restock', 'Medical', 'moderate', 3, 1, true, 1, now() - interval '10 hours', 'open', 'Open. Short access route available from the operations centre.', 'clear', 'van', true, 'active'),
  ('talamban', 'Barangay Talamban', 10.3713, 123.9169, 'Food distribution', 'Food', 'moderate', 3, 0, true, 0, now() - interval '8 hours', 'unsafe', 'Security incident reported on the approach road.', 'active concern', 'truck', false, 'critical'),
  ('pasil', 'Barangay Pasil', 10.2943, 123.8939, 'Evacuation support', 'Evacuation', 'high', 4, 2, true, 2, now() - interval '2 hours', 'closed', 'Main road closed due to flooding.', 'clear', 'boat', false, 'critical')
on conflict (id) do update set
  need = excluded.need,
  medical_urgency = excluded.medical_urgency,
  road_status = excluded.road_status,
  road_warning = excluded.road_warning,
  status = excluded.status;

insert into public.inventory (
  organisation_id, resource_key, item_name, available, deployed, unit, notes
) values
  ('00000000-0000-4000-8000-000000000002', 'medical_vehicle', '4x4 Medical Response Unit', 1, 0, 'vehicle', 'Ready for field movement'),
  ('00000000-0000-4000-8000-000000000002', 'utility_truck', 'High-clearance utility truck', 1, 0, 'vehicle', 'Use for partial roads'),
  ('00000000-0000-4000-8000-000000000002', 'medical_kits', 'Responder medical kits', 18, 4, 'kits', 'Prioritise urgent care sites'),
  ('00000000-0000-4000-8000-000000000002', 'water_packs', 'Water purification packs', 42, 498, 'packs', 'Critical shortage; AI flags for immediate review'),
  ('00000000-0000-4000-8000-000000000002', 'food_packs', 'Food packs', 420, 160, 'packs', 'Ready for partner delivery'),
  ('00000000-0000-4000-8000-000000000002', 'shelter_kits', 'Shelter kits', 90, 35, 'kits', 'Can support temporary shelter requests'),
  ('00000000-0000-4000-8000-000000000003', 'water_packs', 'Water purification packs', 320, 120, 'packs', 'Partner water stock'),
  ('00000000-0000-4000-8000-000000000004', 'medical_kits', 'Responder medical kits', 26, 10, 'kits', 'Partner clinic stock'),
  ('00000000-0000-4000-8000-000000000005', 'food_packs', 'Food packs', 850, 300, 'packs', 'Mobile kitchen stock'),
  ('00000000-0000-4000-8000-000000000006', 'shelter_kits', 'Shelter kits', 180, 40, 'kits', 'Emergency shelter stock'),
  ('00000000-0000-4000-8000-000000000007', 'medical_kits', 'Responder medical kits', 6, 34, 'kits', 'UNICEF field-unit stock is running low')
on conflict (organisation_id, resource_key) do update set
  item_name = excluded.item_name,
  available = excluded.available,
  deployed = excluded.deployed,
  notes = excluded.notes;

insert into public.reports (
  id, reference_code, location_id, location_name, latitude, longitude,
  organisation_id, title, source, category,
  priority, verification_status, report_status, report_date, completed_by,
  disaster_type, population_total, population_affected, injured, displaced,
  population_source, affected_population_location, accessible, road_status,
  road_access, security_concerns, immediate_needs, vulnerable_groups,
  response_actions, stock_status, assigned_to, next_action, notes,
  submitted_at, verified_at
) values
  (
    '10000000-0000-4000-8000-000000000001', 'ZV-2026-001', 'san-roque',
    'Barangay San Roque', 10.3298, 123.9144,
    '00000000-0000-4000-8000-000000000001', 'Urgent medical cases',
    'Mobile assessment', 'Medical', 'Critical', 'Verified', 'open', current_date,
    'Field Reporter A. Cruz', 'Typhoon', 640, 640, 29, 126,
    'Field count and barangay register', 'San Roque Elementary School', 'Partial',
    'open', 'Open to 4x4 vehicles. Debris on shoulder roads.',
    'No active incident. Crowd control support requested near school entrance.',
    '[{"category":"Health","severity":"Critical","description":"Trauma care and evacuation","people":30,"items":["Trauma dressings","Oral rehydration salts","Ambulance referral","Temporary clinic table"]}]',
    '{"children":188,"seniors":74,"peopleWithDisabilities":21,"pregnantLactating":16}',
    '{"authorityResponse":"Barangay volunteers operating triage point","actionsCompleted":"Initial triage","actionsPlanned":"Medical evacuation"}',
    'Team has 4 medical kits left and expects to run out within two hours.',
    'Unassigned - AI recommends Ziva Team Alpha plus Health Cluster support',
    'Approve medical route and send partner resource request for 12 medical kits.',
    'Patients are gathered at San Roque Elementary School. Local volunteers can assist with triage.',
    now() - interval '3 hours', now() - interval '2 hours 53 minutes'
  ),
  (
    '10000000-0000-4000-8000-000000000002', 'ZV-2026-002', 'mabini',
    'Barangay Mabini', 10.3529, 123.8921,
    '00000000-0000-4000-8000-000000000003', 'Water supply interrupted',
    'Partner update', 'Water', 'High', 'Verified', 'open', current_date - 1,
    'WaterAid Cebu coordinator', 'Typhoon', 1180, 1180, 0, 0,
    'Partner field count', 'Barangay centre', 'Partial', 'partial',
    'Northern access blocked; coastal route usable for trucks.',
    'Clear, but bridge condition needs confirmation.',
    '[{"category":"Water and sanitation","severity":"High","description":"Drinking water shortage","people":1180,"items":["Water purification packs","Water trucking","Jerry cans","Updated field check"]}]',
    '{}', '{"ngoResponse":"One water truck deployed yesterday"}',
    'Partner stock is below half-day coverage. Ziva has 240 packs available.',
    'WaterAid Cebu', 'Request updated report and prepare 150 water purification packs.',
    'Last confirmed distribution was yesterday evening.', now() - interval '14 hours',
    now() - interval '13 hours 40 minutes'
  ),
  (
    '10000000-0000-4000-8000-000000000003', 'ZV-2026-003', 'esperanza',
    'Barangay Esperanza', 10.2865, 123.9302,
    '00000000-0000-4000-8000-000000000002', 'No recent assessment',
    'Operator manual input', 'Assessment', 'High', 'Unverified', 'open', current_date,
    'Operations Manager', 'Typhoon', null, null, 0, 0, 'Unknown', 'Unknown',
    'Yes', 'open', 'Open road; bridge condition should be confirmed.',
    'No security issue reported.',
    '[{"category":"Assessment","severity":"High","description":"Rapid assessment required","items":["Community contact confirmation","Road check"]}]',
    '{}', '{}', 'No supplies assigned until assessment is complete.',
    'Unassigned - AI recommends assessment stop',
    'Send assessment team before committing relief stock.',
    'Community has not yet been reached by any listed organisation.',
    now() - interval '1 hour', null
  ),
  (
    '10000000-0000-4000-8000-000000000004', 'ZV-2026-004', 'guadalupe',
    'Barangay Guadalupe', 10.3341, 123.8742,
    '00000000-0000-4000-8000-000000000004', 'Medicine restock requested',
    'Cluster update', 'Medical', 'Medium', 'Verified', 'open', current_date - 1,
    'Health Cluster duty officer', 'Typhoon', 900, 900, 0, 0, 'Clinic register',
    'Guadalupe clinic', 'Yes', 'open',
    'Open, short van route from operations centre.', 'Clear.',
    '[{"category":"Health","severity":"Medium","description":"Routine clinic restock","people":900,"items":["Antibiotics","Paracetamol","Basic wound-care stock"]}]',
    '{}', '{"ngoResponse":"Clinic support team active"}',
    'Health Cluster has 26 medical kits and Ziva has 18 kits.',
    'Cebu Health Cluster',
    'Do not prioritise above San Roque unless new medical urgency appears.',
    'Valid restock request; lower urgency than active trauma reports.',
    now() - interval '10 hours', now() - interval '9 hours 40 minutes'
  ),
  (
    '10000000-0000-4000-8000-000000000005', 'ZV-2026-005', 'pasil',
    'Barangay Pasil', 10.2943, 123.8939,
    '00000000-0000-4000-8000-000000000006', 'Evacuation access blocked',
    'Partner field report', 'Evacuation', 'Critical', 'Verified', 'open', current_date,
    'Philippine Red Cross Flood Relief Alpha', 'Flooding after typhoon',
    980, 760, 7, 214,
    'Door-to-door rapid count and evacuation centre register',
    'Pasil riverside blocks and temporary school shelter', 'No', 'closed',
    'Main road closed due to flooding. High-clearance vehicles cannot enter from the north; boat access is possible from the south quay.',
    'No active security incident reported. Crowd management needed around the shelter entrance.',
    '[{"category":"Evacuation","severity":"Critical","description":"Evacuation support and dry shelter transfer","people":214,"items":["Boat transfer support","Evacuation registration","Blankets","Lighting"]},{"category":"Water and sanitation","severity":"High","description":"Safe drinking water for temporary shelter","people":760,"items":["Water purification packs","Jerry cans","Hygiene kits"]}]',
    '{"children":236,"seniors":91,"peopleWithDisabilities":18,"pregnantLactating":12}',
    '{"ngoResponse":"Flood relief team is holding at the southern access point","actionsCompleted":"Initial shelter headcount","actionsPlanned":"Boat-supported evacuation and water distribution"}',
    'Flood relief team has limited shelter stock and no spare water packs for a full 24-hour cycle.',
    'Philippine Red Cross Flood Relief Alpha',
    'Do not send a normal road team. Approve alternative south-quay access and request water packs from the nearest partner.',
    'Main road is closed. AI should surface affected people, evacuation needs, and partner resource options before dispatch.',
    now() - interval '2 hours', now() - interval '1 hour 48 minutes'
  )
on conflict (id) do update set
  title = excluded.title,
  priority = excluded.priority,
  verification_status = excluded.verification_status,
  notes = excluded.notes;

insert into public.resource_requests (
  id, request_code, report_id, location_id, requesting_organisation_id,
  resource_key, resource_label, quantity, urgency, reason, status,
  recommended_organisation_id, requested_at
) values
  (
    '20000000-0000-4000-8000-000000000001', 'REQ-1001',
    '10000000-0000-4000-8000-000000000001', 'san-roque',
    '00000000-0000-4000-8000-000000000001', 'medical_kits',
    'Responder medical kits', 12, 'Critical',
    'Responder team reports medical kits will run out within two hours.',
    'pending_review', '00000000-0000-4000-8000-000000000004',
    now() - interval '35 minutes'
  ),
  (
    '20000000-0000-4000-8000-000000000002', 'REQ-1002',
    '10000000-0000-4000-8000-000000000002', 'mabini',
    '00000000-0000-4000-8000-000000000003', 'water_packs',
    'Water purification packs', 150, 'High',
    'Water distribution stock is below half-day coverage.',
    'pending_review', '00000000-0000-4000-8000-000000000003',
    now() - interval '10 minutes'
  ),
  (
    '20000000-0000-4000-8000-000000000003', 'REQ-1003',
    '10000000-0000-4000-8000-000000000004', 'guadalupe',
    '00000000-0000-4000-8000-000000000007', 'medical_kits',
    'Responder medical kits', 24, 'High',
    'UNICEF Medical Unit Bravo reports six kits left while clinic overflow is increasing.',
    'pending_review', '00000000-0000-4000-8000-000000000004',
    now() - interval '3 minutes'
  )
on conflict (id) do update set
  reason = excluded.reason,
  urgency = excluded.urgency,
  recommended_organisation_id = excluded.recommended_organisation_id;

insert into public.resource_request_events (
  id, request_id, event_type, organisation_id, note, created_at
) values
  (
    '21000000-0000-4000-8000-000000000001',
    '20000000-0000-4000-8000-000000000001',
    'ai_scan',
    '00000000-0000-4000-8000-000000000004',
    'AI scan recommends Cebu Health Cluster because it has medical kits and is near the community.',
    now() - interval '30 minutes'
  ),
  (
    '21000000-0000-4000-8000-000000000002',
    '20000000-0000-4000-8000-000000000002',
    'ai_scan',
    '00000000-0000-4000-8000-000000000003',
    'AI scan recommends WaterAid Cebu because it has the matching water stock and already works near Mabini.',
    now() - interval '8 minutes'
  ),
  (
    '21000000-0000-4000-8000-000000000003',
    '20000000-0000-4000-8000-000000000003',
    'ai_scan',
    '00000000-0000-4000-8000-000000000004',
    'AI scan recommends Cebu Health Cluster because it has enough medical kits, is near Guadalupe, and UNICEF has low local stock.',
    now() - interval '2 minutes'
  )
on conflict (id) do update set
  note = excluded.note,
  organisation_id = excluded.organisation_id;

insert into public.deployments (
  id, organisation_id, resource_request_id, location_id, resource_key,
  quantity, status, dispatched_at, created_at
) values
  (
    '22000000-0000-4000-8000-000000000001',
    '00000000-0000-4000-8000-000000000004',
    '20000000-0000-4000-8000-000000000001',
    'san-roque',
    'medical_kits',
    12,
    'dispatched',
    now() - interval '24 minutes',
    now() - interval '24 minutes'
  ),
  (
    '22000000-0000-4000-8000-000000000002',
    '00000000-0000-4000-8000-000000000003',
    '20000000-0000-4000-8000-000000000002',
    'mabini',
    'water_packs',
    150,
    'reserved',
    null,
    now() - interval '12 minutes'
  ),
  (
    '22000000-0000-4000-8000-000000000003',
    '00000000-0000-4000-8000-000000000005',
    null,
    'talamban',
    'food_packs',
    220,
    'dispatched',
    now() - interval '90 minutes',
    now() - interval '90 minutes'
  )
on conflict (id) do update set
  status = excluded.status,
  quantity = excluded.quantity,
  dispatched_at = excluded.dispatched_at;

insert into public.shared_information (id, title, category, content, source_name)
values
  ('30000000-0000-4000-8000-000000000001', 'Cebu road access update', 'Access', 'Coastal access to Mabini remains passable for high-clearance trucks. Confirm bridge condition before dispatch.', 'Cebu Operations Centre'),
  ('30000000-0000-4000-8000-000000000002', 'Medical referral pathway', 'Health', 'Urgent referrals should be coordinated through the Cebu Health Cluster duty officer before movement.', 'Cebu Health Cluster'),
  ('30000000-0000-4000-8000-000000000003', 'Security advisory', 'Security', 'Avoid the Talamban approach until the active security concern has been cleared by operations.', 'Operations Security Desk'),
  ('30000000-0000-4000-8000-000000000004', 'Location naming note', 'Operations', 'Barangay names in this demo are communities or affected locations, not organisations. Organisations are listed separately as Ziva teams or external partners.', 'Ziva Operations Desk')
on conflict (id) do update set content = excluded.content;
