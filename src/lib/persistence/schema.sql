-- Reference schema for the real multitenant persistence adapter.
-- The current V1 uses localStorage through local-projects.ts, but this is the target shape
-- for Supabase, Neon, or another Postgres-backed provider.

create table tenants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

create table tenant_members (
  tenant_id uuid not null references tenants(id) on delete cascade,
  user_id uuid not null,
  user_email text not null,
  user_name text not null,
  role text not null check (role in ('owner', 'admin', 'member')),
  created_at timestamptz not null default now(),
  primary key (tenant_id, user_id)
);

create table simulation_projects (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  name text not null,
  sector text not null default 'General',
  created_by uuid not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table simulation_snapshots (
  project_id uuid primary key references simulation_projects(id) on delete cascade,
  tenant_id uuid not null references tenants(id) on delete cascade,
  nodes jsonb not null,
  edges jsonb not null,
  selected_node_id text not null,
  mode text not null,
  current_level integer not null,
  updated_at timestamptz not null default now()
);

create index simulation_projects_tenant_updated_idx
  on simulation_projects (tenant_id, updated_at desc);

create index simulation_snapshots_tenant_idx
  on simulation_snapshots (tenant_id);
