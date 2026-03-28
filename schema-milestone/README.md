# Database Setup

This project uses [Supabase](https://supabase.com) (PostgreSQL) as its database. The setup consists of two SQL scripts: `schema.sql` which creates all the tables and defines relationships as well as `seed.sql` which populates the tables with initial data.

---

## Prerequisites

- A Supabase account
- Access to the Supabase SQL Editor

---

## Step 1: Create a new Supabase project

1. Go to https://supabase.com and sign in
2. Make a **New project** and fill in any necessary details

---

## Step 2: Create 3 users

The `profiles` table has a foreign key to Supabase's internal `auth.users` table, so users must exist in Supabase auth before the seed script can insert profiles.

1. In the Supabase project, go to **Authentication > Users**
2. Click **Add user** and create the following 3 users:

| Name          | Email             | Password    |
|---------------|-------------------|-------------|
| Perry Johnson | perry@chb.com     | password123 |
| Annie Bell    | annie@chb.com     | password123 |
| Grover Green  | grover@chb.com    | password123 |

3. After creating each user, copy their **UUID** from the Users table and replace the placeholder id's that are currently present in the seed file. These are the corresponding instances that must be replaced:

| Name          | Email             | Placeholder ID                       |
|---------------|-------------------|--------------------------------------|
| Perry Johnson | perry@chb.com     | c95763f6-7793-49b4-b2b5-9c7c8841a853 |
| Annie Bell    | annie@chb.com     | f269150d-ef66-437c-96d8-052b022c2d05 |
| Grover Green  | grover@chb.com    | d5450d5c-cb49-4ecd-a18a-9bc4af1b6d7c |

---

## Step 3: Run schema.sql

1. In the Supabase project, go to **SQL Editor**
2. Click **New query**
3. Open `schema.sql` and paste the full contents into the editor
4. Click **Run**

This creates all the tables, constraints, and foreign keys.

---

## Step 4: Run seed.sql

1. In **SQL Editor**, open a new query
2. Paste the updated contents of `seed.sql` (from step 2.3) into the editor
3. Click **Run**

This inserts all seed data across all tables.
