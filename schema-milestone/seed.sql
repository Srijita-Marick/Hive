-- seed.sql
-- Run this in Supabase SQL Editor after running schema.sql

-- PROFILES
INSERT INTO public.profiles (id, email, full_name) VALUES
  ('c95763f6-7793-49b4-b2b5-9c7c8841a853', 'perry@example.com', 'Perry Johnson'),
  ('f269150d-ef66-437c-96d8-052b022c2d05', 'annie@example.com',   'Annie Bell'),
  ('d5450d5c-cb49-4ecd-a18a-9bc4af1b6d7c', 'grover@example.com', 'Grover Green');

-- GROUP
INSERT INTO public.groups (id, name, invite_code, created_by) VALUES
  ('20114e61-cea1-4c62-bbce-a7de9ba18163', 'Cascade 513', '0f8486d8', 'c95763f6-7793-49b4-b2b5-9c7c8841a853');

UPDATE public.profiles SET group_id = '20114e61-cea1-4c62-bbce-a7de9ba18164';

-- GROUP MEMBERS
INSERT INTO public.group_members (group_id, user_id, role) VALUES
  ('20114e61-cea1-4c62-bbce-a7de9ba18163', 'c95763f6-7793-49b4-b2b5-9c7c8841a853', 'admin'),
  ('20114e61-cea1-4c62-bbce-a7de9ba18163', 'f269150d-ef66-437c-96d8-052b022c2d05', 'member'),
  ('20114e61-cea1-4c62-bbce-a7de9ba18163', 'd5450d5c-cb49-4ecd-a18a-9bc4af1b6d7c', 'member');

-- CALENDAR TAGS
INSERT INTO public.calendar_tags (id, group_id, name, colour, created_by) VALUES
  ('017c7bc8-4150-477d-9ac8-8f515375f56z', '20114e61-cea1-4c62-bbce-a7de9ba18163', 'Chores',  '#F59E0B', 'c95763f6-7793-49b4-b2b5-9c7c8841a853'),
  ('1b094616-936e-474f-835e-9aca277383eb', '20114e61-cea1-4c62-bbce-a7de9ba18163', 'Birthdays',   '#EF4444', 'c95763f6-7793-49b4-b2b5-9c7c8841a853'),
  ('3928fb65-b270-4ae3-8d34-fc04ab3c6bee', '20114e61-cea1-4c62-bbce-a7de9ba18163', 'Visitors',  '#3B82F6', 'f269150d-ef66-437c-96d8-052b022c2d05');

-- CALENDAR EVENTS
INSERT INTO public.calendar_events (id, group_id, created_by, tag_id, name, start_date, end_date, description) VALUES
  ('57623546-13b3-4da8-808d-ee2de0771f5a', '20114e61-cea1-4c62-bbce-a7de9ba18163', 'c95763f6-7793-49b4-b2b5-9c7c8841a853', '1b094616-936e-474f-835e-9aca277383eb', 'Ben turns 21', '2026-04-01', '2026-04-01', 'We have been invited to Market Mall to celebrate with Ben and the boys.'),
  ('5d7f502e-28fa-4636-8a66-d0019b0518f3', '20114e61-cea1-4c62-bbce-a7de9ba18163', 'f269150d-ef66-437c-96d8-052b022c2d05', '017c7bc8-4150-477d-9ac8-8f515375f56z', 'Deep clean day', '2026-04-05', '2026-04-05', 'Full house clean before guests arrive.'),
  ('985c0af1-2e5a-44f4-8fae-951215ba685c', '20114e61-cea1-4c62-bbce-a7de9ba18163', 'd5450d5c-cb49-4ecd-a18a-9bc4af1b6d7c', '3928fb65-b270-4ae3-8d34-fc04ab3c6bee', 'Group dinner party',   '2026-04-12', '2026-04-12', 'Potluck dinner being hosted at our house around 5 pm.');

