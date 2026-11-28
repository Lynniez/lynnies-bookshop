# Lynnies BookShop: Backend API

**Student name:** DJEBOURI Lynda

## Application description
REST API for **Lynnies BookShop**, an online bookstore. It stores books ("products") and users in MongoDB, registers and authenticates users, protects the product write operations with JWT (and OAuth 2.0 access tokens), and limits the number of requests per client with rate limiting. The React + Redux frontend consumes this API: React -> Express REST API -> MongoDB.

## Technologies used
Node.js, Express 5, MongoDB / MongoDB Atlas, Mongoose, JSON Web Tokens (jsonwebtoken), bcryptjs, express-rate-limit, cors, dotenv, nodemon. OAuth 2.0 with Google (OpenID Connect). Tested with Postman.

## Database models

**User**

| Field | Type | Notes |
|---|---|---|
| name | String | required |
| email | String | required, unique, lowercase |
| password | String | required, min 6 characters, **stored as a bcrypt hash**, never returned |
| isAdmin | Boolean | default `false` |
| createdAt / updatedAt | Date | automatic |

**Product** (a book)

| Field | Type | Notes |
|---|---|---|
| name | String | required |
| description | String | default `''` |
| price | Number | required, min 0 |
| category | String | default `general` |
| imageUrl | String | default `''` |
| stock | Number | default 0 |
| author | String | default `''` |
| createdAt / updatedAt | Date | automatic |

## API endpoints and access requirements

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register a user, returns `{ token, user }` |
| POST | `/api/auth/login` | Public (5 requests / 15 min / IP) | Log in, returns `{ token, user }` |
| GET | `/api/products` | Public | List all products |
| GET | `/api/products/:id` | Public | Get one product |
| POST | `/api/products` | JWT or OAuth2 token required | Create a product |
| PUT | `/api/products/:id` | JWT or OAuth2 token required | Update a product |
| DELETE | `/api/products/:id` | JWT or OAuth2 token required | Delete a product |

If `REQUIRE_ADMIN=true` is set in `.env`, the three write endpoints also require an administrator account (otherwise `403`).

Status codes: `200` OK, `201` created, `400` invalid input or invalid ID, `401` missing/invalid/expired token or wrong credentials, `403` not an admin (only when `REQUIRE_ADMIN=true`), `404` not found, `409` email already registered, `429` too many requests, `500` server error. Every error uses the same JSON format: `{ "message": "..." }`.

## JWT authentication mechanism
1. After a successful register or login, the server signs a token with `jwt.sign({ id }, JWT_SECRET, { expiresIn })` (default 1 hour). The secret is read from the environment, never hardcoded. Passwords are hashed with bcrypt (10 rounds) before being saved.
2. The client sends the token on protected requests: `Authorization: Bearer <JWT_TOKEN>`.
3. The `protect` middleware extracts the token, verifies it, loads the user into `req.user` and continues. If the token is missing, invalid or expired, it answers `401`.

## OAuth 2.0 authentication
The `protect` middleware also accepts a **Google OAuth 2.0 access token** (OpenID Connect, Authorization Code flow with PKCE). When the token is not one of our JWTs, the server asks Google's `tokeninfo` endpoint whether it is valid, checks that it was issued to this application (`GOOGLE_CLIENT_ID`) and that the email is verified, then finds or creates the matching user. Missing or invalid tokens get `401`.

Setup and test:
1. Google Cloud Console: create a project, configure the OAuth consent screen, then create an **OAuth client ID** (type *Web application*). Add the redirect URI of your testing tool, e.g. `https://oauth.pstmn.io/v1/callback` for Postman.
2. Put the Client ID in `.env` as `GOOGLE_CLIENT_ID`.
3. In Postman, open a protected request (e.g. `POST /api/products`), tab **Authorization**, type **OAuth 2.0**, and set: Grant type *Authorization Code (With PKCE)*, Auth URL `https://accounts.google.com/o/oauth2/v2/auth`, Access Token URL `https://oauth2.googleapis.com/token`, your Client ID and Client Secret, scope `openid email profile`, callback URL as registered.
4. Click **Get New Access Token**, sign in with Google, then **Use Token** and send the request. A valid token gives `201`; no token or an invalid token gives `401`.

## Rate limiting
`express-rate-limit` is configured in `app.js`: **100 requests per 15 minutes** for all `/api` routes and **5 requests per 15 minutes per IP** for `/api/auth/login`. When a limit is exceeded the API answers `429 Too Many Requests`. Counters are kept in memory, so restarting the server resets them.

## Installation and configuration
**Requirements:** Node.js 18+ and MongoDB (local MongoDB Community Server or a free MongoDB Atlas cluster).

1. Install dependencies: `npm install`
2. Create your environment file: `cp .env.example .env` (PowerShell: `Copy-Item .env.example .env`) and fill in the values:

   | Variable | Description |
   |---|---|
   | `PORT` | Server port (default 5000) |
   | `MONGO_URI` | MongoDB connection string: `mongodb://127.0.0.1:27017/lynnies_bookshop` for a local database, or the `mongodb+srv://...` string from Atlas (add your IP in Network Access) |
   | `JWT_SECRET` | Long random secret used to sign tokens |
   | `JWT_EXPIRES_IN` | Token lifetime (e.g. `1h`) |
   | `CLIENT_ORIGIN` | React development origin allowed by CORS (default `http://localhost:5173,http://localhost:3000`) |
   | `REQUIRE_ADMIN` | `true` to require the admin role for product write operations (default `false`) |
   | `GOOGLE_CLIENT_ID` | Google OAuth Client ID (only for OAuth 2.0) |
   | `API_RATE_MAX`, `LOGIN_RATE_MAX` | Optional overrides of the rate limits |
   | `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Optional admin account created by the seed script |

   The real `.env` file is excluded by `.gitignore` and must never be committed. Only `.env.example` (placeholders) is in the repository.
3. Insert sample data (18 books and an admin account). **This deletes existing products first:** `npm run seed`
4. Start the server: `npm run dev` (nodemon) or `npm start`. The API runs on `http://localhost:5000`.

## Testing with Postman
Import `Lynnies_BookShop.postman_collection.json`. It contains the tests required by the lab (register, duplicate email, valid and invalid login, product list and detail, create/update/delete with a valid token, no token, invalid token, invalid ID, missing fields, rate limiting, OAuth 2.0), with automatic checks. Run the requests in order.
