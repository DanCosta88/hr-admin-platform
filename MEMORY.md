---
{
  "session_count": 9,
  "last_compacted": "",
  "schema_version": 2
}
---

# Project Memory

## 🎯 Project Goal
Replicate an HR website with all pages and functionality. The project involves implementing a complete HR web application with multiple pages including Team, Jobs, Blog, Contact, and job application workflows, with both frontend and backend integration.

## 📦 Built Features
- 2026-05-08: SEO optimization across 8 pages with react-helmet-async (2026-05-02)
- 2026-05-08: Database schema tables for contact submissions, blog posts, jobs, and job applications (2026-05-02)

## ⚠️ Known Issues / TODOs
- Vite pre-bundling configuration requires explicit handling of CJS dependencies not auto-bundled by default

## 📚 Recent Sessions
### Session 2026-05-02 14:20
- Built full-stack dark modern HR consulting website with Next.js, Prisma, and PostgreSQL, including 8 public pages (Home, Services, Team, Jobs Portal, Blog, Contact) and admin panel with authentication
- Implemented job listings with search/filter by location/type/category, job detail pages, and in-app application forms that persist to database
- Created admin dashboard with full CRUD for jobs, blog posts, testimonials, and management views for applications and contact submissions with status tracking
- Deployed responsive design with OLED black theme, blue primary + orange accent colors, and animated hero gradient across all pages

### Session 2026-05-02 14:21
• Fixed `/api/v1/testimonials` endpoint by resolving column name mismatches between API queries and database schema (`author_name` → `name`, `author_title` → `title`, etc.)
• Implemented field mapping layer in backend route to maintain API interface while correctly querying actual database columns

### Session 2026-05-02 14:22
• Fixed column name mismatches across 4 backend routes (`admin.py`, `jobs.py`, `blog.py`, `applications.py`) — changed `is_published` to `published` to match actual DB schema
• Corrected salary field mapping in jobs route from single `salary_range` column to separate `salary_min`/`salary_max` columns
• Fixed blog route to use correct column names: `author` instead of `author_name`, `featured_image` instead of `cover_image_url`, and `tags` as native array instead of JSONB
• Resolved ASGI application exception by aligning all ORM queries with actual database table definitions

### Session 2026-05-02 14:23
• Fixed column name mismatch in testimonials/jobs update endpoints by ensuring `field_map` explicitly maps `is_published` → `published` to prevent unmapped fields from bypassing the schema
• Debugged ASGI application exception caused by frontend spreading full object (with `is_published`) into PUT body, which generated invalid SQL when dynamic `set_clause` used unfiltered dict keys
• Replaced implicit field handling with explicit field mapping pattern across update routes to prevent raw column names from leaking into SQL queries

### Session 2026-05-02 14:32
- Implemented deep dark theme with purple-black background and global design token system using Tailwind config
- Built glassmorphic navbar and buttons with liquid-glass frosted effect and gradient borders in hero section
- Added responsive giant "Grow" headline with steel-blue gradient and clamp-based sizing (80px–230px)
- Created looping background video with RAF-based fade transitions and infinite brand logo marquee animation at 20s cycle time

### Session 2026-05-02 14:39
- Request: <project-context> # Replicate all the website and pages of the HR webs... - Application Context  *Generated on: 2026-05-

### Session 2026-05-02 14:49
• Built reusable `ConsultationModal` component with contact form (name, email, phone, company, request type, message) wired to `/api/v1/contact/submit` endpoint
• Created admin account (`admin@clearwaterhr.com` / `clearwaterhradmin`) in database with admin role and verified status for `/admin` panel access
• Unified three CTA buttons ("Book free consultation", "Schedule a Consult", "Book Consultation") across navbar and hero to trigger same modal instead of separate page navigation
• Implemented SHA-256 password hashing with fixed salt format (`salt:hash`) in database for admin credential verification

### 2026-05-08 16:22
- Added SEO integration using react-helmet-async to all 8 public pages with optimized titles, meta descriptions, Open Graph, and Twitter Card tags
- Added JSON-LD structured data for Organization and LocalBusiness on homepage
- Verified backend API endpoints (/api/v1/contact, /api/v1/blog, /api/v1/jobs, /api/v1/applications) are active
- Added missing database schema tables (contact_submissions, blog_posts, jobs, job_applications) to ensure proper creation on startup

### 2026-05-08 16:25
- Diagnosed and resolved Vite pre-bundling issue with `react-fast-compare` (CJS module dependency of `react-helmet-async`)
- Added `react-fast-compare` and related sub-modules to Vite pre-bundling configuration
- Removed unused `@fontsource/geist-sans` dependency
- Confirmed all backend tables and routes exist and are populated; no backend changes required
