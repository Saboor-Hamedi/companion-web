# Companion — AI Reading & Knowledge Platform (Web Edition)

**Companion** is a full-stack editorial reading, interactive learning, AI tutoring, and creator publishing web platform—rebuilt and migrated from [`react-native-companion`](https://github.com/Saboor-Hamedi/react-native-companion) into a clean, scalable **TypeScript, React 19, Tailwind CSS v4, HTML5, and Express** architecture connected to **Supabase PostgreSQL** and **PayPal REST API v2**.

---

## Migration Highlights: React Native → TypeScript, Tailwind CSS & HTML5

Moving Companion from Expo / React Native (`StyleSheet`, `expo-router`, native tabs) to a modern web stack delivered major improvements in type safety, styling maintainability, desktop ergonomics, and security:

| Layer | Previous (React Native / Expo) | Migrated (Web Edition) |
| :--- | :--- | :--- |
| **Language & Contracts** | Mixed JS/TS helpers & Expo `+api` routes | **Strict TypeScript** across shared domain models (`src/types/index.ts`), Express API routers, and React components |
| **Styling & Themes** | React Native `StyleSheet.create` & JS theme objects | **Tailwind CSS v4** with semantic CSS custom properties (`Paper`, `Warm`, `Night`), `@custom-variant dark`, and live font scaling (`--reader-scale`) |
| **Markup & Accessibility** | `<View>`, `<Text>`, `<Pressable>` primitives | **Semantic HTML5** (`<header>`, `<nav>`, `<main>`, `<article>`, `<figure>`, `role="switch"`, `role="dialog"`, `focus-visible`) |
| **Audio Narration** | `expo-speech` / platform wrapper | **HTML5 Web Speech API** (`usePostAudio`) with automatic EN / FA / ID language detection, neural voice ranking, speed control (`0.85x–1.5x`), and progress tracking |
| **Media & Performance** | `expo-image` + native modals | Resilient `CoverMedia` with gradient fallbacks, privacy-enhanced `youtube-nocookie.com` embeds, and working **Data Saver** & **Autoplay** toggles |
| **Backend & Security** | Expo Router server routes | Modular **Express + TypeScript** server (`server.ts`) with repository pattern, server-side Supabase service-role access, bcrypt password hashing, HMAC-SHA256 Bearer tokens, and live RBAC (`admin`, `manager`, `reader`) |

---

## Key Features

- **Editorial Reading Feed & Archive**: 3-tier front-page hierarchy (Lead Featured Story + Editorial Grid), category tabs (`Study Notes`, `Discussion`, `Question`, `Resources`, `Tips`), live keyword & `#hashtag` search with persisted `search_history`, likes, bookmarks, and cursor-based pagination.
- **Immersive Article Reader**: Drop-cap Markdown rendering, hairline pull quotes, built-in **Audio Reader Bar**, embedded **YouTube companion lectures**, and seamless **PayPal paywall unlocking** for paid monographs.
- **Creator Studio & AI Writer**: Admins and Managers can compose or edit posts with Markdown preview, cover image uploads or curated gradient thumbnails, YouTube embeds, Public/Private visibility, PayPal pricing, and an integrated **AI Writer Drawer** (`Professional`, `Casual`, `Academic`, `Summary` tones).
- **Interactive Lessons**: Structured modules across *Language*, *Technology*, *Science*, and *Life Skills* with step-by-step quizzes, instant explanations, and persisted progress tracking.
- **Companion AI Tutor**: 4 study modes (`Ask`, `Summarize`, `Explain`, `Quiz`) powered server-side, returning structured Markdown answers, clickable follow-ups, and automatic related-post recommendations from your database.
- **Complete Working Settings Suite**:
  - **Appearance & Reading**: Live `Paper` / `Warm` / `Night` theme switcher, `Compact` / `Standard` / `Large` reading scale, plus working toggles for **Notifications**, **Autoplay Video**, **Data Saver Mode**, and **Tactile Feedback**.
  - **Personal Information**: Display name and avatar upload/URL updates saved to `public.profiles`.
  - **Security & Account**: Password change with live strength meter, sign-out, and confirmed account deletion.
  - **Manage Users (Admin)**: Live member search, role filtering, and instant `Admin` / `Manager` / `Reader` role updates with self-demotion protection.
  - **Analytics Dashboard (Admin)**: Revenue KPIs, completed PayPal sales, member role breakdown, Most Purchased Editions, and Most Liked Articles.

---

## Clean & Scalable Project Structure

```text
├── index.html                        # HTML5 entry & editorial typography (Fraunces, Plus Jakarta Sans, JetBrains Mono)
├── server.ts                         # Express entry point (API + Vite middleware in dev, static dist in prod)
├── supabase/
│   └── schema.sql                    # Idempotent PostgreSQL schema with RLS, trigram search indexes & triggers
├── server/
│   ├── config/env.ts                 # Typed environment & integration capability helpers
│   ├── db/
│   │   ├── supabase.ts               # Server-only Supabase service-role client & Edge Function bridge
│   │   ├── localStore.ts             # Schema-faithful preview store when Supabase env vars are unset
│   │   └── repository.ts             # Unified data repository (PostgreSQL via Supabase or local preview)
│   ├── services/
│   │   ├── session.ts                # Signed HMAC-SHA256 Bearer auth with jti revocation
│   │   ├── rbac.ts                   # Typed RBAC permission matrix (admin / manager / reader)
│   │   ├── rateLimit.ts              # Sliding-window brute-force protection for auth endpoints
│   │   ├── paypal.ts                 # PayPal REST API v2 orders/capture + optional Edge Function bridge
│   │   └── ai.ts                     # Supabase Edge Function (COMPANION_DEEPSEEK_AI) + Gemini fallback
│   └── routes/
│       ├── auth.ts                   # /api/auth/* (register, login, logout, profile, password, account)
│       ├── posts.ts                  # /api/posts, /api/post/:id, /api/post/:id/like
│       ├── payments.ts               # /api/payments/paypal/create-order & capture-order
│       ├── admin.ts                  # /api/admin/users & /api/admin/analytics
│       ├── ai.ts                     # /api/ai/chat, /api/ai/generate, /api/ai/recommend
│       └── search.ts                 # /api/search/history
└── src/
    ├── index.css                     # Tailwind CSS v4 + @custom-variant dark + 3-theme design tokens
    ├── types/index.ts                # Shared strict TypeScript interfaces
    ├── context/                      # ThemeContext, AuthContext (in-memory Bearer token), NotificationContext
    ├── services/api.ts               # Typed frontend API client
    ├── hooks/usePostAudio.ts         # Multi-language HTML5 Speech Synthesis audio reader
    ├── utils/                        # Formatters, role helpers, YouTube & safe URL validators
    ├── data/lessons.ts               # Interactive curriculum modules
    └── components/
        ├── layout/TopBar.tsx         # 3-zone editorial top navigation bar
        ├── posts/                    # PostCard, PostDetailView, AudioReaderBar, YouTubeEmbed, PostCreatorModal
        ├── payments/                 # PayPalCheckoutModal
        ├── ui/                       # MarkdownContent, CoverMedia, ConfirmModal, ToastContainer
        └── views/                    # FeedView, LessonsView, AiTutorView, ProfileView, AuthView, SettingsView
```

---

## Setup & Configuration

### 1. Supabase Database Setup
1. Create or open your Supabase project.
2. Open **SQL Editor** in the Supabase dashboard.
3. Copy and run the entire contents of [`supabase/schema.sql`](./supabase/schema.sql).
   - Creates `public.profiles`, `public.posts`, `public.search_history`, `public.purchases`, `public.payment_transactions`, and `public.likes`.
   - Enables Row-Level Security (RLS) with zero public anon policies so all reads and writes route safely through the Express server using `SUPABASE_SERVICE_ROLE_KEY`.

### 2. Environment Variables
Copy `.env.example` to `.env` (or configure secrets in your hosting platform):

```env
GEMINI_API_KEY=your_gemini_api_key
APP_URL=http://localhost:3000

# Supabase (accepts either SUPABASE_URL or EXPO_PUBLIC_SUPABASE_URL on the server)
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Companion Supabase Edge Function AI agent
COMPANION_DEEPSEEK_AI_FUNCTION=companion-deepseek-ai
USE_SUPABASE_EDGE_FUNCTIONS=true

# PayPal REST API v2
PAYPAL_CLIENT_ID=your_paypal_client_id
PAYPAL_CLIENT_SECRET=your_paypal_client_secret
PAYPAL_MODE=sandbox
PAYPAL_ME_HANDLE=saboor10
```

### Role-Based Access Control (RBAC)
Every protected API route re-checks the user's live role from `public.profiles` against a strict TypeScript permission matrix (`server/services/rbac.ts`):
- **`admin`**: Full platform control — manage users and roles, view analytics, create/edit/delete all posts, view private drafts, and generate AI drafts.
- **`manager`**: Full editorial CRUD — create, edit, publish, and delete posts, view private posts, and use the AI writer. No access to admin user management or analytics.
- **`reader`**: Standard member — read, listen, like, bookmark, search, and purchase posts. Strictly blocked (`HTTP 403`) from creating, editing, or deleting posts.

> **Security Note**: There is intentionally no public "Admin Setup" tab or elevation endpoint on the login screen. Promote your initial administrator directly in Supabase SQL Editor (`UPDATE public.profiles SET role = 'admin' WHERE email = 'you@example.com';`) or via an existing admin in **Settings → Manage Users**.

### 3. Install & Run

```bash
npm install
npm run dev
```

For production builds:

```bash
npm run build
NODE_ENV=production npm start
```

---

## API Reference

- **Auth**: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET/PUT /api/auth/profile`, `PUT /api/auth/password`, `DELETE /api/auth/account`
- **Posts**: `GET/POST /api/posts`, `GET/PUT/DELETE /api/post/:id`, `POST /api/post/:id/like`
- **PayPal Payments**: `POST /api/payments/paypal/create-order`, `POST /api/payments/paypal/capture-order`
- **AI & Discovery**: `POST /api/ai/chat`, `POST /api/ai/generate`, `GET /api/ai/recommend`, `GET/DELETE /api/search/history`
- **Admin**: `GET/PATCH /api/admin/users`, `GET /api/admin/analytics`
- **Status**: `GET /api/system/status`
