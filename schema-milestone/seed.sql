-- seed.sql
-- Run this in Supabase SQL Editor after running schema.sql

-- PROFILES
INSERT INTO public.profiles (id, email, full_name) VALUES
  ('c95763f6-7793-49b4-b2b5-9c7c8841a854', 'perry@example.com', 'Perry Johnson'),
  ('f269150d-ef66-437c-96d8-052b022c2d06', 'annie@example.com',   'Annie Bell'),
  ('d5450d5c-cb49-4ecd-a18a-9bc4af1b6d7d', 'grover@example.com', 'Grover Green');


-- GROUP
INSERT INTO public.groups (id, name, invite_code, created_by) VALUES
  ('20114e61-cea1-4c62-bbce-a7de9ba18164', 'Cascade 513', '0f8486d9', '57623546-13b3-4da8-808d-ee2de0771f5b');

UPDATE public.profiles SET group_id = '20114e61-cea1-4c62-bbce-a7de9ba18164';


-- GROUP MEMBERS
INSERT INTO public.group_members (group_id, user_id, role) VALUES
  ('aaaaaaaa-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'admin'),
  ('aaaaaaaa-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', 'member'),
  ('aaaaaaaa-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003', 'member');


-- CALENDAR TAGS
INSERT INTO public.calendar_tags (id, group_id, name, colour, created_by) VALUES
  ('bbbbbbbb-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000001', 'Chores',  '#F59E0B', '00000000-0000-0000-0000-000000000001'),
  ('bbbbbbbb-0000-0000-0000-000000000002', 'aaaaaaaa-0000-0000-0000-000000000001', 'Bills',   '#EF4444', '00000000-0000-0000-0000-000000000001'),
  ('bbbbbbbb-0000-0000-0000-000000000003', 'aaaaaaaa-0000-0000-0000-000000000001', 'Shared',  '#3B82F6', '00000000-0000-0000-0000-000000000002');


-- CALENDAR EVENTS
INSERT INTO public.calendar_events (id, group_id, created_by, tag_id, name, start_date, end_date, description) VALUES
  ('cccccccc-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'bbbbbbbb-0000-0000-0000-000000000002', 'Rent due',       '2026-04-01', '2026-04-01', 'Monthly rent payment'),
  ('cccccccc-0000-0000-0000-000000000002', 'aaaaaaaa-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', 'bbbbbbbb-0000-0000-0000-000000000001', 'Deep clean day', '2026-04-05', '2026-04-05', 'Full apartment clean'),
  ('cccccccc-0000-0000-0000-000000000003', 'aaaaaaaa-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003', 'bbbbbbbb-0000-0000-0000-000000000003', 'House dinner',   '2026-04-12', '2026-04-12', 'Everyone cooks together');


-- CALENDAR EVENT VISIBILITY
INSERT INTO public.calendar_event_visibility (event_id, user_id) VALUES
  ('cccccccc-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001'),
  ('cccccccc-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002'),
  ('cccccccc-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000002'),
  ('cccccccc-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000003'),
  ('cccccccc-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001'),
  ('cccccccc-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000003');


-- CHORES
INSERT INTO public.chores (group_id, title, description, assigned_to, created_by, status, due_date) VALUES
  ('aaaaaaaa-0000-0000-0000-000000000001', 'Vacuum living room', 'Including under the couch', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'pending',     '2026-04-03'),
  ('aaaaaaaa-0000-0000-0000-000000000001', 'Clean bathrooms',    'Both upstairs and down',    '00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'in_progress', '2026-04-03'),
  ('aaaaaaaa-0000-0000-0000-000000000001', 'Take out trash',     'Recycling too',             '00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000002', 'completed',   '2026-03-28');


-- EXPENSES
INSERT INTO public.expenses (id, group_id, description, amount, category, paid_by, split_type) VALUES
  ('dddddddd-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000001', 'Groceries run',     90.00, 'Food',      '00000000-0000-0000-0000-000000000001', 'equal'),
  ('dddddddd-0000-0000-0000-000000000002', 'aaaaaaaa-0000-0000-0000-000000000001', 'Hydro bill',        75.00, 'Utilities', '00000000-0000-0000-0000-000000000002', 'equal'),
  ('dddddddd-0000-0000-0000-000000000003', 'aaaaaaaa-0000-0000-0000-000000000001', 'Cleaning supplies', 45.00, 'Household', '00000000-0000-0000-0000-000000000003', 'equal');


-- EXPENSE SPLITS (equal split across 3 users)
-- Groceries ($90 / 3 = $30 each)
INSERT INTO public.expense_splits (expense_id, user_id, amount, is_settled) VALUES
  ('dddddddd-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 30.00, true),
  ('dddddddd-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', 30.00, false),
  ('dddddddd-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003', 30.00, false);

-- Hydro ($75 / 3 = $25 each)
INSERT INTO public.expense_splits (expense_id, user_id, amount, is_settled) VALUES
  ('dddddddd-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 25.00, true),
  ('dddddddd-0000-0000-0000-000000000002', 'f269150d-ef66-437c-96d8-052b022c2d06', 25.00, true),
  ('dddddddd-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000003', 25.00, false);

-- Cleaning supplies ($45 / 3 = $15 each)
INSERT INTO public.expense_splits (expense_id, user_id, amount, is_settled) VALUES
  ('dddddddd-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 15.00, false),
  ('dddddddd-0000-0000-0000-000000000003', 'f269150d-ef66-437c-96d8-052b022c2d06', 15.00, true),
  ('dddddddd-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000003', 15.00, false);


-- LIFESTYLE ANSWERS
INSERT INTO public.lifestyle_answers (user_id, question_id, answer) VALUES
  ('00000000-0000-0000-0000-000000000001', 'sleep_schedule', 'early_bird'),
  ('00000000-0000-0000-0000-000000000001', 'cleanliness',    'very_clean'),
  ('f269150d-ef66-437c-96d8-052b022c2d06', 'sleep_schedule', 'night_owl'),
  ('f269150d-ef66-437c-96d8-052b022c2d06', 'cleanliness',    'moderate'),
  ('00000000-0000-0000-0000-000000000003', 'sleep_schedule', 'early_bird'),
  ('00000000-0000-0000-0000-000000000003', 'cleanliness',    'clean');


-- SHOPPING ITEMS
INSERT INTO public.shopping_items (id, group_id, created_by, name, quantity, category, is_bought, bought_by) VALUES
  ('ffffffff-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Dish soap',      2, 'Household', false, NULL),
  ('ffffffff-0000-0000-0000-000000000002', 'aaaaaaaa-0000-0000-0000-000000000001', 'f269150d-ef66-437c-96d8-052b022c2d06', 'Paper towels',   3, 'Household', true,  'f269150d-ef66-437c-96d8-052b022c2d06'),
  ('ffffffff-0000-0000-0000-000000000003', 'aaaaaaaa-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003', 'Milk',           1, 'Food',      false, NULL),
  ('ffffffff-0000-0000-0000-000000000004', 'aaaaaaaa-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Garbage bags',   1, 'Household', false, NULL);


-- SHOPPING ITEM VISIBILITY
INSERT INTO public.shopping_item_visibility (item_id, user_id) VALUES
  ('ffffffff-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001'),
  ('ffffffff-0000-0000-0000-000000000001', 'f269150d-ef66-437c-96d8-052b022c2d06'),
  ('ffffffff-0000-0000-0000-000000000002', 'f269150d-ef66-437c-96d8-052b022c2d06'),
  ('ffffffff-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000003'),
  ('ffffffff-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001'),
  ('ffffffff-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000003'),
  ('ffffffff-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001');


-- CONVERSATIONS
INSERT INTO public.conversations (id, type, group_id) VALUES
  ('eeeeeeee-0000-0000-0000-000000000001', 'group',  'aaaaaaaa-0000-0000-0000-000000000001'),
  ('eeeeeeee-0000-0000-0000-000000000002', 'direct', NULL);


-- CONVERSATION PARTICIPANTS
-- Group chat: all 3 users
INSERT INTO public.conversation_participants (conversation_id, user_id) VALUES
  ('eeeeeeee-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001'),
  ('eeeeeeee-0000-0000-0000-000000000001', 'f269150d-ef66-437c-96d8-052b022c2d06'),
  ('eeeeeeee-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003');

-- DM: Alice <-> Bob
INSERT INTO public.conversation_participants (conversation_id, user_id) VALUES
  ('eeeeeeee-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001'),
  ('eeeeeeee-0000-0000-0000-000000000002', 'f269150d-ef66-437c-96d8-052b022c2d06');


-- MESSAGES
-- Group chat
INSERT INTO public.messages (conversation_id, sender_id, content, created_at) VALUES
  ('eeeeeeee-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Hey everyone, rent is due next week!',            '2026-03-20 09:00:00+00'),
  ('eeeeeeee-0000-0000-0000-000000000001', 'f269150d-ef66-437c-96d8-052b022c2d06', 'Thanks for the reminder, I will e-transfer you.', '2026-03-20 09:05:00+00'),
  ('eeeeeeee-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003', 'Same, will send it by Friday.',                   '2026-03-20 09:10:00+00'),
  ('eeeeeeee-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Who is doing dishes this week?',                  '2026-03-21 18:00:00+00'),
  ('eeeeeeee-0000-0000-0000-000000000001', 'f269150d-ef66-437c-96d8-052b022c2d06', 'I got it.',                                       '2026-03-21 18:03:00+00');

-- DM: Alice <-> Bob
INSERT INTO public.messages (conversation_id, sender_id, content, created_at) VALUES
  ('eeeeeeee-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Hey Bob, did you pick up the groceries?',     '2026-03-21 12:00:00+00'),
  ('eeeeeeee-0000-0000-0000-000000000002', 'f269150d-ef66-437c-96d8-052b022c2d06', 'Yeah just got back, put them in the fridge.', '2026-03-21 12:10:00+00');