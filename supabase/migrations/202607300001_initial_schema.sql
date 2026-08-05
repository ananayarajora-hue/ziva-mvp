create extension if not exists pgcrypto;

create table if not exists public.organisations (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  owner_type text not null check (owner_type in ('ziva_internal', 'external_partner')),
  organisation_type text not null,
  activity text not null default '',
  location_name text not null default '',
  latitude double precision,
  longitude double precision,
  status text not null default 'available'
    check (status in ('available', 'active', 'deployed', 'offline')),
  deployment_summary text not null default '',
  map_layer text,
  activity_short text,
  families_reached integer not null default 0,
  map_color text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null default 'field_reporter'
    check (role in ('operations_manager', 'field_reporter', 'partner')),
  organisation_id uuid references public.organisations(id) on delete set null,
  phone text,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.locations (
  id text primary key,
  name text not null unique,
  latitude double precision not null,
  longitude double precision not null,
  need text not null,
  need_category text not null,
  medical_urgency text not null default 'unknown',
  priority integer not null default 1 check (priority between 1 and 5),
  assigned_organisations integer not null default 0,
  assessed boolean not null default false,
  organisations_covering integer not null default 0,
  last_updated_at timestamptz,
  road_status text not null default 'open'
    check (road_status in ('open', 'partial', 'closed', 'unsafe')),
  road_warning text not null default '',
  security_status text not null default 'clear',
  required_vehicle text,
  community_reached boolean not null default false,
  status text not null default 'warning'
    check (status in ('critical', 'warning', 'active')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  location_id text references public.locations(id) on delete set null,
  location_name text not null,
  latitude double precision,
  longitude double precision,
  created_by uuid references public.profiles(id) on delete set null,
  organisation_id uuid references public.organisations(id) on delete set null,
  title text not null,
  source text not null default 'Mobile assessment',
  category text not null,
  priority text not null check (priority in ('Critical', 'High', 'Medium', 'Low')),
  verification_status text not null default 'Unverified'
    check (verification_status in ('Unverified', 'Verified', 'Rejected')),
  report_status text not null default 'open'
    check (report_status in ('open', 'actioned', 'closed')),
  report_date date not null default current_date,
  incident_date date,
  completed_by text not null,
  country text not null default 'Philippines',
  disaster_type text,
  region text,
  district text,
  subdistrict text,
  population_total integer,
  population_affected integer,
  dead integer not null default 0,
  injured integer not null default 0,
  missing integer not null default 0,
  displaced integer not null default 0,
  population_source text,
  affected_population_location text,
  accessible text,
  population_moving boolean not null default false,
  movement_destination text,
  road_status text,
  road_access text,
  security_concerns text,
  access_source text,
  immediate_needs jsonb not null default '[]'::jsonb,
  vulnerable_groups jsonb not null default '{}'::jsonb,
  response_actions jsonb not null default '{}'::jsonb,
  stock_status text,
  assigned_to text,
  next_action text,
  notes text,
  source_references text,
  submitted_at timestamptz not null default now(),
  verified_at timestamptz,
  verified_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

create table if not exists public.report_attachments (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete cascade,
  uploaded_by uuid not null references public.profiles(id) on delete cascade,
  storage_path text not null,
  file_name text not null,
  content_type text,
  size_bytes bigint,
  created_at timestamptz not null default now()
);

create table if not exists public.inventory (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  resource_key text not null,
  item_name text not null,
  available integer not null default 0 check (available >= 0),
  deployed integer not null default 0 check (deployed >= 0),
  reserved integer not null default 0 check (reserved >= 0),
  unit text not null default 'units',
  notes text not null default '',
  updated_at timestamptz not null default now(),
  unique (organisation_id, resource_key)
);

create table if not exists public.resource_requests (
  id uuid primary key default gen_random_uuid(),
  request_code text not null unique,
  report_id uuid references public.reports(id) on delete set null,
  location_id text references public.locations(id) on delete set null,
  requested_by uuid references public.profiles(id) on delete set null,
  requesting_organisation_id uuid references public.organisations(id) on delete set null,
  resource_key text not null,
  resource_label text not null,
  quantity integer not null check (quantity > 0),
  quantity_allocated integer not null default 0 check (quantity_allocated >= 0),
  urgency text not null check (urgency in ('Critical', 'High', 'Medium', 'Low')),
  reason text not null,
  status text not null default 'pending_review'
    check (status in ('pending_review', 'sent', 'accepted', 'rejected', 'fulfilled', 'cancelled')),
  recommended_organisation_id uuid references public.organisations(id) on delete set null,
  assigned_organisation_id uuid references public.organisations(id) on delete set null,
  rejected_organisation_ids uuid[] not null default '{}',
  requested_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  accepted_at timestamptz,
  fulfilled_at timestamptz
);

create table if not exists public.resource_request_events (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.resource_requests(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  event_type text not null,
  organisation_id uuid references public.organisations(id) on delete set null,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists public.deployments (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  resource_request_id uuid references public.resource_requests(id) on delete set null,
  location_id text references public.locations(id) on delete set null,
  resource_key text not null,
  quantity integer not null check (quantity > 0),
  status text not null default 'dispatched'
    check (status in ('reserved', 'dispatched', 'delivered', 'returned', 'cancelled')),
  dispatched_at timestamptz,
  delivered_at timestamptz,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.route_plans (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Suggested route',
  team_name text not null,
  start_name text not null,
  start_latitude double precision not null,
  start_longitude double precision not null,
  vehicle text not null,
  estimated_distance_km numeric(8, 1) not null,
  estimated_travel_minutes integer not null,
  is_alternative boolean not null default false,
  status text not null default 'draft'
    check (status in ('draft', 'pending_review', 'approved', 'rejected', 'assigned')),
  generated_by uuid references public.profiles(id) on delete set null,
  approved_by uuid references public.profiles(id) on delete set null,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.route_stops (
  id uuid primary key default gen_random_uuid(),
  route_plan_id uuid not null references public.route_plans(id) on delete cascade,
  location_id text not null references public.locations(id) on delete cascade,
  stop_order integer not null check (stop_order > 0),
  reason text not null,
  distance_km numeric(8, 1) not null,
  travel_minutes integer not null,
  road_status text not null,
  warning text,
  unique (route_plan_id, stop_order)
);

create table if not exists public.alert_reviews (
  location_id text not null references public.locations(id) on delete cascade,
  reviewed_by uuid not null references public.profiles(id) on delete cascade,
  reviewed_at timestamptz not null default now(),
  action_note text,
  primary key (location_id, reviewed_by)
);

create table if not exists public.shared_information (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  content text not null,
  source_name text,
  source_url text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists reports_location_idx on public.reports(location_id);
create index if not exists reports_submitted_idx on public.reports(submitted_at desc);
create index if not exists resource_requests_status_idx on public.resource_requests(status);
create index if not exists resource_events_request_idx on public.resource_request_events(request_id);
create index if not exists inventory_resource_idx on public.inventory(resource_key);
create index if not exists deployments_request_idx on public.deployments(resource_request_id);
create index if not exists route_stops_plan_idx on public.route_stops(route_plan_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'organisations', 'profiles', 'locations', 'reports', 'inventory',
    'resource_requests', 'route_plans', 'shared_information'
  ]
  loop
    execute format('drop trigger if exists set_updated_at on public.%I', table_name);
    execute format(
      'create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()',
      table_name
    );
  end loop;
end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), split_part(new.email, '@', 1)),
    'field_reporter'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select role from public.profiles where id = (select auth.uid());
$$;

create or replace function public.current_organisation_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select organisation_id from public.profiles where id = (select auth.uid());
$$;

grant execute on function public.current_user_role() to authenticated;
grant execute on function public.current_organisation_id() to authenticated;

create or replace function public.action_resource_request(
  p_request_id uuid,
  p_action text,
  p_organisation_id uuid default null,
  p_note text default null
)
returns public.resource_requests
language plpgsql
security definer
set search_path = ''
as $$
declare
  request_row public.resource_requests;
  stock_row public.inventory;
  actor_role text;
  actor_organisation uuid;
  allocation integer;
begin
  select public.current_user_role(), public.current_organisation_id()
  into actor_role, actor_organisation;

  if actor_role is null then
    raise exception 'Authentication required';
  end if;

  select * into request_row
  from public.resource_requests
  where id = p_request_id
  for update;

  if not found then
    raise exception 'Resource request not found';
  end if;

  if p_action = 'send' then
    if actor_role <> 'operations_manager' then
      raise exception 'Only an operations manager can send requests';
    end if;
    if p_organisation_id is null then
      raise exception 'An organisation is required';
    end if;
    update public.resource_requests
      set status = 'sent', assigned_organisation_id = p_organisation_id
      where id = p_request_id;
  elsif p_action = 'reject' then
    if actor_role = 'partner' and actor_organisation is distinct from request_row.assigned_organisation_id then
      raise exception 'This request is not assigned to your organisation';
    elsif actor_role not in ('operations_manager', 'partner') then
      raise exception 'You cannot reject this request';
    end if;
    update public.resource_requests
      set status = 'rejected',
          rejected_organisation_ids = array_append(
            rejected_organisation_ids,
            coalesce(request_row.assigned_organisation_id, p_organisation_id)
          ),
          assigned_organisation_id = null
      where id = p_request_id;
  elsif p_action = 'accept' then
    if actor_role = 'partner' and actor_organisation is distinct from request_row.assigned_organisation_id then
      raise exception 'This request is not assigned to your organisation';
    elsif actor_role not in ('operations_manager', 'partner') then
      raise exception 'You cannot accept this request';
    end if;

    select * into stock_row
    from public.inventory
    where organisation_id = coalesce(request_row.assigned_organisation_id, p_organisation_id)
      and resource_key = request_row.resource_key
    for update;

    if not found or stock_row.available <= 0 then
      raise exception 'The selected organisation has no available stock';
    end if;

    allocation := least(request_row.quantity, stock_row.available);
    update public.inventory
      set available = available - allocation,
          deployed = deployed + allocation
      where id = stock_row.id;

    update public.resource_requests
      set status = 'accepted',
          assigned_organisation_id = stock_row.organisation_id,
          quantity_allocated = allocation,
          accepted_at = now()
      where id = p_request_id;

    insert into public.deployments (
      organisation_id, resource_request_id, location_id, resource_key,
      quantity, status, dispatched_at, created_by
    ) values (
      stock_row.organisation_id, p_request_id, request_row.location_id,
      request_row.resource_key, allocation, 'dispatched', now(), auth.uid()
    );
  elsif p_action = 'fulfil' then
    if actor_role <> 'operations_manager' then
      raise exception 'Only an operations manager can fulfil requests';
    end if;
    update public.resource_requests
      set status = 'fulfilled', fulfilled_at = now()
      where id = p_request_id;
    update public.deployments
      set status = 'delivered', delivered_at = now()
      where resource_request_id = p_request_id;
  else
    raise exception 'Unsupported action';
  end if;

  insert into public.resource_request_events (
    request_id, actor_id, event_type, organisation_id, note
  ) values (
    p_request_id, auth.uid(), p_action,
    coalesce(p_organisation_id, request_row.assigned_organisation_id), p_note
  );

  select * into request_row from public.resource_requests where id = p_request_id;
  return request_row;
end;
$$;

grant execute on function public.action_resource_request(uuid, text, uuid, text) to authenticated;

alter table public.organisations enable row level security;
alter table public.profiles enable row level security;
alter table public.locations enable row level security;
alter table public.reports enable row level security;
alter table public.report_attachments enable row level security;
alter table public.inventory enable row level security;
alter table public.resource_requests enable row level security;
alter table public.resource_request_events enable row level security;
alter table public.deployments enable row level security;
alter table public.route_plans enable row level security;
alter table public.route_stops enable row level security;
alter table public.alert_reviews enable row level security;
alter table public.shared_information enable row level security;

create policy "Authenticated users read organisations"
  on public.organisations for select to authenticated using (true);
create policy "Managers maintain organisations"
  on public.organisations for all to authenticated
  using ((select public.current_user_role()) = 'operations_manager')
  with check ((select public.current_user_role()) = 'operations_manager');

create policy "Authenticated users read profiles"
  on public.profiles for select to authenticated using (true);
create policy "Authenticated users read locations"
  on public.locations for select to authenticated using (true);
create policy "Managers maintain locations"
  on public.locations for all to authenticated
  using ((select public.current_user_role()) = 'operations_manager')
  with check ((select public.current_user_role()) = 'operations_manager');

create policy "Authenticated users read reports"
  on public.reports for select to authenticated using (true);
create policy "Responders create reports"
  on public.reports for insert to authenticated
  with check (created_by = (select auth.uid()));
create policy "Report owners and managers update reports"
  on public.reports for update to authenticated
  using (
    created_by = (select auth.uid())
    or (select public.current_user_role()) = 'operations_manager'
  )
  with check (
    created_by = (select auth.uid())
    or (select public.current_user_role()) = 'operations_manager'
  );

create policy "Authenticated users read attachment records"
  on public.report_attachments for select to authenticated using (true);
create policy "Users create their attachment records"
  on public.report_attachments for insert to authenticated
  with check (uploaded_by = (select auth.uid()));

create policy "Authenticated users read inventory"
  on public.inventory for select to authenticated using (true);
create policy "Managers maintain inventory"
  on public.inventory for all to authenticated
  using ((select public.current_user_role()) = 'operations_manager')
  with check ((select public.current_user_role()) = 'operations_manager');

create policy "Authenticated users read requests"
  on public.resource_requests for select to authenticated using (true);
create policy "Authenticated users create requests"
  on public.resource_requests for insert to authenticated
  with check (requested_by = (select auth.uid()));
create policy "Managers update requests"
  on public.resource_requests for update to authenticated
  using ((select public.current_user_role()) = 'operations_manager')
  with check ((select public.current_user_role()) = 'operations_manager');

create policy "Authenticated users read request events"
  on public.resource_request_events for select to authenticated using (true);
create policy "Authenticated users read deployments"
  on public.deployments for select to authenticated using (true);

create policy "Authenticated users read route plans"
  on public.route_plans for select to authenticated using (true);
create policy "Managers maintain route plans"
  on public.route_plans for all to authenticated
  using ((select public.current_user_role()) = 'operations_manager')
  with check ((select public.current_user_role()) = 'operations_manager');
create policy "Authenticated users read route stops"
  on public.route_stops for select to authenticated using (true);
create policy "Managers maintain route stops"
  on public.route_stops for all to authenticated
  using ((select public.current_user_role()) = 'operations_manager')
  with check ((select public.current_user_role()) = 'operations_manager');

create policy "Authenticated users read reviews"
  on public.alert_reviews for select to authenticated using (true);
create policy "Operators create reviews"
  on public.alert_reviews for insert to authenticated
  with check (
    reviewed_by = (select auth.uid())
    and (select public.current_user_role()) in ('operations_manager', 'partner')
  );
create policy "Reviewers update their reviews"
  on public.alert_reviews for update to authenticated
  using (reviewed_by = (select auth.uid()))
  with check (reviewed_by = (select auth.uid()));

create policy "Authenticated users read shared information"
  on public.shared_information for select to authenticated using (true);
create policy "Managers maintain shared information"
  on public.shared_information for all to authenticated
  using ((select public.current_user_role()) = 'operations_manager')
  with check ((select public.current_user_role()) = 'operations_manager');

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'report-evidence',
  'report-evidence',
  false,
  26214400,
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Authenticated users read report evidence"
  on storage.objects for select to authenticated
  using (bucket_id = 'report-evidence');
create policy "Users upload evidence to their folder"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'report-evidence'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
create policy "Users update evidence in their folder"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'report-evidence'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'report-evidence'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
create policy "Users delete evidence in their folder"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'report-evidence'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public'
      and tablename = 'reports'
  ) then
    alter publication supabase_realtime add table
      public.reports,
      public.resource_requests,
      public.inventory,
      public.deployments,
      public.route_plans,
      public.alert_reviews;
  end if;
end;
$$;
