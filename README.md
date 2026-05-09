# Habit Tracker REST API

Backend-only habit tracking API built with Node.js, TypeScript, Express, Prisma, PostgreSQL/Neon, JWT, bcrypt, Jest, and Supertest.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create an `.env` file:

```bash
cp .env.example .env
```

3. Add your Neon PostgreSQL URL:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?sslmode=require"
JWT_SECRET="replace-with-a-long-random-secret"
JWT_EXPIRES_IN="7d"
PORT=3000
```

4. Create database tables and generate Prisma Client:

```bash
npx prisma migrate dev --name init
```

5. Seed demo data:

```bash
npm run seed
```

Demo login:

```text
demo@example.com
password123
```

6. Start the API:

```bash
npm run dev
```

Swagger docs are available at `http://localhost:3000/docs`.

## Scripts

```bash
npm run dev
npm run build
npm test
npm run test:watch
npm run migrate
npm run seed
```

Tests require a real `DATABASE_URL`. If no database URL is configured, database-backed integration tests are skipped and the app setup tests still run.

## JWT Usage

Register or log in to receive a JWT. Send it on protected routes:

```http
Authorization: Bearer <token>
```

All `/habits` routes require this header.

## Schema Design

`User`

- Owns habits, tags, and tracking logs.
- Has unique `email`.
- Stores `passwordHash`, never plain text passwords.

`Habit`

- Belongs to a user.
- Fields: `title`, `description`, `frequency`, `reminderTime`.
- `frequency` is `daily` or `weekly`.
- Connected to tags through `HabitTag`.

`Tag`

- Belongs to a user.
- Unique per user by `userId + name`.

`TrackingLog`

- Belongs to a habit and user.
- Stores `completedDate` as a date-only PostgreSQL value.
- Unique per `habitId + completedDate`, so a habit can only be completed once per day.

## Routes

### `POST /register`

Request:

```json
{
  "name": "Rahul Bagal",
  "email": "rahul@example.com",
  "password": "password123"
}
```

Response:

```json
{
  "success": true,
  "message": "User registered successfully",
  "token": "<jwt>",
  "user": {
    "id": "user_id",
    "name": "Rahul Bagal",
    "email": "rahul@example.com"
  }
}
```

### `POST /login`

Request:

```json
{
  "email": "rahul@example.com",
  "password": "password123"
}
```

Response includes a JWT token.

### `POST /habits`

Request:

```json
{
  "title": "Morning Walk",
  "description": "Walk for 20 minutes",
  "frequency": "daily",
  "tags": ["health", "fitness"],
  "reminderTime": "07:30"
}
```

### `GET /habits`

Returns habits for the authenticated user.

Optional query params:

- `tag=health`
- `page=1`
- `limit=10`

### `GET /habits/:id`

Returns one user-owned habit.

### `PUT /habits/:id`

Updates habit details. Accepts any of:

```json
{
  "title": "Evening Walk",
  "description": "Updated note",
  "frequency": "weekly",
  "tags": ["health"],
  "reminderTime": "18:30"
}
```

Use `null` for `description` or `reminderTime` to clear them.

### `DELETE /habits/:id`

Deletes one user-owned habit.

### `POST /habits/:id/track`

Marks the habit complete for today. A duplicate completion for the same day returns `409`.

### `GET /habits/:id/history`

Returns the last seven calendar days:

```json
{
  "success": true,
  "data": {
    "habitId": "habit_id",
    "history": [
      { "date": "2026-05-03", "completed": false },
      { "date": "2026-05-04", "completed": true }
    ],
    "streak": 2
  }
}
```

## Error Shape

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "path": "body.email",
      "message": "Invalid email"
    }
  ]
}
```

## Rate Limiting

Defaults:

- Global: 100 requests/hour.
- Auth routes: 20 requests/hour, successful requests skipped.

Override with:

```env
RATE_LIMIT_WINDOW_MS=3600000
RATE_LIMIT_MAX=100
AUTH_RATE_LIMIT_MAX=20
```
