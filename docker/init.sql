-- Makeshift local database schema for Docker demonstration
-- In production, Supabase (hosted PostgreSQL + Auth) manages this

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users / profiles
CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  group_id UUID,
  preferences JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Groups
CREATE TABLE groups (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  invite_code TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE profiles
  ADD CONSTRAINT fk_profiles_group FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE SET NULL;

-- Group members (join table with roles)
CREATE TABLE group_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'member',
  joined_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (group_id, user_id)
);

-- Expenses
CREATE TABLE expenses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  paid_by UUID NOT NULL REFERENCES profiles(id),
  paid_by_name TEXT,
  description TEXT NOT NULL,
  amount NUMERIC(10,2) NOT NULL,
  category TEXT NOT NULL,
  split_type TEXT NOT NULL DEFAULT 'equal',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Expense splits
CREATE TABLE expense_splits (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  expense_id UUID NOT NULL REFERENCES expenses(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id),
  user_name TEXT,
  amount NUMERIC(10,2) NOT NULL,
  settled_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
  is_settled BOOLEAN NOT NULL DEFAULT false,
  paid BOOLEAN DEFAULT false
);

-- Settlement history
CREATE TABLE expense_settlements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  paid_by UUID NOT NULL REFERENCES profiles(id),
  received_by UUID NOT NULL REFERENCES profiles(id),
  amount NUMERIC(10,2) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Chores
