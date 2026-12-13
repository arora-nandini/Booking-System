# Book My Event – Event Ticket Booking System

A full-stack event ticket booking platform that allows users to discover upcoming events, search and filter events, book tickets, manage bookings, and cancel reservations. Administrators can create, update, and delete events and manage available seats.

## Features

### User Features
- User registration and login with JWT authentication.
- Browse upcoming events.
- Search events by name, venue, and category.
- Filter events by date range and ticket price.
- Book multiple tickets.
- View personal booking history.
- Cancel eligible bookings.
- View booking status and total ticket price.

### Admin Features
- Create new events.
- Update existing events.
- Delete events.
- Add seats to existing events.
- Protected admin operations using role-based authorization.

### Business Rules
- Every event has a unique event code.
- Ticket quantity must be a positive whole number.
- Bookings cannot exceed available seats.
- Past events cannot be booked.
- Booking price is stored at the time of booking.
- Only the booking owner can cancel a booking.
- Cancellation is allowed only before the event starts.
- Cancelled tickets are returned to available seats.
- A booking cannot be cancelled twice.

## Technology Stack

**Frontend**
- React
- Vite
- Tailwind CSS
- React Router
- Axios
- Lucide React

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs

**Testing**
- Jest
- Supertest
- MongoDB Memory Server

## Project Structure

```text
Booking-System/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── services/
│   ├── .env.example
│   └── package.json
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── services/
│   ├── tests/
│   ├── .env.example
│   └── package.json
├── prompts/
├── screenshots/
└── README.md
```

## Installation and Setup

### Prerequisites
- Node.js and npm
- MongoDB Atlas account or accessible MongoDB database
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/arora-nandini/Booking-System.git
cd Booking-System
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
```

Configure your MongoDB database and ensure your current IP is allowed in the MongoDB Atlas Network Access settings.

Start the backend:

```bash
npm run dev
```

The backend runs at:

`http://localhost:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Log in a user |

### Events

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/events` | Get upcoming events |
| GET | `/api/events/search` | Search and filter events |
| POST | `/api/events` | Create an event (Admin) |
| PUT | `/api/events/:id` | Update an event (Admin) |
| DELETE | `/api/events/:id` | Delete an event (Admin) |

### Bookings

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/events/:id/book` | Book event tickets |
| POST | `/api/events/:id/add-seats` | Add seats (Admin) |
| GET | `/api/bookings/me` | Get current user's bookings |
| POST | `/api/bookings/:id/cancel` | Cancel a booking |

Protected endpoints require a valid JWT bearer token.

## Screenshots

Screenshots of the application are available in the `screenshots/` directory.

### Login
![Login](screenshots/login.png)

### Registration
![Registration](screenshots/register.png)

### Events Dashboard
![Events Dashboard](screenshots/events.png)



### My Bookings
![My Bookings](screenshots/my-bookings.png)

### Admin Dashboard
![Admin Dashboard](screenshots/admin-dashboard.png)

### Event Management
![Event Management](screenshots/admin-management.png)

## Running Tests

From the `server` directory:

```bash
npm test
```

To generate test coverage:

```bash
npm run test:coverage
```

### Current Test Results

- Test suites passed: 5
- Tests passed: 59
- Tests failed: 0

The frontend production build can be checked using:

```bash
cd client
npm run build
```

## My AI Usage

I used Gemini as an AI development assistant during this assessment.

I used it to:
- Discuss application architecture and implementation approaches and writing boiler plate.
- Assist with backend API testing and validation.
- Generate and review test cases.
- Assist with React frontend implementation boiler plate .
- prepare documentation.

I reviewed and tested the generated suggestions, made implementation decisions, and verified the application's functionality through automated tests and manual browser testing.

AI assistance helped accelerate development and debugging. It was used as a supporting tool rather than a replacement for understanding, reviewing, and validating the implementation.

## AI Chat History

Complete AI conversation histories used during this assessment are included in the `prompts/` directory, in accordance with the assessment requirements.

## Future Improvements

- Deployment of the application.
- Additional UI and accessibility improvements.
- Expanded automated test coverage.

## Author

**Nandini Arora**

GitHub: [arora-nandini](https://github.com/arora-nandini)
