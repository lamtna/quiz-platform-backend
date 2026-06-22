# Quiz Platform Backend

Production-ready backend for a commercial multiplayer quiz game platform (Jeopardy-style).

## Tech Stack
- Node.js + Express
- MongoDB Atlas + Mongoose
- JWT (access + refresh tokens)
- Cloudinary (media uploads)
- Joi validation, Helmet, CORS, Rate-limiting, Winston logging

---

## Quick Start

### 1. Clone & install
```bash
git clone <your-repo-url>
cd quiz-platform-backend
npm install
```

### 2. Create .env
```bash
cp .env.example .env
```
Open `.env` and fill in:
- `MONGODB_URI` — your MongoDB Atlas connection string
- `JWT_ACCESS_SECRET` — any long random string (32+ chars)
- `JWT_REFRESH_SECRET` — a different long random string
- `CLOUDINARY_*` — from your Cloudinary dashboard (optional)
- `SUPERADMIN_EMAIL` / `SUPERADMIN_PASSWORD` — initial superadmin credentials

### 3. Seed the database
```bash
npm run seed
```
This creates:
- 3 roles (SuperAdmin, Editor, Viewer)
- 1 SuperAdmin account
- 8 sample categories
- 24 sample questions (4 per category × 6 categories)
- 4 packages (1 / 2 / 5 / 10 games)
- Site settings singleton

### 4. Run development server
```bash
npm run dev
```
Server starts on `http://localhost:5000`

### 5. Health check
```
GET http://localhost:5000/health
→ { "status": "OK", "timestamp": "...", "uptime": ... }
```

---

## MongoDB Atlas Setup

1. Go to https://cloud.mongodb.com
2. Create a free cluster (M0)
3. **Database Access** → Add database user (username + password)
4. **Network Access** → Add IP Address → `0.0.0.0/0` (allow all, for Render)
5. **Connect** → Connect your application → Copy the connection string
6. Replace `<username>`, `<password>`, `<cluster-url>` in your `.env`

Example:
```
MONGODB_URI=mongodb+srv://myuser:mypassword@cluster0.abc123.mongodb.net/quiz-platform?retryWrites=true&w=majority
```

---

## Render Deployment

1. Push your project to GitHub (make sure `.env` is in `.gitignore` ✅)
2. Go to https://dashboard.render.com → **New Web Service**
3. Connect your GitHub repo
4. Settings:
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Environment**: Node
5. **Environment Variables** — add all variables from `.env.example`:
   - `NODE_ENV` = `production`
   - `MONGODB_URI` = your Atlas URI
   - `JWT_ACCESS_SECRET` = generate a strong random string
   - `JWT_REFRESH_SECRET` = generate a different strong random string
   - All Cloudinary vars if you use media uploads
6. Deploy → Render will run `npm install` then `npm start`

Alternatively, the included `render.yaml` can be used with Render's **Infrastructure as Code** feature.

After first deploy, run the seed script manually from Render's Shell tab:
```bash
npm run seed
```

---

## API Base URL
```
https://your-app.onrender.com/api/v1
```

## Auth Flow

### Admin Login
```
POST /api/v1/auth/login
Body: { "email": "admin@example.com", "password": "ChangeMe123!" }
Response: { admin, accessToken, refreshToken }
```

### Customer Register
```
POST /api/v1/customers/auth/register
Body: { "name": "...", "email": "...", "password": "..." }
```

### Use Token
```
Authorization: Bearer <accessToken>
```

### Refresh Token
```
POST /api/v1/auth/refresh          (admin)
POST /api/v1/customers/auth/refresh (customer)
Body: { "refreshToken": "..." }
```

---

## API Endpoints

### Public
| Method | Path | Description |
|--------|------|-------------|
| GET | /health | Health check |
| GET | /api/v1/categories | List active categories |
| GET | /api/v1/packages | List active packages |
| GET | /api/v1/settings | Site settings / landing page data |

### Admin Auth
| Method | Path | Description |
|--------|------|-------------|
| POST | /api/v1/auth/login | Admin login |
| POST | /api/v1/auth/refresh | Refresh access token |
| POST | /api/v1/auth/logout | Logout (invalidates refresh token) |
| GET | /api/v1/auth/me | Get own profile |

### Customer Auth
| Method | Path | Description |
|--------|------|-------------|
| POST | /api/v1/customers/auth/register | Register |
| POST | /api/v1/customers/auth/login | Login |
| POST | /api/v1/customers/auth/refresh | Refresh token |
| POST | /api/v1/customers/auth/logout | Logout |
| GET | /api/v1/customers/auth/me | Profile |

### Categories (Admin)
| Method | Path | Permission |
|--------|------|------------|
| POST | /api/v1/categories | manage_categories |
| PUT | /api/v1/categories/reorder | manage_categories |
| PUT | /api/v1/categories/:id | manage_categories |
| PATCH | /api/v1/categories/:id/archive | manage_categories |
| PATCH | /api/v1/categories/:id/restore | manage_categories |
| DELETE | /api/v1/categories/:id | manage_categories |