CREATE TABLE chores (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  assigned_to UUID REFERENCES profiles(id),
  status TEXT NOT NULL DEFAULT 'pending',
  due_date DATE,
  created_by UUID NOT NULL REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Sublets
CREATE TABLE sublets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id UUID REFERENCES groups(id) ON DELETE SET NULL,
  posted_by UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  price NUMERIC(10,2) NOT NULL,
  city TEXT,
  available_from DATE,
  available_to DATE,
  image_urls TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Subletters
CREATE TABLE subletters (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id UUID NOT NULL REFERENCES groups(id) ON DELETE CASCADE,
  primary_tenant_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  subletter_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  email TEXT,
  invite_code TEXT UNIQUE,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Move-out checklists
CREATE TABLE move_out_checklists (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  subletter_id UUID NOT NULL REFERENCES subletters(id) ON DELETE CASCADE,
  release_date DATE,
  created_by UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Move-out checklist tasks
CREATE TABLE move_out_tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  checklist_id UUID NOT NULL REFERENCES move_out_checklists(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  assigned_to UUID REFERENCES profiles(id) ON DELETE SET NULL,
  due_date DATE,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Seed data
INSERT INTO groups (id, name, invite_code) VALUES
  ('a1b2c3d4-0000-0000-0000-000000000001', 'Apartment 4B', 'HIVE-DEMO-01');

INSERT INTO profiles (id, email, full_name, group_id) VALUES
  ('d1e2f3a4-0000-0000-0000-000000000001', 'alice@example.com', 'Alice Johnson', 'a1b2c3d4-0000-0000-0000-000000000001'),
  ('d1e2f3a4-0000-0000-0000-000000000002', 'bob@example.com', 'Bob Smith', 'a1b2c3d4-0000-0000-0000-000000000001'),
  ('d1e2f3a4-0000-0000-0000-000000000003', 'carol@example.com', 'Carol Lee', 'a1b2c3d4-0000-0000-0000-000000000001');

INSERT INTO group_members (group_id, user_id, role) VALUES
  ('a1b2c3d4-0000-0000-0000-000000000001', 'd1e2f3a4-0000-0000-0000-000000000001', 'admin'),
  ('a1b2c3d4-0000-0000-0000-000000000001', 'd1e2f3a4-0000-0000-0000-000000000002', 'member'),
  ('a1b2c3d4-0000-0000-0000-000000000001', 'd1e2f3a4-0000-0000-0000-000000000003', 'member');

INSERT INTO expenses (id, group_id, paid_by, paid_by_name, description, amount, category, split_type) VALUES
  ('e1e2e3e4-0000-0000-0000-000000000001', 'a1b2c3d4-0000-0000-0000-000000000001', 'd1e2f3a4-0000-0000-0000-000000000001', 'Alice Johnson', 'Groceries', 90.00, 'Groceries', 'equal'),
  ('e1e2e3e4-0000-0000-0000-000000000002', 'a1b2c3d4-0000-0000-0000-000000000001', 'd1e2f3a4-0000-0000-0000-000000000002', 'Bob Smith', 'Internet bill', 75.00, 'Utilities', 'equal');

INSERT INTO expense_splits (expense_id, user_id, amount, settled_amount, is_settled) VALUES
  ('e1e2e3e4-0000-0000-0000-000000000001', 'd1e2f3a4-0000-0000-0000-000000000001', 30.00, 30.00, true),
  ('e1e2e3e4-0000-0000-0000-000000000001', 'd1e2f3a4-0000-0000-0000-000000000002', 30.00, 0.00, false),
  ('e1e2e3e4-0000-0000-0000-000000000001', 'd1e2f3a4-0000-0000-0000-000000000003', 30.00, 0.00, false),
  ('e1e2e3e4-0000-0000-0000-000000000002', 'd1e2f3a4-0000-0000-0000-000000000001', 25.00, 10.00, false),
  ('e1e2e3e4-0000-0000-0000-000000000002', 'd1e2f3a4-0000-0000-0000-000000000002', 25.00, 25.00, true),
  ('e1e2e3e4-0000-0000-0000-000000000002', 'd1e2f3a4-0000-0000-0000-000000000003', 25.00, 0.00, false);

INSERT INTO expense_settlements (group_id, paid_by, received_by, amount, created_at) VALUES
  (
    'a1b2c3d4-0000-0000-0000-000000000001',
    'd1e2f3a4-0000-0000-0000-000000000001',
    'd1e2f3a4-0000-0000-0000-000000000002',
    10.00,
    now() - interval '2 days'
  );

INSERT INTO chores (group_id, title, description, assigned_to, status, due_date, created_by) VALUES
  ('a1b2c3d4-0000-0000-0000-000000000001', 'Clean kitchen', 'Wipe counters and mop floor', 'd1e2f3a4-0000-0000-0000-000000000002', 'pending', CURRENT_DATE + 2, 'd1e2f3a4-0000-0000-0000-000000000001'),
  ('a1b2c3d4-0000-0000-0000-000000000001', 'Take out trash', NULL, 'd1e2f3a4-0000-0000-0000-000000000003', 'completed', CURRENT_DATE - 1, 'd1e2f3a4-0000-0000-0000-000000000001');

INSERT INTO sublets (group_id, posted_by, title, description, price, available_from, available_to, image_urls) VALUES
('a1b2c3d4-0000-0000-0000-000000000001', 'd1e2f3a4-0000-0000-0000-000000000001', 'Room near campus', 'Furnished room with shared kitchen and laundry.', 650.00, CURRENT_DATE, CURRENT_DATE + 90, ARRAY['/placeholder1.jpg','/placeholder2.jpg']),
('a1b2c3d4-0000-0000-0000-000000000001', 'd1e2f3a4-0000-0000-0000-000000000002', 'Downtown apartment sublet', '1 bedroom apartment close to transit.', 900.00, CURRENT_DATE + 7, CURRENT_DATE + 120, ARRAY['/placeholder3.jpg']),
('a1b2c3d4-0000-0000-0000-000000000001', 'd1e2f3a4-0000-0000-0000-000000000003', 'Cozy basement suite', 'Private entrance, includes utilities and wifi.', 700.00, CURRENT_DATE + 3, CURRENT_DATE + 60, ARRAY['/placeholder4.jpg']);

INSERT INTO subletters (group_id, primary_tenant_id, subletter_id, full_name, email, invite_code, status) VALUES
('a1b2c3d4-0000-0000-0000-000000000001', 'd1e2f3a4-0000-0000-0000-000000000001', 'd1e2f3a4-0000-0000-0000-000000000002', 'Bob Smith', 'bob@example.com', 'SUBLET-BOB-01', 'active');

INSERT INTO move_out_checklists (id, subletter_id, release_date, created_by) VALUES
('f1f2f3f4-0000-0000-0000-000000000001', (SELECT id FROM subletters WHERE invite_code = 'SUBLET-BOB-01'), CURRENT_DATE + 30, 'd1e2f3a4-0000-0000-0000-000000000001');

INSERT INTO move_out_tasks (checklist_id, title, assigned_to, due_date, status) VALUES
('f1f2f3f4-0000-0000-0000-000000000001', 'Return keys', 'd1e2f3a4-0000-0000-0000-000000000002', CURRENT_DATE + 20, 'pending'),
('f1f2f3f4-0000-0000-0000-000000000001', 'Clean bedroom', 'd1e2f3a4-0000-0000-0000-000000000002', CURRENT_DATE + 22, 'completed');
