# Blog System

A full-stack blog application with posts and comments, built to demonstrate role-based access control (RBAC) and ownership-based authorization. The application defines four roles (super admin, moderator, regular user, guest) and enforces all authorization rules on the server, including the case where the owner of a post may moderate comments left on it.

## Tech stack

| Area              | Technology                                          |
| ----------------- | --------------------------------------------------- |
| Framework         | Next.js 16 (App Router, React Server Components)    |
| Language          | TypeScript                                          |
| Database          | MongoDB                                             |
| Data access       | Mongoose                                            |
| Authentication    | NextAuth (credentials provider, JWT sessions)       |
| Client state      | Redux Toolkit (UI state only)                       |
| Styling           | Tailwind CSS                                         |
| Runtime / tooling | Bun                                                 |
| Containers        | Docker Compose (MongoDB and the web app)            |

## Prerequisites

- [Bun](https://bun.sh) 1.x
- [Docker](https://www.docker.com/) and Docker Compose (used to run MongoDB)

## Configuration

The app is configured through environment variables. Copy the example file and fill in the values:

```bash
cp .env.example .env.local
```

| Variable          | Required | Description                                    | Example                                                                       |
| ----------------- | -------- | ---------------------------------------------- | ----------------------------------------------------------------------------- |
| `MONGODB_URI`     | Yes      | MongoDB connection string                      | `mongodb://admin:password@localhost:27017/rbac_blog?authSource=admin`         |
| `NEXTAUTH_URL`    | Yes      | Base URL of the application                    | `http://localhost:3000`                                                       |
| `NEXTAUTH_SECRET` | Yes      | Secret used to sign session JWTs               | any long random string                                                        |

Generate a secret with:

```bash
openssl rand -base64 32
```

When the web app runs inside Docker Compose, it must reach the database by the service name rather than `localhost`:

```
MONGODB_URI=mongodb://admin:password@mongodb:27017/rbac_blog?authSource=admin
```

## Running locally

This is the recommended setup for development: MongoDB runs in Docker, the app runs on the host with hot reload.

```bash
# 1. Install dependencies
bun install

# 2. Configure environment
cp .env.example .env.local        # set NEXTAUTH_SECRET

# 3. Start MongoDB
docker compose up -d mongodb

# 4. Seed demo data (users, posts, comments)
bun run seed

# 5. Start the dev server
bun dev
```

The app is then available at http://localhost:3000.

## Running with Docker (full stack)

This runs both the application and the database in containers. It does not require a local Bun installation or a `.env.local` file. The web service's environment variables are defined directly in `docker-compose.yml`, including a connection string that reaches the database by its service name (`mongodb`) rather than `localhost`.

The two services are:

- `mongodb` — MongoDB 7, exposed on port `27017`, with data persisted in a named volume.
- `web` — the Next.js app, built from the `Dockerfile` and exposed on port `3000`.

Steps:

```bash
# 1. Build the image and start both services in the background
docker compose up -d --build

# 2. Seed demo data (run once, after the containers are up)
docker compose exec web bun run seed
```

The app is then available at http://localhost:3000.

Before using this in any shared or non-local setting, change `NEXTAUTH_SECRET` (and the MongoDB credentials) in `docker-compose.yml`.

Other useful commands:

```bash
docker compose logs -f web     # follow the web app logs
docker compose ps              # show running services
docker compose down            # stop and remove the containers
docker compose down -v         # also remove the MongoDB volume (wipes all data)
```

If the web container starts before MongoDB is ready to accept connections, the first request may error; retrying after a few seconds, or running `docker compose restart web`, resolves it.

## Demo accounts

The seed script creates the following accounts. All use the password `password123`.

| Email                 | Role         |
| --------------------- | ------------ |
| super@example.com     | Super admin  |
| moderator@example.com | Moderator    |
| usera@example.com     | Regular user |
| userb@example.com     | Regular user |
| userc@example.com     | Regular user |
| guest@example.com     | Guest        |

The seed data is arranged to exercise the ownership rules: User A owns a post, and Users B and C have each commented on it. Re-running `bun run seed` resets the database to this state.

## Available scripts

| Command         | Description                                    |
| --------------- | ---------------------------------------------- |
| `bun dev`       | Start the development server with hot reload   |
| `bun run build` | Create a production build                      |
| `bun start`     | Run the production build                       |
| `bun run lint`  | Run ESLint                                     |
| `bun test`      | Run the permission unit tests                  |
| `bun run seed`  | Reset and reseed the database                  |

## Project structure

```
src/
  app/                         App Router routes (Server Components by default)
    layout.tsx                 Root layout: loads session, mounts providers and navbar
    page.tsx                   Home page (post list)
    login/, register/          Authentication pages
    posts/
      create/                  New post form
      [id]/                    Post detail and comments
      [id]/edit/               Edit post form
    admin/users/               User management (super admin only)
    api/auth/[...nextauth]/    NextAuth route handler
  actions/                     Server actions (all create/update/delete logic)
    post.actions.ts
    comment.actions.ts
    user.actions.ts
  lib/
    permissions.ts             Centralized RBAC rules (pure functions)
    permissions.test.ts        Unit tests for the permission rules
    auth.ts                    NextAuth configuration
    session.ts                 getCurrentUser() helper
    password.ts                bcrypt hashing
    db.ts                      Cached Mongoose connection
    serialize.ts               Mongoose documents to plain DTOs
  models/                      Mongoose schemas (User, Post, Comment)
  components/                  UI components grouped by feature
  store/                       Redux Toolkit store and slices
  types/                       Shared types and NextAuth augmentation
  proxy.ts                     Route guard (see note below)
scripts/
  seed.ts                      Demo data
```

## How it works

### Authentication

Login uses NextAuth's credentials provider, configured in `src/lib/auth.ts`. The `authorize` callback looks up the user by email, compares the submitted password against the stored bcrypt hash, and returns the user's `id`, `name`, `email`, and `role`. Sessions use the JWT strategy: the `jwt` callback writes the user id and role onto the token, and the `session` callback exposes them on `session.user`. Server-side code reads the current user through `getCurrentUser()` in `src/lib/session.ts`.

### Authorization (RBAC)

All authorization logic is centralized in `src/lib/permissions.ts` as pure functions, for example `canCreatePost`, `canUpdatePost`, `canDeletePost`, `canDeleteComment`, `canManageUsers`, and `canChangeUserRole`. The module has no dependency on Mongoose or NextAuth, which keeps the rules easy to read and lets them be unit tested directly and reused in both server and client code.

| Action               | Super admin | Moderator | Regular user                          | Guest |
| -------------------- | ----------- | --------- | ------------------------------------- | ----- |
| View posts/comments  | Yes         | Yes       | Yes                                   | Yes   |
| Create post/comment  | Yes         | Yes       | Yes                                   | No    |
| Edit own post        | Yes         | Yes       | Yes                                   | No    |
| Edit any post        | Yes         | No        | No                                    | No    |
| Delete any post      | Yes         | Yes       | Own posts only                        | No    |
| Delete comment       | Yes         | Yes       | Own comments, or any on own post      | No    |
| Manage users         | Yes         | No        | No                                    | No    |
| Change a user's role | Yes         | No        | No                                    | No    |

Ownership rule: if User A owns a post and User B comments on it, A may delete B's comment (A owns the post), B may delete their own comment, but an unrelated User C may not. This is implemented in `canDeleteComment(user, comment, post)`.

### Where authorization is enforced

Authorization is enforced on the server. Every mutation is a server action (in `src/actions/`) that connects to the database, loads the current user, loads the affected record, checks the relevant permission function, and only then writes. Because server actions are reachable by direct request, this is the authoritative layer.

The remaining layers are conveniences only:

- `src/proxy.ts` redirects unauthenticated users to the login page and non-admins away from `/admin`.
- The UI hides controls a user cannot use by calling the same permission functions.
- Redux mirrors the session for rendering the navbar. It is never used to make authorization decisions.

### Data model and cascading deletes

A user has many posts and comments; a post has many comments. Deleting a post also deletes its comments. Deleting a user (super admin only, and never oneself) removes that user's posts, the comments on those posts, and the user's own comments.

## Development guide

- Routes and components are Server Components by default. Add `"use client"` only for interactive pieces (forms, buttons, providers).
- All writes go through a server action in `src/actions/`. Do not mutate from client code; call an action so the permission check runs on the server.
- Add or change permission rules only in `src/lib/permissions.ts`, and cover them in `permissions.test.ts`. Avoid scattering role checks through components or actions.
- Convert Mongoose documents to plain objects with the helpers in `src/lib/serialize.ts` before passing them to client components.
- The path alias `@/*` maps to `src/*`.

To add a new mutation:

1. Add the rule to `permissions.ts` and a test for it.
2. Add a `"use server"` function in the relevant `*.actions.ts` that loads the record, checks the permission, performs the write, and calls `revalidatePath`.
3. Build the UI as a Server Component, using a small client component for the interactive part and hiding it with the same permission function.

## Testing

The permission rules are covered by unit tests in `src/lib/permissions.test.ts`:

```bash
bun test
```
