const bcrypt    = require('bcrypt');
const config    = require('../config');
const UserModel = require('../models/user_model');
const { validateRegistration, validateLogin } = require('../helpers/validations');

class UsersController {

    /**
     * DOCU: Generate a user-friendly error message based on the database error type <br>
     * Triggered: UsersController.registerUser(), UsersController.loginUser() <br>
     * Last Updated Date: March 02, 2026
     * @function
     * @memberOf UsersController
     * @param {Error} error - The caught error object
     * @returns {string} A safe, human-readable error message
     * @author Sam
     */
    /* this already catch in configs */
    static getAuthErrorMessage = (error) => {
        /* Surface database connectivity errors by checking if DB config is reachable */
        if(error && (error.code === 'ECONNREFUSED' || error.code === 'PROTOCOL_CONNECTION_LOST')){
            return `Database at ${config.db.host} is unavailable. Please start MySQL and try again.`;
        }

        return 'An unexpected error occurred. Please try again.';
    };

    /**
     * DOCU: Build the default render payload for the root view <br>
     * Triggered: UsersController.showRootPage(), UsersController.registerUser(), UsersController.loginUser() <br>
     * Last Updated Date: March 02, 2026
     * @function
     * @memberOf UsersController
     * @param {object} overrides - Key-value pairs to override in the default payload
     * @returns {object} Merged render data object
     * @author Sam
     */
    /* use proper function name */
    static getRootViewData = (overrides = {}) => {
        return {
            title:           'Trip Buddy',
            register_errors: [],
            login_errors:    [],
            register_data:   {},
            login_data:      {},
            ...overrides,
        };
    };

    /**
     * DOCU: Render the root page with registration and login forms <br>
     * Triggered: GET / <br>
     * Last Updated Date: March 02, 2026
     * @function
     * @memberOf UsersController
     * @param {object} req - Express request object
     * @param {object} res - Express response object
     * @returns {void}
     * @author Sam
     */
    /* use proper function name */
    static showRootPage = (req, res) => {
        /* Skip the auth page if the user is already logged in */
        if(req.session.user_id){
            return res.redirect('/dashboard');
        }

        res.render('users/root', UsersController.getRootViewData());
    };

    /**
     * DOCU: Validate registration input, hash the password, and create a new user account <br>
     * Triggered: POST /register <br>
     * Last Updated Date: March 02, 2026
     * @async
     * @function
     * @memberOf UsersController
     * @param {object} req - Express request object
     * @param {object} res - Express response object
     * @returns {void}
     * @author Sam
     */
    static registerUser = async (req, res) => {
        /* Run validation before hitting the database */
        const validation_errors = validateRegistration(req.body);

        if(validation_errors.length){
            return res.render('users/root', UsersController.getRootViewData({
                register_errors: validation_errors,
                register_data:   req.body,
            }));
        }

        try{
            /* Check if an account already exists with this email */
            const existing_user = await UserModel.findUser('email', req.body.email);

            if(existing_user){
                return res.render('users/root', UsersController.getRootViewData({
                    register_errors: ['An account with that email already exists.'],
                    register_data:   req.body,
                }));
            }

            /* Hash the password before storing it (cost factor: 10) */
            const password_hash = await bcrypt.hash(req.body.password, 10);

            /* Persist the new user record to the database */
            /* use proper variable naming */
            const insert_result = await UserModel.createUser({
                first_name:    req.body.first_name,
                last_name:     req.body.last_name,
                email:         req.body.email,
                password_hash,
            });

            /* Store the new user's session credentials */
            /* use snake case for variable names */
            req.session.user_id    = insert_result.insertId;
            req.session.first_name = req.body.first_name;

            /* Explicitly save session before redirecting to ensure it persists */
            req.session.save(() => {
                req.flash('success', 'Welcome to Trip Buddy!');
                res.redirect('/dashboard');
            });
            /* use proper code blocks */
        }catch(error){
            console.error('register_error:', error.code || error.message);

            return res.render('users/root', UsersController.getRootViewData({
                register_errors: [UsersController.getAuthErrorMessage(error)],
                register_data:   req.body,
            }));
        }
    };

    /**
     * DOCU: Validate login input and verify credentials against the stored password hash <br>
     * Triggered: POST /login <br>
     * Last Updated Date: March 02, 2026
     * @async
     * @function
     * @memberOf UsersController
     * @param {object} req - Express request object
     * @param {object} res - Express response object
     * @returns {void}
     * @author Sam
     */
    static loginUser = async (req, res) => {
        /* Validate that email and password fields are present and well-formed */
        const validation_errors = validateLogin(req.body);

        if(validation_errors.length){
            return res.render('users/root', UsersController.getRootViewData({
                login_errors: validation_errors,
                login_data:   req.body,
            }));
        }

        try{
            /* Look up the user by email address */
            const matched_user = await UserModel.findUser('email', req.body.email);

            if(!matched_user){
                /* Return a generic message to avoid leaking which field is wrong */
                return res.render('users/root', UsersController.getRootViewData({
                    login_errors: ['Invalid email or password.'],
                    login_data:   req.body,
                }));
            }

            /* Compare the submitted password against the stored hash */
            const password_matches = await bcrypt.compare(req.body.password, matched_user.password_hash);

            if(!password_matches){
                return res.render('users/root', UsersController.getRootViewData({
                    login_errors: ['Invalid email or password.'],
                    login_data:   req.body,
                }));
            }

            /* Persist the authenticated user's identity in the session */
            req.session.user_id    = matched_user.id;
            req.session.first_name = matched_user.first_name;

            /* Explicitly save session before redirecting to ensure it persists */
            req.session.save(() => {
                req.flash('success', `Welcome back, ${matched_user.first_name}!`);
                res.redirect('/dashboard');
            });
            /* use proper code blocks */
        }catch(error){
            console.error('login_error:', error.code || error.message);

            return res.render('users/root', UsersController.getRootViewData({
                login_errors: [UsersController.getAuthErrorMessage(error)],
                login_data:   req.body,
            }));
        }
    };

    /**
     * DOCU: Destroy the user's session and redirect to the root page <br>
     * Triggered: GET /logout <br>
     * Last Updated Date: March 02, 2026
     * @function
     * @memberOf UsersController
     * @param {object} req - Express request object
     * @param {object} res - Express response object
     * @returns {void}
     * @author Sam
     */
    static logoutUser = (req, res) => {
        /* Invalidate the session completely on logout */
        req.session.destroy(() => {
            res.redirect('/');
        });
    };

}

module.exports = UsersController;