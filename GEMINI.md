# Project Overview

This is a Nuxt.js 3 application, likely a speedcubing timer, that integrates with Supabase for user authentication, storing solve times, and user settings (including theme preferences). It uses `@nuxt/ui` for UI components and has a custom theming system.

# Building and Running

The project uses `pnpm` as the package manager.

*   **Setup:** `pnpm install`
*   **Development Server:** `pnpm dev` (runs on `http://localhost:3000`)
*   **Production Build:** `pnpm build`
*   **Preview Production Build:** `pnpm preview`

# Development Conventions

*   **Framework:** Nuxt.js 3 with Vue 3.
*   **UI Library:** `@nuxt/ui`.
*   **State Management:** Vue `ref` and `computed` for reactive state.
*   **Styling:** Scoped CSS in Vue components and global CSS variables for theming.
*   **Theming:** Custom theming system with predefined themes, stored in `app/composables/themes.ts` and managed by `app/composables/useTheme.ts`. User theme preferences are stored in Supabase.
*   **Authentication & Data:** Supabase is used for user authentication and data persistence (solves, user settings).
*   **Routing:** Nuxt.js file-system based routing (`app/pages/`).
*   **Composables:** Custom composables like `useTheme` are used for reusable logic.
*   **Environment Variables:** Supabase URL and key are loaded from environment variables via `runtimeConfig`.
