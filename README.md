# CaterPro Server

CaterPro is the backend API for a catering service management platform. It provides authentication, package management, booking management, payments, analytics, and AI-powered catering assistance.

## Technologies

- Node.js
- Express.js 5
- TypeScript
- MongoDB
- Better Auth
- JWT (JWKS)
- Stripe
- Google Gemini API

## Main Features

- User authentication with email/password and Google OAuth.
- Role-based access control for Admin, Manager, and Customer.
- JWT token verification using JWKS.
- Catering package management.
- Booking creation and management.
- Manager event status management.
- Stripe payment processing and webhook verification.
- Admin dashboard and analytics using MongoDB aggregation.
- AI Catering Assistant powered by Gemini.
- Package search, filtering, sorting, and pagination.

## Installation

```bash
git clone [YOUR_SERVER_REPOSITORY_URL]
cd caterpro-server
npm install
```

## Environment Variables

Create a `.env` file in the project root.

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
DB_NAME=caterpro

BETTER_AUTH_SECRET=your_secret_at_least_32_characters
BETTER_AUTH_URL=http://localhost:5000
CLIENT_URL=http://localhost:3000

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret

GEMINI_API_KEY=your_gemini_api_key
```

Never commit your actual `.env` file or expose API secrets.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Compile TypeScript |
| `npm start` | Start production server |
| `npm run seed:packages` | Seed catering packages |

## API Health Check

```text
GET /health
```

Expected response:

```json
{
  "success": true,
  "message": "CaterPro API is healthy"
}
```

## Deployment

The backend is designed to be deployed on Render.

Configure the production environment variables in the Render dashboard. Set `BETTER_AUTH_URL` to the deployed backend URL and `CLIENT_URL` to the deployed frontend URL.

## Project

**Project Name:** CaterPro

**Purpose:** Catering Service Management Platform

**Frontend:** [YOUR_FRONTEND_LIVE_URL]

**Backend:** [YOUR_BACKEND_LIVE_URL]
