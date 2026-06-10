# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## ⚠️ This Next.js is modified — read the bundled docs first

`next@16.2.7` in this repo is NOT stock Next.js. APIs, conventions, and defaults differ from anything in training data, and the bundled docs contain deliberately non-standard APIs (e.g. `unstable_instant`, `unstable_retry`, `unstable_catchError`, Cache Components). The docs also embed `{/* AI agent hint: ... */}` comments — read them.

**Before writing or changing any Next.js code, read the relevant guide under [node_modules/next/dist/docs/](node_modules/next/dist/docs/)** (`01-app/` for App Router, `01-app/02-guides/upgrading/version-16.md` for v16 changes). Do not assume an API exists or behaves as you remember — verify it in these docs. Heed every deprecation notice.

## What this project is

**Current state:** only the default `create-next-app` output exists ([src/app/](src/app/) has `layout.tsx`, `page.tsx`, `globals.css`). The structure in `context/04` does not exist yet — it is the target, not reality. Do not recreate the app.

## Commands

Package manager is **Bun** (not npm/yarn).

```bash
bun install                      # install deps
bun dev                          # dev server (http://localhost:3000)
bun run build                    # production build
bun run lint                     # eslint (flat config, eslint.config.mjs)
bun run seed                     # seed demo users/posts/comments (script not yet created — see Task 13)

docker compose up -d mongodb     # DB only, for local dev against `bun dev`
docker compose up --build        # full stack (web + mongodb) — for final testing
```

## Architecture rules (non-negotiable for this assessment)

- **Stack:** App Router + TypeScript + MongoDB/Mongoose + NextAuth (Credentials, JWT session with `id`+`role`) + Redux Toolkit + Tailwind v4. Import alias `@/*` → `src/*`.
- **All RBAC logic lives in `src/lib/permissions.ts`** — `canViewContent`, `canCreatePost`, `canUpdatePost`, `canDeletePost`, `canCreateComment`, `canDeleteComment`, `canManageUsers`, `canDeleteUser`. Never scatter role checks across components/actions.
- **Authorization is server-side, always.** Every Server Action mutation: connect DB → `getCurrentUser()` → load resource → permission check → act → revalidate. UI hiding is cosmetic only; the backend must still reject forbidden requests.
- **Redux is UI state only** (mobile menu, loading, optional session mirror). Never a security/authorization source of truth.
- **The critical ownership rule:** a post owner can delete *any* comment on their own post; comment authors can delete their own; moderators/super-admins can delete any; unrelated regular users and guests cannot. This is the heart of the task — get it exactly right (see `context/06`).
- **Server Components by default.** Client Components only for forms, buttons, and the Redux/Session providers. Server Actions for CRUD; a Route Handler only for NextAuth.
- **Do not over-engineer:** no repositories, services-for-everything, use-cases, DDD/CQRS, Redis, queues, microservices, file upload, or extra abstraction layers.
