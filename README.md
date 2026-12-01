# Secure Connect & Communication Platform (Lab 4C, Web Dev III)

A secure backend built with **Node.js, Express, JWT, bcrypt, dotenv and Socket.IO**.
It has signup/login, protected routes, role-based access control (RBAC), a secure Notes API,
real-time chat and EventEmitter events. No auth boilerplate or starter kits were used.

## Tech stack
| Library | Used for |
|---|---|
| Node.js | Server runtime (+ built-in `events`, `fs`, `crypto`, `http`) |
| Express | Routing and middleware |
| jsonwebtoken | Creating and verifying JWT tokens |
| bcrypt | Hashing and comparing passwords |
| dotenv | Loading secrets from `.env` |
| Socket.IO | Real-time chat |
| Database | File-based JSON store (`data/db.json`) using Node's `fs`, no setup needed |

## Folder structure
```
secure-connect/
├── src/
│   ├── server.js              # Entry point: HTTP server + Socket.IO
│   ├── app.js                 # Express app, middleware, routes
│   ├── config/
│   │   ├── env.js             # dotenv config
│   │   └── db.js              # File-based database (users, notes, messages)
│   ├── controllers/
│   │   ├── authController.js  # signup, login, profile, list users
│   │   └── notesController.js # Notes CRUD
│   ├── middleware/
│   │   ├── auth.js            # authenticate (JWT) + authorize (RBAC)
│   │   └── errorHandler.js    # 404 + error handler
│   ├── routes/                # authRoutes, notesRoutes, adminRoutes
│   ├── sockets/chat.js        # Socket.IO chat (JWT-protected)
│   ├── events/appEvents.js    # EventEmitter listeners
│   └── utils/token.js         # JWT sign / verify helpers
├── public/index.html          # Browser page to test the chat
├── .env.example
└── package.json
```

## How to run
```bash
npm install
cp .env.example .env      # on Windows: copy .env.example .env
npm start
```
The server runs at `http://localhost:5000`.

## API endpoints
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/signup` | Public | Register (password hashed with bcrypt) |
| POST | `/api/auth/login` | Public | Log in, returns a JWT |
| GET | `/api/auth/me` | Logged in | Current user's profile |
| GET | `/api/notes` | Logged in | Get my notes |
| POST | `/api/notes` | Logged in | Create a note |
| GET | `/api/notes/:id` | Owner / admin | Get one note |
| PUT | `/api/notes/:id` | Owner / admin | Update a note |
| DELETE | `/api/notes/:id` | Owner / admin | Delete a note |
| GET | `/api/admin/users` | Admin only | List all users |
| GET | `/api/admin/notes` | Admin only | List all notes |

Protected routes need this header: `Authorization: Bearer <token>`

## Postman output screenshots

### 1. Signup
![Signup](screenshots/01-signup.png)

### 2. Login (JWT token returned)
![Login](screenshots/02-login.png)

### 3. Login with wrong password (401)
![Login failed](screenshots/03-login-wrong-password.png)

### 4. Notes blocked without a token (401)
![No token](screenshots/04-notes-no-token.png)

### 5. Create note with a valid JWT
![Create note](screenshots/05-create-note.png)

### 6. Get my notes
![Get notes](screenshots/06-get-notes.png)

### 7. Update note
![Update note](screenshots/07-update-note.png)

### 8. Delete note
![Delete note](screenshots/08-delete-note.png)

### 9. RBAC: admin route blocked for a normal user (403)
![RBAC forbidden](screenshots/09-admin-forbidden.png)

### 10. RBAC: admin can list all users
![Admin users](screenshots/10-admin-users.png)

### 11. Real-time chat (two users in two browser tabs)
![Chat](screenshots/11-chat.png)

### 12. Server console: Socket.IO and EventEmitter logs
![Console](screenshots/12-console-logs.png)

## Testing with Postman (matches Fig 1-3)

A ready-made collection is included: import `Secure-Connect.postman_collection.json` into Postman and run the requests in order (01 → 14). The token and note id are saved automatically.

**1. Signup:** `POST /api/auth/signup`
```json
{ "username": "zion", "email": "zion@test.com", "password": "secret123" }
```
To create an admin, add `"adminKey": "admin123"` (the value of `ADMIN_KEY` in `.env`).

Response `201`:
```json
{ "success": true, "message": "User registered successfully.",
  "user": { "id": "...", "username": "zion", "email": "zion@test.com", "role": "user", "createdAt": "..." } }
```

**2. Login:** `POST /api/auth/login`
```json
{ "email": "zion@test.com", "password": "secret123" }
```
Response `200` returns `"token": "eyJhbGciOi..."`. Copy this token.

**3. Notes without a token:** `GET /api/notes`, response `401`:
```json
{ "success": false, "message": "Access denied. No token provided." }
```

**4. Notes with a token:** add the header `Authorization: Bearer <token>`
- `POST /api/notes` with `{ "title": "Exam", "content": "Revise DAA" }` returns `201`
- `GET /api/notes` returns `200` with your notes

**5. RBAC:** `GET /api/admin/users` with a normal user's token returns `403 Forbidden`.
With an admin's token it returns `200` and the user list.

**6. Real-time chat:** open `http://localhost:5000` in **two browser tabs**, log in as two different users and send messages.
The server console shows:
```
[SOCKET] zion connected (abc123)
[EVENT 10:42:01] Chat message in #general from zion: hello!
[SOCKET] zion disconnected
```

## Socket.IO events
| Event | Direction | Purpose |
|---|---|---|
| `chatHistory` | server → client | Last 20 messages of the room |
| `chatMessage` | both | Send / receive a message |
| `joinRoom` | client → server | Switch chat room |
| `typing` | both | Typing indicator |
| `notification` | server → client | User joined / left |

The socket connection is rejected unless a valid JWT is sent in `auth: { token }`.

## EventEmitter events (`src/events/appEvents.js`)
`user:registered`, `user:loggedIn`, `user:loginFailed`, `note:created`, `note:updated`, `note:deleted`, `chat:message`.
Controllers emit these and the listeners log them to the console.

## Security points
- Passwords are hashed with bcrypt (salt rounds from `.env`) and never returned in responses
- JWT holds only id, username and role, and expires after `JWT_EXPIRES_IN`
- Secrets live in `.env`, which is git-ignored
- Login gives the same error for a wrong email or a wrong password, so it doesn't reveal which accounts exist
- Users can only read or change their own notes; admins can access all of them
- Input validation on every route, plus a central error handler
- Chat messages are escaped in the browser to prevent XSS
