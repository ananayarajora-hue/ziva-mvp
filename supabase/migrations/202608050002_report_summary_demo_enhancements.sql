insert into public.reports (
  id, reference_code, location_id, location_name, latitude, longitude,
  organisation_id, title, source, category,
  priority, verification_status, report_status, report_date, completed_by,
  disaster_type, population_total, population_affected, injured, displaced,
  population_source, affected_population_location, accessible, road_status,
  road_access, security_concerns, immediate_needs, vulnerable_groups,
  response_actions, stock_status, assigned_to, next_action, notes,
  submitted_at, verified_at
) values (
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
  population_affected = excluded.population_affected,
  road_status = excluded.road_status,
  road_access = excluded.road_access,
  stock_status = excluded.stock_status,
  next_action = excluded.next_action,
  notes = excluded.notes;
