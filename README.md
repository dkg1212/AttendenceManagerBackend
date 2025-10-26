# Smart Attendance Backend

A smart Node.js (Express) + MongoDB backend for QR-based attendance.

## Quick Start

1) Install dependencies

```bash
npm install
```

2) Create a `.env` file with:

```
MONGO_URI=your-mongodb-atlas-uri
JWT_SECRET=your-strong-secret
ALLOWED_EMAIL_DOMAIN=youruniversity.edu
PORT=4000
```

3) Run the server

```bash
# development (auto-restart)
npm run dev

# production
npm start
```

Server: http://localhost:5000

## Auth Endpoints

Base path: `/api/auth`

- POST `/signup`
	- Body: `{ name, email, password, deviceId }`

- POST `/login`
	- Body: `{ email, password, deviceId }`

- GET `/me`
	

Notes:
- First successful login binds `deviceId` to the account; later logins must use the same deviceId.
- Email must end with `@ALLOWED_EMAIL_DOMAIN`.



