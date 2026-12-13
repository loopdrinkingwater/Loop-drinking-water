# LOOP Drinking Water

Corporate website, product catalog, custom bottle labeling request portal, bulk supply inquiry system, and admin management dashboard for **LOOP Drinking Water** (Bangladesh).

## Business Model Scope

- LOOP manages brand strategy, customized bottle labeling, marketing, direct & corporate sales, customer relationships, and distribution in partnership with a dedicated water manufacturing partner.
- No dealer, distributor, or franchise registration/commission workflows exist on this platform.
- Placeholder fields are clearly marked for company contact info, verified lab reports, and regulatory certificates until uploaded by an administrator.

## Tech Stack

- **Frontend**: React 19, TypeScript, React Router, Tailwind CSS v4, Lucide Icons
- **Backend / Database / Auth / Storage**: Supabase (PostgreSQL + Row Level Security + Auth + Storage Buckets)
- **Demo Mode**: Automatically activates with realistic editable sample data and browser `localStorage` persistence when Supabase credentials are not configured, with clear Demo Mode notices.

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and optionally provide your Supabase credentials:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```
3. Start the dev server:
   ```bash
   npm run dev
   ```

## Supabase Setup

1. Create a new Supabase project.
2. Open the **SQL Editor** and execute `supabase/migrations/001_initial_schema.sql`.
3. Create an administrator account in **Authentication -> Users**, then insert their `id` and `email` into `public.admin_profiles`:
   ```sql
   insert into public.admin_profiles (id, email, full_name, role)
   values ('<USER_UUID>', 'admin@yourdomain.com', 'LOOP Admin', 'super_admin');
   ```
4. Verify Storage buckets `loop-media` (public) and `custom-labels` (private, admin-readable) are created.
5. Never expose `SUPABASE_SERVICE_ROLE_KEY` in frontend code or `VITE_` variables.

## Deployment on Vercel

1. Push the repository to GitHub/GitLab.
2. Import the project into Vercel (Framework Preset: **Vite**).
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under Project Environment Variables.
4. Ensure SPA fallback routing is handled via `vercel.json`.
5. Deploy (`npm run build` outputs to `dist`).
Website deployment update.