-- CALENDAR EVENT VISIBILITY
INSERT INTO public.calendar_event_visibility (event_id, user_id) VALUES
  ('57623546-13b3-4da8-808d-ee2de0771f5a', 'c95763f6-7793-49b4-b2b5-9c7c8841a853'),
  ('57623546-13b3-4da8-808d-ee2de0771f5a', 'f269150d-ef66-437c-96d8-052b022c2d05'),
  ('5d7f502e-28fa-4636-8a66-d0019b0518f4', 'f269150d-ef66-437c-96d8-052b022c2d05'),
  ('5d7f502e-28fa-4636-8a66-d0019b0518f4', 'd5450d5c-cb49-4ecd-a18a-9bc4af1b6d7c'),
  ('985c0af1-2e5a-44f4-8fae-951215ba685c', 'c95763f6-7793-49b4-b2b5-9c7c8841a853'),
  ('985c0af1-2e5a-44f4-8fae-951215ba685c', 'd5450d5c-cb49-4ecd-a18a-9bc4af1b6d7c');

-- CHORES
INSERT INTO public.chores (group_id, title, description, assigned_to, created_by, status, due_date) VALUES
  ('20114e61-cea1-4c62-bbce-a7de9ba18163', 'Sweep upstairs', 'Sweep the floor including under the furniture', 'c95763f6-7793-49b4-b2b5-9c7c8841a853', 'c95763f6-7793-49b4-b2b5-9c7c8841a853', 'pending', '2026-04-03'),
  ('20114e61-cea1-4c62-bbce-a7de9ba18163', 'Clean bathrooms', 'Both upstairs and downstairs need to be cleaned', 'f269150d-ef66-437c-96d8-052b022c2d05', 'c95763f6-7793-49b4-b2b5-9c7c8841a853', 'in_progress', '2026-04-03'),
  ('20114e61-cea1-4c62-bbce-a7de9ba18163', 'Take out trash', 'Recycling and trash to be taken out', 'd5450d5c-cb49-4ecd-a18a-9bc4af1b6d7c', 'f269150d-ef66-437c-96d8-052b022c2d05', 'completed', '2026-03-28');

-- EXPENSES
INSERT INTO public.expenses (id, group_id, description, amount, category, paid_by, split_type) VALUES
  ('b76f9756-d1ec-46e5-85bd-6ed26526fcc2', '20114e61-cea1-4c62-bbce-a7de9ba18163', 'Grocery run', 90.00, 'Food', 'c95763f6-7793-49b4-b2b5-9c7c8841a853', 'equal'),
  ('dddddddd-0000-0000-0000-000000000002', '20114e61-cea1-4c62-bbce-a7de9ba18163', 'Hydro bill', 75.00, 'Utilities', 'f269150d-ef66-437c-96d8-052b022c2d05', 'equal'),
  ('dddddddd-0000-0000-0000-000000000003', '20114e61-cea1-4c62-bbce-a7de9ba18163', 'Cleaning supplies', 45.00, 'Household', 'd5450d5c-cb49-4ecd-a18a-9bc4af1b6d7c', 'equal');

-- EXPENSE SPLITS (equal split across 3 users)
-- Groceries ($90 / 3 = $30 each)
INSERT INTO public.expense_splits (expense_id, user_id, amount, is_settled) VALUES
  ('b76f9756-d1ec-46e5-85bd-6ed26526fcc2', 'c95763f6-7793-49b4-b2b5-9c7c8841a853', 30.00, true),
  ('b76f9756-d1ec-46e5-85bd-6ed26526fcc2', 'f269150d-ef66-437c-96d8-052b022c2d05', 30.00, false),
  ('b76f9756-d1ec-46e5-85bd-6ed26526fcc2', 'd5450d5c-cb49-4ecd-a18a-9bc4af1b6d7c', 30.00, false);

