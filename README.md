# EventHive API

A RESTful event management system with two roles: **organizer** and **attendee**. Organizers can create, update and delete events. Everyone can browse events. Both roles can book tickets for events, except organizers cannot book their own events. Authentication is JWT-based, with role-based route protection.

## 🔗 Links

- **GitHub Repo (Public):** https://github.com/yourusername/eventhive-api
- **Live Deployment (Public):** https://event-management-rest.vercel.app/
- **Interview Video (Public):** https://youtu.be/your-video-id

## ✨ Features

- JWT authentication (signup and login)
- Role-based access control (`organizer`, `attendee`)
- Event CRUD (create, update and delete are organizer only)
- Ticket booking and cancellation
- Request validation with Zod
- Standard success and error response format (no stack traces or raw SQL errors exposed)

## 🛠 Tech Stack

- Node.js, Express.js, TypeScript
- PostgreSQL (`pg`)
- JWT (`jsonwebtoken`), bcrypt (`bcryptjs`)
- Zod (validation)
- Deployed on Vercel

## ⚙️ Setup Instructions

```bash
# 1. Clone the repository
git clone https://github.com/yourusername/eventhive-api.git
cd eventhive-api

# 2. Install dependencies
npm install

# 3. Create your .env file from the example
cp .env.example .env
# (Windows cmd: copy .env.example .env)

# 4. Fill in the values in .env

# 5. Run in development
npm run dev

# 6. Build and run production
npm run build
npm start
```

## 🔐 Environment Variables

Copy `.env.example` to `.env` and fill in your own values:

```env
PORT=5000
DATABASE_URL=postgresql://user:password@host:5432/dbname
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d
```

## 🔑 Authentication

Protected routes need a JWT in the `Authorization` header. Both formats are accepted:

```
Authorization: Bearer <token>
Authorization: <token>
```

## 📦 Response Format

**Success**

```json
{
  "success": true,
  "message": "Operation description",
  "data": {}
}
```

**Validation error**

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [{ "field": "tickets_booked", "message": "Must be at least 1" }]
}
```

**Business-rule error** (`errors` array is not included)

```json
{
  "success": false,
  "message": "Insufficient available seats for this event"
}
```

## 📚 API Endpoints

Base URL: `/api/v1`

### Auth

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/signup` | Public | Register a new user |
| POST | `/auth/login` | Public | Login and get a JWT |

**POST `/auth/signup`**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secret123",
  "role": "attendee"
}
```

`role` is optional: `attendee` (default) or `organizer`.

Response `201`:

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "attendee",
    "created_at": "2026-12-03T10:00:00.000Z",
    "updated_at": "2026-12-03T10:00:00.000Z"
  }
}
```

**POST `/auth/login`**

```json
{
  "email": "john@example.com",
  "password": "secret123"
}
```

Response `200`:

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOi...",
    "user": { "id": 1, "name": "John Doe", "email": "john@example.com", "role": "attendee" }
  }
}
```

### Events

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/events` | Organizer | Create an event |
| GET | `/events` | Public | Get all events |
| GET | `/events/:id` | Public | Get a single event |
| PATCH | `/events/:id` | Organizer | Update an event |
| DELETE | `/events/:id` | Organizer | Delete an event |

**POST `/events`** (Organizer)

```json
{
  "title": "Tech Conference 2026",
  "description": "Annual tech meetup",
  "category": "Technology",
  "date": "2026-12-20T10:00:00.000Z",
  "location": "Tokyo",
  "total_seats": 100,
  "price": 25.5
}
```

**PATCH `/events/:id`** (Organizer): send at least one field, for example:

```json
{
  "title": "Updated Title",
  "price": 30
}
```

### Bookings

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/bookings` | Organizer, Attendee | Book tickets for an event |
| GET | `/bookings` | Organizer, Attendee | Get bookings |
| PATCH | `/bookings/:id/cancel` | Organizer, Attendee | Cancel a booking |

**POST `/bookings`**

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

## ❗ HTTP Status Codes

| Code | Meaning |
|---|---|
| 200 | OK |
| 201 | Created |
| 400 | Validation error or business-rule failure |
| 401 | Missing, invalid or expired token |
| 403 | Authenticated but not allowed |
| 404 | Resource not found |
| 409 | Conflict (for example, email already exists) |
| 500 | Internal server error |

## 👤 Author

Your Name: https://github.com/yourusername