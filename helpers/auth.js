const requireLogin = (req, res, next) => {
    /* this is a middleware function */
    // Allow the request through if the user has an active session
    if (req.session.user_id) {
        return next();
    }

    // Block access and redirect to the login page
    req.flash('error', 'You must be logged in to access this page.');
    res.redirect('/');
};

module.exports = { requireLogin };