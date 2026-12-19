# Simple Polling API

A RESTful API built with Node.js, Express.js, and MongoDB for creating polls, retrieving poll details, submitting votes, and viewing voting results.

## Features

- **Create Polls:** Create polls with a question and at least two unique options.
- **Retrieve Polls:** Fetch all available polls.
- **Poll Details:** Retrieve individual poll details and voting results.
- **Voting System:** Submit votes for selected poll options.
- **Duplicate Vote Prevention:** Prevents the same IP-based voter key from voting more than once on a poll.
- **Pagination:** Retrieve polls using configurable page numbers and limits.
- **Input Validation:** Validate poll and voting data.
- **Rate Limiting:** Protect API endpoints against excessive requests.
- **Security:** Uses Helmet, CORS, and IP hashing.
- **API Documentation:** Swagger/OpenAPI documentation.


## Live Deployment

- **Live API:** https://simple-polling-api.onrender.com
- **Swagger API Documentation:** https://simple-polling-api.onrender.com/api-docs
- **Health Check:** https://simple-polling-api.onrender.com/health

## Deployment

The application is deployed on Render and connected to MongoDB Atlas.

## API Testing

The API endpoints were tested using Swagger UI, covering:

- Creating and retrieving polls.
- Fetching individual poll details.
- Casting votes.
- Preventing duplicate votes.
- Validating invalid poll IDs and option indexes.
- Validating empty questions and duplicate options.
- Health-check endpoint.


## Tech Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Backend framework |
| MongoDB | Database |
| Mongoose | MongoDB object modeling |
| JavaScript | Programming language |
| Swagger / OpenAPI | API documentation |
| Nodemon | Development server |
| Express Validator | Request validation |
| Helmet | Security headers |
| Express Rate Limit | Rate limiting |

## Project Structure

```text
simple-polling-api/
│
├── src/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── pollController.js
│   │   └── voteController.js
│   ├── middleware/
│   │   ├── errorMiddleware.js
│   ├── models/
│   │   ├── Poll.js
│   │   └── Vote.js
│   ├── routes/
│   │   └── pollRoutes.js
│   ├── utils/
│   │   └── hashIP.js
│   ├── app.js
│   └── server.js
│
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── swagger.yaml
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/NsabooWS2026/simple-polling-api.git
```

### 2. Navigate to the project directory

```bash
cd simple-polling-api
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the root directory using `.env.example` as a reference.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
IP_HASH_SECRET=your_random_secret
CLIENT_URL=http://localhost:5173
```

Replace the placeholder values with your actual configuration.

### 5. Start the development server

```bash
npm run dev
```

To start the server without Nodemon:

```bash
npm start
```

The API will run at:

```text
http://localhost:5000
```

## API Endpoints

Base URL:

```text
http://localhost:5000
```

### 1. Create a Poll

**POST** `/api/polls`

Creates a new poll with a question and options.

Request body:

```json
{
  "question": "Which programming language do you prefer?",
  "options": [
    "JavaScript",
    "Python",
    "Java"
  ]
}
```

Success response: `201 Created`

### 2. Get All Polls

**GET** `/api/polls`

Retrieves all polls with pagination and voting information.

Query parameters:

| Parameter | Description | Default |
|---|---|---|
| page | Page number | 1 |
| limit | Number of polls per page (maximum 100) | 10 |

Example:

```text
GET /api/polls?page=1&limit=5
```

Success response: `200 OK`

### 3. Get Poll Details

**GET** `/api/polls/:id`

Retrieves an individual poll and its voting results.

Example:

```text
GET /api/polls/65a123456789abcdef123456
```

Success response: `200 OK`

### 4. Vote on a Poll

**POST** `/api/polls/:id/vote`

Submits a vote for a selected poll option.

Request body:

```json
{
  "optionIndex": 0
}
```

The `optionIndex` represents the zero-based index of the selected option.

Success response: `201 Created`

If the voter has already voted on the poll, the API returns:

`409 Conflict`

## API Documentation

The project includes an OpenAPI 3.0.3 specification in `swagger.yaml`.

It documents the available endpoints, request parameters, request bodies, and response status codes.

## Environment Variables

| Variable | Description |
|---|---|
| PORT | Port on which the server runs |
| MONGO_URI | MongoDB connection string |
| IP_HASH_SECRET | Secret used for IP hashing |
| CLIENT_URL | Allowed frontend origin |

## Error Handling

The API handles common errors, including:

- Invalid request data
- Invalid MongoDB IDs
- Polls not found
- Invalid voting options
- Duplicate voting attempts
- Rate limit violations

## Future Improvements

- User authentication and authorization.
- Admin controls for poll management.
- Real-time voting results.
- Enhanced analytics and reporting.

---

---

**Developed as a backend project to demonstrate REST API development, MongoDB integration, input validation, security, pagination, and voting logic.**

**Built with Node.js, Express.js, and MongoDB.**
