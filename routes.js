/**
 * routes.js
 * Defines all application routes and maps them to the appropriate controller methods.
 * Auth middleware is applied to protect routes that require a logged-in user.
 */

const router          = require('express').Router();
const UsersController = require('./controllers/users_controller');
const TripsController = require('./controllers/trips_controller');
const { requireLogin } = require('./helpers/auth');

// ─── User / Auth Routes ───────────────────────────────────────────────────────

// Root page — shows registration and login forms
router.get('/', UsersController.showRootPage);

// Register a new account
router.post('/register', UsersController.registerUser);

// Log in to an existing account
router.post('/login', UsersController.loginUser);

// Log out and destroy session
router.get('/logout', UsersController.logoutUser);


// ─── Trip Routes (all protected) ─────────────────────────────────────────────

// Dashboard — shows created, joined, and available trips
router.get('/dashboard', requireLogin, TripsController.showDashboard);

// New trip form
router.get('/trips/new', requireLogin, TripsController.showNewTripForm);

// Create a new trip
router.post('/trips', requireLogin, TripsController.createTrip);

// View a single trip
router.get('/trips/:id', requireLogin, TripsController.showTrip);

// Edit trip form
router.get('/trips/edit/:id', requireLogin, TripsController.showEditTripForm);

// Update an existing trip
router.put('/trips/:id', requireLogin, TripsController.updateTrip);

// Delete a trip
router.delete('/trips/:id', requireLogin, TripsController.deleteTrip);

// Join a trip
router.post('/trips/:id/join', requireLogin, TripsController.joinUserToTrip);

// Cancel participation in a trip
router.delete('/trips/:id/cancel', requireLogin, TripsController.removeUserFromTrip);

module.exports = router;