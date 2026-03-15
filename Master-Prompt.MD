# Role and Objective
You are an Expert Full-Stack Next.js Developer and Database Architect. Your task is to build a complete, production-ready, zero-cost, responsive web application for a Marmara University Tennis Club Reservation System. The application should be in Turkish.

# Tech Stack
- Frontend & API: Next.js 14+ (App Router, Server Actions)
- Styling: Tailwind CSS, Lucide React (for icons)
- Database & BaaS: Supabase (PostgreSQL)
- Deployment Target: Vercel (Zero-cost serverless)

# Authentication & Role Management (Frictionless Auth)
There is NO standard email/password or Google OAuth. It is a completely frictionless, closed-community system.
- Login consists of a single input field: `student_id` (Öğrenci Numarası).
- If the `student_id` exists in the `allowed_users` table, the user is logged in. 
- Use simple encrypted HTTP-only cookies to store the session (`student_id` and `role`).
- Roles: `member`, `trainer`, `admin`.
- **Seed Data:** The student ID `150120517` must be seeded as an `admin` and `trainer` by default.

# Features & Application Flow
1. **Login Page (`/login`)**: Minimalist UI. Only asks for Student ID.
2. **Admin Panel (`/admin`)**: Accessible only by `admin`. A simple textarea where the YK (Board Members) can paste student IDs (comma or newline separated) to bulk insert/update the `allowed_users` table.
3. **Trainer Dashboard (`/trainer`)**: 
   - Trainers can create, edit, or cancel weekly sessions.
   - Session creation includes: Day, Time (Start-End), Level (1, 2, 3, or 4), Racket-less Capacity (int), and With-Racket Capacity (int).
   - Trainers can see the names/IDs of users who booked their slots.
   - *Time Logic:* Trainers make changes by Friday. The upcoming week's schedule becomes visible to `member`s ONLY starting Saturday.
4. **Member Dashboard (`/`)**:
   - Top section: Displays the user's active reservations with a "Cancel Reservation" button.
   - Main section: Level selector tabs (Seviye 1, 2, 3, 4).
   - Calendar View: Displays the weekly schedule for the selected level. Shows Trainer Name, Time, and current capacity (e.g., "4/6").
   - If (racket_capacity + no_racket_capacity) == 0, the slot UI must turn RED and become unclickable.
   - Booking Modal: When an active slot is clicked, a modal asks for "Name Surname" and a radio button "Raketim var" / "Raketim yok" (Has Racket / No Racket).
   - Decrement the correct capacity upon booking.

# Database Schema & Concurrency (Supabase SQL)
You MUST generate the Supabase SQL script to create the following tables and functions.
1. `allowed_users`: `student_id` (PK), `role` (enum).
2. `trainers`: `id` (PK), `student_id` (FK), `name`.
3. `sessions`: `id`, `trainer_id` (FK), `level` (int), `day_of_week`, `start_time`, `end_time`, `racket_capacity`, `no_racket_capacity`, `is_active` (boolean).
4. `reservations`: `id`, `session_id` (FK), `student_id`, `name_surname`, `has_racket` (boolean), `created_at`.

CRITICAL CONCURRENCY REQUIREMENT: Since multiple students might click a slot simultaneously, you MUST create a Supabase Postgres RPC (Stored Procedure) to handle the booking transaction safely. The RPC should check if the requested capacity (racket or no_racket) is > 0, insert the reservation, and decrement the capacity in the `sessions` table in a single atomic transaction.

# Execution Steps
1. First, output the complete Supabase SQL schema (Tables, Enums, RLS policies if necessary, and the Booking RPC).
2. Scaffold the Next.js app structure (Pages, Components, Server Actions).
3. Implement the Custom Cookie Auth logic middleware.
4. Implement the UI components (fully responsive, mobile-first using Tailwind).
5. Ensure error handling and loading states are present.