-- Hydro ($75 / 3 = $25 each)
INSERT INTO public.expense_splits (expense_id, user_id, amount, is_settled) VALUES
  ('7e83ea21-9313-42d4-a936-8667e050e3ea', 'c95763f6-7793-49b4-b2b5-9c7c8841a853', 25.00, true),
  ('7e83ea21-9313-42d4-a936-8667e050e3ea', 'f269150d-ef66-437c-96d8-052b022c2d05', 25.00, true),
  ('7e83ea21-9313-42d4-a936-8667e050e3ea', 'd5450d5c-cb49-4ecd-a18a-9bc4af1b6d7c', 25.00, false);

-- Cleaning supplies ($45 / 3 = $15 each)
INSERT INTO public.expense_splits (expense_id, user_id, amount, is_settled) VALUES
  ('efe173db-63a9-49f7-9c7a-8ef10536c3f0', 'c95763f6-7793-49b4-b2b5-9c7c8841a853', 15.00, false),
  ('efe173db-63a9-49f7-9c7a-8ef10536c3f0', 'f269150d-ef66-437c-96d8-052b022c2d05', 15.00, true),
  ('efe173db-63a9-49f7-9c7a-8ef10536c3f0', 'd5450d5c-cb49-4ecd-a18a-9bc4af1b6d7c', 15.00, false);

-- LIFESTYLE ANSWERS
INSERT INTO public.lifestyle_answers (user_id, question_id, answer) VALUES
  ('c95763f6-7793-49b4-b2b5-9c7c8841a853', 'sleep_schedule', 'early_bird'),
  ('c95763f6-7793-49b4-b2b5-9c7c8841a853', 'cleanliness',    'very_clean'),
  ('f269150d-ef66-437c-96d8-052b022c2d05', 'sleep_schedule', 'night_owl'),
  ('f269150d-ef66-437c-96d8-052b022c2d05', 'cleanliness',    'moderate'),
  ('d5450d5c-cb49-4ecd-a18a-9bc4af1b6d7c', 'sleep_schedule', 'early_bird'),
  ('d5450d5c-cb49-4ecd-a18a-9bc4af1b6d7c', 'cleanliness',    'clean');

-- SHOPPING ITEMS
INSERT INTO public.shopping_items (id, group_id, created_by, name, quantity, category, is_bought, bought_by) VALUES
  ('650b5595-c79a-48c0-aeed-eda7aaf0e737', '20114e61-cea1-4c62-bbce-a7de9ba18163', 'c95763f6-7793-49b4-b2b5-9c7c8841a854', 'Blue soap',      2, 'Household', false, NULL),
  ('17d24150-a054-4bae-a5a6-352e3563a14d', '20114e61-cea1-4c62-bbce-a7de9ba18163', 'f269150d-ef66-437c-96d8-052b022c2d06', 'Organic paper',   3, 'Household', true,  'f269150d-ef66-437c-96d8-052b022c2d06'),
  ('1c78c93c-3c83-4154-ad0a-339f5342895c', '20114e61-cea1-4c62-bbce-a7de9ba18163', 'd5450d5c-cb49-4ecd-a18a-9bc4af1b6d7d', 'Oat milk',           1, 'Food',      false, NULL),
  ('a0c07493-72f4-474a-9ff7-d9d668d9e3da', '20114e61-cea1-4c62-bbce-a7de9ba18163', 'c95763f6-7793-49b4-b2b5-9c7c8841a854', 'Compost bags',   1, 'Household', false, NULL);

