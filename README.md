# EduPath — Scholarships, Tech Awareness & Study Visas

A Next.js + Supabase content website with a protected admin dashboard. Articles support Markdown, external text links, and a custom Apply button at the end of each article.

## Stack
- Next.js App Router + TypeScript
- Supabase Auth + Postgres + Row Level Security
- Vercel deployment

## 1. Run locally

Install Node.js (LTS), then:

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. Without Supabase environment variables, the public site uses three clearly-labelled starter/demo articles. Admin sign-in requires Supabase setup.

## 2. Create Supabase project

1. Create a project at https://supabase.com/ (free tier subject to current limits).
2. Open SQL Editor and run `supabase/schema.sql`.
3. Go to Project Settings > API (or API Keys) and copy the Project URL and publishable/anon key.
4. Put them in `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_OR_PUBLISHABLE_KEY
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SITE_NAME=EduPath
```

5. In Authentication > Users, create your admin user with your email and a strong password.
6. In SQL Editor, run the following after replacing the email:

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
where email = 'YOUR_ADMIN_EMAIL';
```

7. Sign out and sign back in at `/admin` so the new admin role is present in the JWT.

IMPORTANT: Never put the Supabase `service_role` secret in a `NEXT_PUBLIC_` variable or browser code. This project only uses the public anon/publishable key; RLS protects write access.

## 3. Admin dashboard (unlinked private route)

Open `/admin` directly in the browser and sign in. The public navigation intentionally has no admin link. Only a Supabase account whose `app_metadata.role` is `admin` can enter the dashboard. You can:
- Create, edit, delete and publish articles.
- Choose one of the three categories.
- Add a title, URL slug, excerpt and cover image URL.
- Write article body in Markdown.
- Insert headings, ordinary links and CTA links using editor helper buttons.
- Add a prominent custom Apply button with any HTTPS destination URL.
- Save as Draft or Publish.

Markdown examples:

```md
## Eligibility

Write your content here. Use **bold text** and bullet lists.

- Requirement one
- Requirement two

[Read the official requirements](https://example.gov/requirements)
```

Use the dedicated Apply button fields for the main application CTA. Only link to official and verified scholarship or immigration portals when presenting a link as official.

## 4. Public search

The header Search control opens `/search`. Visitors can search published article titles, categories, excerpts and body text.

## 5. Push to GitHub

```bash
git init
git add .
git commit -m "Build EduPath education portal"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git push -u origin main
```

Create an empty GitHub repository first. Do not commit `.env.local`.

## 5. Deploy to Vercel

1. Import the GitHub repository in Vercel.
2. Add the same four environment variables under Project Settings > Environment Variables.
3. Deploy.
4. Set `NEXT_PUBLIC_SITE_URL` to your actual production URL and redeploy.
5. Test `/`, `/blog`, category pages, `/admin`, article publishing and sign-out.

IMPORTANT COMMERCIAL PLAN NOTE: Vercel Hobby is restricted to personal, non-commercial use. If this website is used to earn money or for commercial activity, use a Vercel plan that permits commercial use (currently Pro) or choose a hosting provider whose terms allow your commercial use on a free plan. Confirm current terms before monetizing.

## 6. Add real content

The demo articles are examples only. After Supabase is configured, add your researched, original articles through `/admin`. The public website reads published articles from Supabase. If the database is empty or unavailable, the public pages show the starter examples as a fallback; remove/replace these before public launch.

## 7. Before launch checklist

- Replace placeholder contact email and site identity.
- Replace demo articles with original, fact-checked content.
- Verify every scholarship and visa link on the official provider/government website.
- Customize legal pages for your actual analytics, cookies, newsletter and ad providers; obtain legal review if needed.
- Add a real author/editor profile and editorial policy.
- Add consent management if required by your audience's location and ad/analytics setup.
- Add your own AdSense publisher ID only after approval; do not place ads before complying with program policies.
- Test RLS by confirming anonymous users cannot insert, update or delete articles.
- Configure Supabase backups and monitor free-tier usage.

## Notes and limitations
- Admin uses Supabase email/password auth and database RLS. The app does not include public user registration.
- Images are entered as HTTPS image URLs; no image upload/storage feature is included in this first version.
- Markdown is rendered as content. Links in article body open in a new tab. Use the dedicated Apply button for the prominent article CTA.
- No automatic scholarship scraping, visa eligibility decision engine, email newsletter sender or payment checkout is included.

## Design and navigation notes
- Premium responsive editorial visual refresh with a high-contrast navy/indigo palette.
- No Admin button or admin link is shown anywhere in public navigation.
- Admin is accessed by directly visiting `/admin`; it requires the pre-created Supabase admin email/password and `app_metadata.role = admin`.
- The admin route is excluded from search indexing and robots crawling.
- Search is available in the public header and as a prominent homepage search field. It searches published article titles, categories, excerpts and body content.
- The admin area intentionally renders without the public header/footer.
