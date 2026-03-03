/**
 * Validates user registration fields.
 * First name and last name must contain letters only — no numbers or special characters.
 * @param {object} form_data - { first_name, last_name, email, password, confirm_password,  }
 * @returns {string[]} Array of validation error messages; empty if all fields are valid.
 */
/* use proper documentation */
const validateRegistration = (form_data) => {
    const validation_errors = [];
    /* no need to destruction */
    const { first_name, last_name, email, password, confirm_password } = form_data;

    // Support both confirm_password and  field names for flexibility
    const password_confirmation = confirm_password;

    // Only allow letters and spaces in name fields
    const name_format_regex = /^[A-Za-z ]+$/;
    /* you can destruction this and reuse it as one no need to const */
    const normalized_first_name = (first_name || '').trim();
    const normalized_last_name  = (last_name  || '').trim();
    const normalized_email      = (email      || '').trim();

    // Validate first name
    if(normalized_first_name.length < 1) {
        validation_errors.push('First name is required');

    }else if(!name_format_regex.test(normalized_first_name)) {
        validation_errors.push('First name must contain only letters');
    }

    // Validate last name
    /* u can already use this as one if else */
    if(normalized_last_name.length < 1) {
        validation_errors.push('Last name is required');

    }else if(!name_format_regex.test(normalized_last_name)) {
        validation_errors.push('Last name must contain only letters');
    }

    // Validate email format
    if(normalized_email.length < 1) {
        validation_errors.push('Email is required');

    }else if(!/\S+@\S+\.\S+/.test(normalized_email)) {
        validation_errors.push('Email is invalid');
    }

    // Validate password length
    if(!password || password.length < 6) {
        validation_errors.push('Password must be at least 6 characters');
    }

    // Confirm both password fields match
    if(password !== password_confirmation) {
        validation_errors.push('Passwords do not match');
    }

    return validation_errors;
};

/**
 * Validates user login fields.
 * @param {object} form_data - { email, password }
 * @returns {string[]} Array of validation error messages; empty if all fields are valid.
 */
const validateLogin = (form_data) => {
    const validation_errors = [];
    const { email, password } = form_data;

    // Ensure email is present
    if(!email || email.trim().length < 1) {
        validation_errors.push('Email is required');
    }

    // Ensure password meets minimum length
    if(!password || password.length < 6) {
        validation_errors.push('Password must be at least 6 characters');
    }

    return validation_errors;
};

/**
 * Validates trip creation and edit form fields.
 * Ensures destination and plan meet the minimum length requirement,
 * dates are provided, the start date is in the future,
 * and the end date falls after the start date.
 * @param {object} form_data - { destination, start_date, end_date, plan }
 * @returns {string[]} Array of validation error messages; empty if all fields are valid.
 */
/* use proper documentation */
const validateTrip = (form_data) => {
    const validation_errors = [];
    /* no need to destruction */
    const { destination, start_date, end_date, plan } = form_data;

    // Destination must have at least 3 characters
    if(!destination || destination.trim().length < 3) {
        validation_errors.push('A trip destination must consist of at least 3 characters');
    }

    // Plan must have at least 3 characters
    if(!plan || plan.trim().length < 3) {
        validation_errors.push('A trip plan must consist of at least 3 characters');
    }

    // Both date fields are required
    if(!start_date) {
        validation_errors.push('Start date is required');
    }

    if(!end_date) {
        validation_errors.push('End date is required');
    }

    // Only run date range checks if both dates are present
    if(start_date && end_date) {
        const today             = new Date();
        const start_date_parsed = new Date(start_date);
        const end_date_parsed   = new Date(end_date);

        // Normalize today to midnight for fair comparison
        today.setHours(0, 0, 0, 0);

        // Start date must be today or in the future
        if(start_date_parsed < today) {
            validation_errors.push('Start date must be in the future');
        }

        // End date must be strictly after start date
        if(end_date_parsed <= start_date_parsed) {
            validation_errors.push('End date must be after start date');
        }
    }

    return validation_errors;
};

module.exports = { validateRegistration, validateLogin, validateTrip };