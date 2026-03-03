/**
 * app.js
 * Main entry point for the Trip Buddy application.
 * Configures middleware, view engine, session, flash messages,
 * method override for PUT/DELETE, and starts the HTTP server.
 */
/* remove the comment */
require('dotenv').config();
const express = require('express');
const session = require('express-session');
const flash = require('connect-flash');
const method_override = require('method-override');
const path = require('path');
const expressLayouts = require('express-ejs-layouts');
const config = require('./config');
const routes = require('./routes');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layouts/main');

app.use('/assets', express.static(path.join(__dirname, 'assets')));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(method_override('_method'));

app.use(session(config.session));

app.use(flash());

app.use((req, res, next) => {
    res.locals.success_messages = req.flash('success');
    res.locals.error_messages = req.flash('error');
    res.locals.session = req.session;
    next();
});

app.use('/', routes);

app.listen(config.port, () => {
    console.log(`Trip Buddy running on http://localhost:${config.port}`);
});