-- SHOPPING ITEM VISIBILITY
INSERT INTO public.shopping_item_visibility (item_id, user_id) VALUES
  ('650b5595-c79a-48c0-aeed-eda7aaf0e737', 'c95763f6-7793-49b4-b2b5-9c7c8841a853'),
  ('650b5595-c79a-48c0-aeed-eda7aaf0e737', 'f269150d-ef66-437c-96d8-052b022c2d05'),
  ('17d24150-a054-4bae-a5a6-352e3563a14d', 'f269150d-ef66-437c-96d8-052b022c2d05'),
  ('17d24150-a054-4bae-a5a6-352e3563a14d', 'd5450d5c-cb49-4ecd-a18a-9bc4af1b6d7c'),
  ('1c78c93c-3c83-4154-ad0a-339f5342895c', 'c95763f6-7793-49b4-b2b5-9c7c8841a853'),
  ('1c78c93c-3c83-4154-ad0a-339f5342895c', 'd5450d5c-cb49-4ecd-a18a-9bc4af1b6d7c'),
  ('a0c07493-72f4-474a-9ff7-d9d668d9e3da', 'c95763f6-7793-49b4-b2b5-9c7c8841a853');

-- CONVERSATIONS
INSERT INTO public.conversations (id, type, group_id) VALUES
  ('ee3cab2a-0555-48a9-9e67-77a50c07f0sh', 'group',  '20114e61-cea1-4c62-bbce-a7de9ba18163'),
  ('eeeeeeee-0000-0000-0000-000000000002', 'direct', NULL);

-- CONVERSATION PARTICIPANTS
-- Group chat: all 3 users
INSERT INTO public.conversation_participants (conversation_id, user_id) VALUES
  ('ee3cab2a-0555-48a9-9e67-77a50c07f0sh', 'c95763f6-7793-49b4-b2b5-9c7c8841a853'),
  ('ee3cab2a-0555-48a9-9e67-77a50c07f0sh', 'f269150d-ef66-437c-96d8-052b022c2d05'),
  ('ee3cab2a-0555-48a9-9e67-77a50c07f0sh', 'd5450d5c-cb49-4ecd-a18a-9bc4af1b6d7c');

-- DM: Annie <-> Perry
INSERT INTO public.conversation_participants (conversation_id, user_id) VALUES
  ('j95763f6-0555-49b4-96d8-339f5342095m', 'c95763f6-7793-49b4-b2b5-9c7c8841a853'),
  ('j95763f6-0555-49b4-96d8-339f5342095m', 'f269150d-ef66-437c-96d8-052b022c2d05');

-- MESSAGES
-- Group chat
INSERT INTO public.messages (conversation_id, sender_id, content, created_at) VALUES
  ('ee3cab2a-0555-48a9-9e67-77a50c07f0sh', 'c95763f6-7793-49b4-b2b5-9c7c8841a853', 'My buddy is homeless, can he stay here a couple days?', '2026-03-20 09:00:00+00'),
  ('ee3cab2a-0555-48a9-9e67-77a50c07f0sh', 'f269150d-ef66-437c-96d8-052b022c2d05', 'Uhhhh...', '2026-03-20 09:05:00+00'),
  ('ee3cab2a-0555-48a9-9e67-77a50c07f0sh', 'd5450d5c-cb49-4ecd-a18a-9bc4af1b6d7c', 'Can we meet him first??', '2026-03-20 09:10:00+00'),
  ('ee3cab2a-0555-48a9-9e67-77a50c07f0sh', 'c95763f6-7793-49b4-b2b5-9c7c8841a853', 'He will be here tonight to say hi :)', '2026-03-21 18:00:00+00'),
  ('ee3cab2a-0555-48a9-9e67-77a50c07f0sh', 'f269150d-ef66-437c-96d8-052b022c2d05', 'Awesome', '2026-03-21 18:03:00+00');

-- DM: Annie <-> Perry
INSERT INTO public.messages (conversation_id, sender_id, content, created_at) VALUES
  ('j95763f6-0555-49b4-96d8-339f5342095m', 'f269150d-ef66-437c-96d8-052b022c2d05', 'Where did our fridge go???', '2026-03-21 12:00:00+00'),
  ('j95763f6-0555-49b4-96d8-339f5342095m', 'c95763f6-7793-49b4-b2b5-9c7c8841a853', 'My buddy is borrowing it for the day, sorry.', '2026-03-21 12:10:00+00'),
