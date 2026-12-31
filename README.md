
# CaterPro Server

CaterPro Server is the backend API for the CaterPro catering service management platform.

It handles authentication, user roles, catering packages, bookings, payments, manager operations, administrator operations, and AI assistant requests.

## Live API

https://cater-pro-server-eight.vercel.app

## Repository

https://github.com/the-abidkhan/CaterPro-Server

## Technologies Used

- Node.js
- Express 5
- TypeScript
- MongoDB
- Better Auth
- Stripe
- Google Gemini AI
- JOSE
- CORS
- dotenv

## Main Features

### Authentication
- Better Auth integration.
- Email and password authentication.
- Google OAuth authentication.
- Session-based authentication.
- MongoDB authentication storage.

### Role-Based Access Control
- Customer role.
- Manager role.
- Admin role.
- Protected routes based on user roles.

### Package Management
- Create catering packages.
- Update package information.
- Delete packages.
- Manage package categories.
- Add menu items to packages.
- Associate packages with managers.

### Booking Management
- Create customer bookings.
- Retrieve booking information.
- Manager booking requests.
- Accept or reject booking requests.
- Update booking and event statuses.
- Customer booking management.

### Payment Management
- Stripe payment integration.
- Payment session handling.
- Payment verification.
- Transaction management.
- Backend-controlled payment calculations.

### AI Assistant
- Google Gemini integration.
- CaterPro-related assistant functionality.
- Catering package information support.

### Admin Operations
- User management.
- Package management.
- Booking management.
- Payment management.
- Dashboard information.
- Platform settings.

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/the-abidkhan/CaterPro-Server.git
```

### 2. Open the project

```bash
cd CaterPro-Server
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the project root.

Use the following variables:

```env
PORT=5000

MONGODB_URI=your_mongodb_connection_string
DB_NAME=caterpro

BETTER_AUTH_SECRET=replace_with_a_secret_at_least_32_characters
BETTER_AUTH_URL=http://localhost:5000

CLIENT_URL=http://localhost:3000

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret

GEMINI_API_KEY=your_gemini_api_key
```

Never commit real credentials or secret keys to GitHub.

### 5. Start the development server

```bash
npm run dev
```

The API will run at:

http://localhost:5000

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server with watch mode |
| `npm run build` | Compile TypeScript |
| `npm start` | Start the compiled server |
| `npm run seed:packages` | Seed catering packages |

## Project Architecture

The backend follows a structured Express and TypeScript architecture.

Main source directories include:

- `src/controllers` - Request handling and controller logic.
- `src/services` - Application business logic.
- `src/routes` - API route definitions.
- `src/middlewares` - Authentication and access control.
- `src/utils` - Shared utilities and seed scripts.

## API Modules

The backend provides API functionality for:

- Authentication
- Users
- Catering packages
- Bookings
- Manager operations
- Admin dashboard
- Payments
- AI assistant

Main API route groups include:

- `/api/packages`
- `/api/bookings`
- `/api/admin`
- `/api/manager`

## Database

CaterPro uses MongoDB for application data and Better Auth authentication storage.

Configure the MongoDB connection using `MONGODB_URI`.

## Payment Workflow

CaterPro follows a post-service payment workflow:

1. Customer submits a booking request.
2. Manager reviews and confirms the booking.
3. Manager completes the catering service.
4. Customer proceeds with the eligible payment.
5. Backend calculates and verifies the payment.

Payment calculations and verification are handled on the server.

## Deployment

The backend API is deployed on Vercel.

Live URL:

https://cater-pro-server-eight.vercel.app

## Developer

**Md Abid Khan**

Frontend & Full-Stack Web Developer