### Questions (Admin)
| Method | Path | Permission |
|--------|------|------------|
| GET | /api/v1/questions | view_questions |
| GET | /api/v1/questions/:id | view_questions |
| POST | /api/v1/questions | manage_questions |
| PUT | /api/v1/questions/:id | manage_questions |
| PATCH | /api/v1/questions/:id/archive | manage_questions |
| PATCH | /api/v1/questions/:id/restore | manage_questions |
| DELETE | /api/v1/questions/:id | manage_questions |

### Games
| Method | Path | Auth |
|--------|------|------|
| POST | /api/v1/games | Customer or Admin |
| GET | /api/v1/games | Customer (own) / Admin (all) |
| GET | /api/v1/games/:id | Any authenticated |
| PATCH | /api/v1/games/:id/score | Any authenticated |
| PATCH | /api/v1/games/:id/question | Any authenticated |
| PATCH | /api/v1/games/:id/complete | Any authenticated |
| PATCH | /api/v1/games/:id/autosave | Any authenticated |

### Checkout Flow
```
1. GET  /api/v1/packages                           → choose package
2. POST /api/v1/coupons/validate                   → { code, packageId } → discount preview
3. POST /api/v1/orders                             → create Pending order
4. POST /api/v1/payments/:orderId/initiate         → start payment
5. POST /api/v1/payments/:paymentId/confirm        → confirm (simulated; replace with gateway)
6. POST /api/v1/games                              → create game with { mode: "paid", orderId }
```

### Statistics (Admin — view_statistics)
```
GET /api/v1/statistics/dashboard
```

### Settings (Admin — manage_settings)
```
PUT /api/v1/settings
```

### Backups (Admin — manage_backups)
```
GET  /api/v1/backups
POST /api/v1/backups/export?type=full|questions|categories|games
```

### Activity Logs (Admin — view_statistics)
```
GET /api/v1/activity-logs?page=1&limit=20&action=login
```

### Media Upload (Admin — upload_media)
```
POST /api/v1/uploads/image   (form-data, field: file)
POST /api/v1/uploads/audio   (form-data, field: file)
POST /api/v1/uploads/video   (form-data, field: file)
Response: { url, publicId, resourceType, format, size }
```

---

## RBAC Roles & Permissions

| Permission | SuperAdmin | Editor | Viewer |
|---|:---:|:---:|:---:|
| manage_admins | ✅ | ❌ | ❌ |
| manage_roles | ✅ | ❌ | ❌ |
| manage_questions | ✅ | ✅ | ❌ |
| view_questions | ✅ | ✅ | ✅ |
| manage_categories | ✅ | ✅ | ❌ |
| view_categories | ✅ | ✅ | ✅ |
| upload_media | ✅ | ✅ | ❌ |
| manage_packages | ✅ | ❌ | ❌ |
| manage_coupons | ✅ | ❌ | ❌ |
| manage_orders | ✅ | ❌ | ❌ |
| manage_payments | ✅ | ❌ | ❌ |
| manage_games | ✅ | ❌ | ❌ |
| view_games | ✅ | ✅ | ✅ |
| view_statistics | ✅ | ✅ | ✅ |
| manage_backups | ✅ | ❌ | ❌ |
| manage_settings | ✅ | ❌ | ❌ |

---

## Environment Variables Reference

| Variable | Required | Description |
|---|---|---|
| NODE_ENV | No | `development` or `production` |
| PORT | No | Default: 5000 |
| MONGODB_URI | **Yes** | MongoDB Atlas connection string |
| JWT_ACCESS_SECRET | **Yes** | Long random string |
| JWT_REFRESH_SECRET | **Yes** | Different long random string |
| JWT_ACCESS_EXPIRY | No | Default: 15m |
| JWT_REFRESH_EXPIRY | No | Default: 7d |
| CLOUDINARY_CLOUD_NAME | No | Required for media uploads |
| CLOUDINARY_API_KEY | No | Required for media uploads |
| CLOUDINARY_API_SECRET | No | Required for media uploads |
| CORS_ORIGIN | No | `*` or comma-separated URLs |
| SUPERADMIN_EMAIL | No | Used by seed script |
| SUPERADMIN_PASSWORD | No | Used by seed script |

---

## Project Structure
```
src/
  config/       → DB, Cloudinary, env validation
  models/       → 14 Mongoose models
  controllers/  → HTTP layer (req/res only)
  services/     → Business logic
  routes/       → URL → controller mapping
  middleware/   → auth, RBAC, validation, errors, upload, logging
  validations/  → Joi schemas
  utils/        → ApiError, ApiResponse, asyncHandler, tokens, logger
  jobs/         → Cron: expire orders, snapshot statistics
  seed/         → Initial data seed script
```
