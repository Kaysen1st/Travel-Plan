# Trip Buddy ✈

A full-stack travel planning application built with Node.js, Express, EJS, and MySQL.

## Features

- **Authentication** — Registration & login with bcrypt password hashing; session-based auth
- **Dashboard** — View your created trips and joined trips; see all other available trips
- **Create Trips** — Full validation (min 3 chars, future dates, end after start)
- **Edit Trips** — Pre-populated form; only the creator can edit
- **Delete Trips** — Only the creator can remove a trip
- **Join / Cancel** — Users can join other people's trips; cancel moves them back
- **Trip Details** — See full details, creator info, and all members who joined
- **Flash Messages** — All errors and successes surfaced to the user

## Project Structure

```
trip-buddy/
├── app.js            ← Main server entry point
├── config.js         ← Database and session configuration
├── routes.js         ← All application routes
├── .env              ← Environment variables (DB credentials, session secret)
├── setup.sql         ← Database schema
├── models/
│   ├── user_model.js ← User database queries
│   └── trip_model.js ← Trip database queries
├── controllers/
│   ├── users_controller.js  ← Register, login, logout
│   └── trips_controller.js  ← CRUD + join/cancel
├── views/
│   ├── layouts/main.ejs     ← Shared HTML layout
│   ├── users/root.ejs       ← Login & registration page
│   └── trips/
│       ├── dashboard.ejs    ← Main dashboard
│       ├── new.ejs          ← Create trip form
│       ├── edit.ejs         ← Edit trip form
│       └── show.ejs         ← Trip detail view
├── assets/
│   ├── css/style.css        ← Main stylesheet
│   └── js/main.js           ← Client-side JS
└── helpers/
    ├── db.js                ← MySQL connection pool
    ├── validations.js       ← Input validation functions
    └── auth.js              ← require_login middleware
```

## Setup Instructions

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
Edit `.env` with your MySQL credentials:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=workbench
SESSION_SECRET=your_secret_key
PORT=5000
```

### 3. Create the database
```bash
mysql -u root -p < setup.sql
```

### 4. Start the server
```bash
npm start
# or for development with auto-reload:
npm run dev
```

### 5. Visit the app
Open [http://localhost:5000](http://localhost:5000)

## Validation Rules

- First name, last name, email, and password are required for registration
- Password must be 6+ characters; confirmation must match
- Trip destination and plan must each be 3+ characters
- Start date must be in the future
- End date must be after start date

## Coding Guidelines Followed

- **snake_case** for all file names, variable names, and object keys
- Controllers use separate validation via `helpers/validations.js`
- Models have no try/catch — errors bubble up to controllers
- Proper `try{ }catch(error){ }` formatting with new lines on curly braces
- No spaces after parentheses in conditionals: `if(!condition){`
- Full JSDoc-style documentation on all functions
- `config.js` centralizes all configuration
- `routes.js` contains all routing
- MVC separation: models handle data, controllers handle logic, views handle display