<div align="center">

# UrbanMatch

**Modern housing discovery, roommate compatibility matching, and property management platform.**

[![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![TanStack Query](https://img.shields.io/badge/TanStack_Query-5-FF4154?style=flat-square&logo=reactquery&logoColor=white)](https://tanstack.com/query)
[![Leaflet](https://img.shields.io/badge/Leaflet-1.9-199900?style=flat-square&logo=leaflet&logoColor=white)](https://leafletjs.com/)
[![Vitest](https://img.shields.io/badge/Vitest-3-6E9F18?style=flat-square&logo=vitest&logoColor=white)](https://vitest.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](./LICENSE)

[Live Demo](https://b7a7.vercel.app/) · [Backend API Repo](https://github.com/Saif-Smran/Assignment-B7A6-Housing-Roommate-Management-backend) · [API Swagger Docs](https://b7-a6.vercel.app/api/docs)

</div>

---

## Overview

**UrbanMatch** connects tenants, property owners, and platform administrators in a unified full-stack rental workflow across Bangladesh. Tenants can explore verified rooms via list, split, or interactive Leaflet map views, calculate roommate compatibility scores, compare shortlisted properties side-by-side, consult a listing-aware Gemini AI assistant, schedule viewings, submit applications, and pay rent or deposits through Stripe Checkout.

> **Backend Repository:** [Assignment-B7A6-Housing-Roommate-Management-backend](https://github.com/Saif-Smran/Assignment-B7A6-Housing-Roommate-Management-backend) (`https://b7-a6.vercel.app/api`)

---

## Demo Evaluation Credentials

Use the **One-Click Demo Login** buttons on `/login` (`POST /api/demo-login`) or sign in manually with the seeded demo accounts below:

| Role | Workspace | Email | Password | Default Route |
| :--- | :--- | :--- | :--- | :--- |
| **Admin** | Platform Moderation & Ledger | `testeradmin@example.com` | `testeradmin@1234` | `/dashboard/admin` |
| **Owner** | Property, Room & Payout Management | `testerowner@example.com` | `testerowner@1234` | `/dashboard/owner` |
| **Tenant** | Room Search, Bookings & Payments | `testertenant@example.com` | `testertenant@1234` | `/dashboard/tenant` |

> **Tip — In-Dashboard Demo Role Switcher:** When signed in with any `tester*@example.com` demo account, a dismissible **Demo Role Switcher** bar appears at the top of the dashboard navbar so evaluators can switch between **Tenant**, **Owner**, and **Admin** workspaces in one click without logging out.

---

## Screenshots & Walkthrough

> Add 3–4 captured screenshots under `docs/screenshots/` using the filenames below to render the visual walkthrough directly on GitHub:
> 1. `docs/screenshots/01-explore-map.png` — `/properties` in **Split** or **Map** view showing Leaflet pins + Match % badges
> 2. `docs/screenshots/02-room-match-shortlist.png` — Roommate Compatibility Quiz & 3-Way Shortlist Comparison Drawer
> 3. `docs/screenshots/03-tenant-dashboard-stripe.png` — Tenant Dashboard with applications & Stripe Checkout verification
> 4. `docs/screenshots/04-owner-property-uploader.png` — Owner Dashboard property wizard & Cloudinary image uploader

```markdown
<!-- Uncomment once screenshots are saved in docs/screenshots/ -->
<!--
| Explore & Interactive Map | Roommate Match & 3-Way Compare |
| :---: | :---: |
| ![Explore Map](docs/screenshots/01-explore-map.png) | ![Match & Shortlist](docs/screenshots/02-room-match-shortlist.png) |

| Tenant Dashboard & Stripe Flow | Owner Cloudinary Uploader |
| :---: | :---: |
| ![Tenant Dashboard](docs/screenshots/03-tenant-dashboard-stripe.png) | ![Owner Uploader](docs/screenshots/04-owner-property-uploader.png) |
-->
```

---

## Key Features

- **List / Split / Map Explorer (`/properties`)**: Dynamic client-rendered `Leaflet` + `react-leaflet` map view (`PropertiesExplorer` & `PropertiesMapView`) with city/type/budget filters, sorting, and hover-highlighted map markers.
- **Roommate Compatibility Quiz & Match %**: `RoommateQuizDialog` captures sleep schedule, cleanliness, noise preference, guest policy, budget, and preferred city to compute a personalized Match % score (`calculateRoomMatch`) across listing cards.
- **Saved Shortlist & 3-Way Comparison**: `ShortlistDrawer` persists saved listings and lets tenants compare up to 3 properties side-by-side (rent, deposit, availability, amenities, and match score).
- **Listing-Aware Gemini AI Assistant**: Floating `AiAssistantWidget` powered by `POST /api/chat` (`@google/genai`, `gemini-3.8-flash` by default) grounded in a 60-second cached active listings catalog from `/properties?limit=25` with per-IP rate limiting.
- **Stripe Checkout Verification**: `/payment/success` verifies transaction status directly with the backend (`GET /api/payments/verify-session/:sessionId`) rather than trusting client redirect parameters, paired with `/payment/cancel`.
- **Cloudinary Multi-Image Uploads**: `PropertyImageUploader` supports drag-and-drop uploads (up to 5 images, 5 MB max each in JPG/PNG/WebP/AVIF) streamed to Cloudinary via the backend API.
- **3 Role-Scoped Dashboards**:
  - **Tenant (`/dashboard/tenant`)**: Applications, viewing tours, maintenance tickets for approved rooms, Stripe payment history, and profile settings.
  - **Owner (`/dashboard/owner`)**: 4-step property creation wizard, room capacity & availability management, application approval/rejection, viewing confirmation, maintenance triage, and earnings analytics.
  - **Admin (`/dashboard/admin`)**: Platform revenue & user-role charts (`DashboardCharts`), user role management, property moderation, application oversight, and payment ledger auditing.

---

## System Architecture

```mermaid
flowchart LR
    Browser["Browser (Next.js App Router UI)"] -->|"Same-Origin Cookies + JSON"| NextApp["Next.js 16 Server"]

    subgraph NextServer["Next.js 16 Edge / Node Layer"]
        ProxyGuard["src/proxy.ts (Route & Role Guard)"]
        AuthBFF["/api/auth/* & /api/demo-login (HttpOnly Cookies)"]
        ApiProxy["/api/proxy/[...path] (Token Forwarding + Refresh)"]
        ChatAPI["/api/chat (Listing-Aware AI Endpoint)"]
    end

    NextApp --> ProxyGuard
    NextApp --> AuthBFF
    NextApp --> ApiProxy
    NextApp --> ChatAPI

    AuthBFF -->|"POST /api/auth/*"| ExpressAPI["Express 5 API (B7A6)"]
    ApiProxy -->|"Authorization: Bearer JWT"| ExpressAPI
    ChatAPI -->|"GET /api/properties?limit=25"| ExpressAPI
    ChatAPI -->|"Prompt + Catalog Context"| Gemini["Google Gemini API"]

    ExpressAPI --> Postgres[("PostgreSQL (Prisma 7)")]
    ExpressAPI --> Stripe["Stripe Checkout & Webhooks"]
    ExpressAPI --> Cloudinary["Cloudinary Media Storage"]
```

---

## Key Engineering Decisions

1. **HttpOnly Cookie BFF Proxy Eliminating Client-Side JWT XSS**
   - Authentication endpoints (`/api/auth/login`, `/api/auth/register`, `/api/auth/google`, `/api/auth/logout`, `/api/demo-login`) store access and refresh tokens in `HttpOnly`, `SameSite=Lax`, `Secure` (production) cookies (`um_access_token`, `um_refresh_token`) via `src/lib/session.ts`.
   - Browser API calls go exclusively to same-origin `/api/proxy/[...path]`, which attaches the `Authorization: Bearer` header server-side and automatically attempts a `/auth/refresh-token` rotation on `401` responses—keeping JWTs completely inaccessible to `window` or `localStorage`.

2. **Next.js 16 `src/proxy.ts` Fail-Closed Route & Role Guards**
   - Implements Next.js 16's `proxy.ts` convention (`resolveProxyAction`) across `/dashboard/:path*`, `/login`, and `/register`.
   - Validates JWT structure/expiration and performs Edge-compatible Web Crypto HS256 signature verification (`verifyJwtHs256`) when `JWT_ACCESS_SECRET` is configured, clearing stale cookies and enforcing strict `/dashboard/tenant`, `/dashboard/owner`, and `/dashboard/admin` role boundaries before page rendering.

3. **TanStack Query Error Propagation Without Stale Dual Caching**
   - Browser fetches via `fetchApi` (`src/api/client.ts`) enforce `cache: "no-store"` with `credentials: "include"` so the browser HTTP cache never competes with TanStack Query.
   - `unwrapApiData` (`src/hooks/useQueries.ts`) converts unsuccessful API payloads into typed `ApiError` rejections so TanStack Query surfaces real loading, empty, and error states instead of caching empty fallbacks.

---

## Project Structure

```text
├── src/
│   ├── api/                    # Typed domain API clients & fetchApi wrapper
│   ├── app/
│   │   ├── (auth)/             # /login, /register
│   │   ├── (public)/           # /, /properties, /properties/[id], /about, /contact, /faq, /terms
│   │   ├── api/                # BFF routes: /auth/*, /demo-login, /proxy/[...path], /chat
│   │   ├── dashboard/          # Tenant, Owner, and Admin workspaces + shared /profile
│   │   └── payment/            # Stripe /payment/success and /payment/cancel pages
│   ├── components/             # UI primitives, Leaflet map, quiz, shortlist, dashboards, AI widget
│   ├── hooks/                  # TanStack Query hooks (useQueries.ts)
│   ├── interfaces/             # Shared TypeScript domain contracts
│   ├── lib/                    # BFF session cookies, HS256 verifier, rate limiter, match scorer
│   ├── providers/              # Auth, Query, Theme, and Google OAuth providers
│   ├── validation/             # Zod form schemas
│   └── proxy.ts                # Next.js 16 request proxy & role guard
├── tests/                      # Vitest + Testing Library unit & component tests
├── .env.example                # Environment variable template
└── package.json                # Scripts & dependencies
```

---

## Local Setup

### Prerequisites

- **Node.js** v20+ and **npm** (or **Bun**)
- Running local or deployed **UrbanMatch API (`B7A6`)** instance

### Installation

1. **Clone the repository and install dependencies:**
   ```bash
   git clone https://github.com/Saif-Smran/Assignment-B7A6-Housing-Roommate-Management-Frontend.git
   cd Assignment-B7A6-Housing-Roommate-Management-Frontend
   npm install
   ```

2. **Configure environment variables:**
   ```bash
   cp .env.example .env.local
   ```
   Update `.env.local` as needed (defaults point `NEXT_PUBLIC_API_BASE_URL` to `http://localhost:5000/api` when developing against a local backend, or omit/point to `https://b7-a6.vercel.app/api`).

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

---

## Environment Variables

| Variable | Required | Scope | Description |
| :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_API_BASE_URL` | No | Public / BFF | Backend `/api` base URL (defaults to `https://b7-a6.vercel.app/api`) |
| `NEXT_PUBLIC_APP_URL` | No | Public | Canonical frontend URL (defaults to `http://localhost:3000`) |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | No | Public | Google OAuth 2.0 Client ID (enables Google SSO UI when set) |
| `GEMINI_API_KEY` | No | Server-only | Google Gemini API key for `POST /api/chat` (never prefix with `NEXT_PUBLIC_`) |
| `GEMINI_MODEL` | No | Server-only | Gemini model override (defaults to `gemini-3.8-flash`) |
| `JWT_ACCESS_SECRET` | No | Server-only | Optional HS256 secret matching `B7A6` for Edge HMAC verification in `src/proxy.ts` |
| `TESTER_TENANT_EMAIL` / `PASSWORD` | No | Server-only | Demo Tenant credentials used by `/api/demo-login` |
| `TESTER_OWNER_EMAIL` / `PASSWORD` | No | Server-only | Demo Owner credentials used by `/api/demo-login` |
| `TESTER_ADMIN_EMAIL` / `PASSWORD` | No | Server-only | Demo Admin credentials used by `/api/demo-login` |

---

## Available Scripts

| Script | Command | Description |
| :--- | :--- | :--- |
| `npm run dev` | `next dev` | Start Next.js development server |
| `npm test` | `vitest run` | Run Vitest unit and component test suite |
| `npm run typecheck` | `tsc --noEmit` | Run strict TypeScript type-checking |
| `npm run lint` | `biome check` | Run Biome linting and formatting checks |
| `npm run format` | `biome format --write` | Format source files with Biome |
| `npm run build` | `next build` | Build production application |
| `npm start` | `next start` | Serve production build |

---

## License

Licensed under the [MIT License](./LICENSE).
