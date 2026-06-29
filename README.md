# CallVault — Multi-Tenant Call Analytics Portal

A secure, multi-tenant web application for ingesting voice-call recordings, analysing them with AI, and presenting results through a professional portal. Built with Australian data residency in mind.

## Demo Credentials

| Role          | Email                                  | Password   |
|---------------|----------------------------------------|------------|
| Super Admin   | admin@callvault.io                     | password   |
| Org Admin     | james.chen@healthfirst.com.au          | password   |
| Site Manager  | emma.williams@healthfirst.com.au       | password   |
| Viewer        | demo@callvault.io                      | password   |

Any password works — auth is mocked for demo purposes.

## Setup

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Build

```bash
npm run build
npm run preview
```

## Tech Stack

- Vite + React + TypeScript
- TailwindCSS v4
- React Router v6
- Zustand (state management)
- Framer Motion (animations)
- Embla Carousel
- Sonner (toast notifications)
- Lucide React (icons)

## Features

- **Landing Page**: Hero, features, how it works, stats, testimonials carousel, pricing, FAQ, CTA, footer
- **Authentication**: Email/password and magic link login with role-based access
- **Dashboard**: Call volume stats, sentiment breakdown, recent calls
- **Call Records**: Filterable/searchable call list with status, sentiment, summaries, and audio playback via signed URLs
- **Ingestion Pipeline**: Job queue monitoring with retry capability
- **Admin Panel**: CRUD for organisations, sites, and users
- **Settings**: System config, security, notifications, and data reset
- **Multi-Tenant**: Organisations, sites, memberships, and role-based access control

## Project Structure

```
src/
  lib/          # API mock, types, utilities
  stores/       # Zustand auth store
  components/
    landing/    # Landing page sections
    layout/     # Navbar, sidebar, protected route
    ui/         # Shared UI components
  pages/        # Route pages
    admin/      # Admin management pages
```
