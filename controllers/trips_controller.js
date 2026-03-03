const TripModel = require('../models/trip_model');
const { validateTrip } = require('../helpers/validations');


class TripsController {

    /**
     * DOCU: Render the dashboard with the user's created, joined, and available trips <br>
     * Triggered: GET /dashboard <br>
     * Last Updated Date: March 02, 2026
     * @async
     * @function
     * @memberOf TripsController
     * @param {object} req - Express request object
     * @param {object} res - Express response object
     * @returns {void}
     * @author Sam
     */
    static showDashboard = async (req, res) => {
        try{
            /* no need to use as const */
            const user_id = req.session.user_id;

            /* Fetch all trip categories for the dashboard in one call */
            const { created_trips, joined_trips, available_trips } = await TripModel.getDashboardTrips(user_id);

            res.render('trips/dashboard', {
                title:        'Dashboard',
                my_trips:     created_trips,
                joined_trips,
                other_trips:  available_trips,
            });
            /* use proper code blocks */
        }catch(error){
            req.flash('error', 'Unable to load dashboard. Please try again.');
            res.redirect('/');
        }
    };

    /**
     * DOCU: Render the form for creating a new trip <br>
     * Triggered: GET /trips/new <br>
     * Last Updated Date: March 02, 2026
     * @function
     * @memberOf TripsController
     * @param {object} req - Express request object
     * @param {object} res - Express response object
     * @returns {void}
     * @author Sam
     */
    static showNewTripForm = (req, res) => {
        res.render('trips/new', { title: 'Create a Trip' });
    };

    /**
     * DOCU: Validate input, create a new trip, and redirect to the dashboard <br>
     * Triggered: POST /trips <br>
     * Last Updated Date: March 02, 2026
     * @async
     * @function
     * @memberOf TripsController
     * @param {object} req - Express request object
     * @param {object} res - Express response object
     * @returns {void}
     * @author Sam
     */
    static createTrip = async (req, res) => {
        /* Validate input before touching the database */
        const validation_errors = validateTrip(req.body);

        if(validation_errors.length){
            /* Flash each validation error individually for display */
            for(let index in validation_errors){
                req.flash('error', validation_errors[index]);
            }

            return res.redirect('/trips/new');
        }

        try{
            /* Build the trip payload from the request body and session, then persist */
            await TripModel.createTrip({
                destination: req.body.destination,
                start_date:  req.body.start_date,
                end_date:    req.body.end_date,
                plan:        req.body.plan,
                user_id:     req.session.user_id,
            });

            req.flash('success', 'Trip created successfully!');
            res.redirect('/dashboard');
            /* use proper code blocks */
        }catch(error){
            req.flash('error', 'Unable to create trip. Please try again.');
            res.redirect('/trips/new');
        }
    };

    /**
     * DOCU: Load a single trip with its member list and render the detail view <br>
     * Triggered: GET /trips/:id <br>
     * Last Updated Date: March 02, 2026
     * @async
     * @function
     * @memberOf TripsController
     * @param {object} req - Express request object
     * @param {object} res - Express response object
     * @returns {void}
     * @author Sam
     */
    static showTrip = async (req, res) => {
        try{
            const trip_id = req.params.id;

            /* Fetch the trip details — includes creator name via INNER JOIN */
            const trip_details = await TripModel.findTripById(trip_id);

            if(!trip_details){
                req.flash('error', 'Trip not found.');
                return res.redirect('/dashboard');
            }

            /* Fetch the list of members who joined this trip */
            const trip_members = await TripModel.getTripMembers(trip_id);

            res.render('trips/show', {
                title:   trip_details.destination,
                trip:    trip_details,
                members: trip_members,
            });
            /* use proper code blocks */
        }catch(error){
            req.flash('error', 'Unable to load trip details. Please try again.');
            res.redirect('/dashboard');
        }
    };

    /**
     * DOCU: Render the edit form pre-populated with the trip's current data <br>
     * Triggered: GET /trips/edit/:id <br>
     * Last Updated Date: March 02, 2026
     * @async
     * @function
     * @memberOf TripsController
     * @param {object} req - Express request object
     * @param {object} res - Express response object
     * @returns {void}
     * @author Sam
     */
    static showEditTripForm = async (req, res) => {
        try{
            const trip_details = await TripModel.findTripById(req.params.id);

            if(!trip_details){
                req.flash('error', 'Trip not found.');
                return res.redirect('/dashboard');
            }

            /* Enforce ownership: session user_id must match the trip creator */
            /* this already check in the route so here is handling only if the user is the creator or not */
            if(trip_details.user_id !== req.session.user_id){
                req.flash('error', 'You are not authorized to edit this trip.');
                return res.redirect('/dashboard');
            }

            res.render('trips/edit', { title: 'Edit Trip', trip: trip_details });
            /* use proper code blocks */
        }catch(error){
            req.flash('error', 'Unable to load edit page. Please try again.');
            res.redirect('/dashboard');
        }
    };

    /**
     * DOCU: Validate input and update the trip record <br>
     * Triggered: PUT /trips/:id <br>
     * Last Updated Date: March 02, 2026
     * @async
     * @function
     * @memberOf TripsController
     * @param {object} req - Express request object
     * @param {object} res - Express response object
     * @returns {void}
     * @author Sam
     */
    static updateTrip = async (req, res) => {
        const trip_id = req.params.id;

        /* Validate input before touching the database */
        const validation_errors = validateTrip(req.body);

        if(validation_errors.length){
            for(let index in validation_errors){
                req.flash('error', validation_errors[index]);
            }

            return res.redirect(`/trips/edit/${trip_id}`);
        }

        try{
            const trip_details = await TripModel.findTripById(trip_id);

            /* Guard: session user_id must match the trip creator */
            /* this already check in the route so here is handling only if the user is the creator or not */
            if(!trip_details || trip_details.user_id !== req.session.user_id){
                req.flash('error', 'You are not authorized to edit this trip.');
                return res.redirect('/dashboard');
            }

            /* Apply the updates from the form submission */
            await TripModel.updateTrip({
                destination: req.body.destination,
                start_date:  req.body.start_date,
                end_date:    req.body.end_date,
                plan:        req.body.plan,
                trip_id,
            });

            req.flash('success', 'Trip updated successfully!');
            res.redirect('/dashboard');
            /* use proper code block */
        }catch(error){
            req.flash('error', 'Unable to update trip. Please try again.');
            res.redirect(`/trips/edit/${trip_id}`);
        }
    };

    /**
     * DOCU: Soft delete a trip by archiving it — only the trip creator may perform this action <br>
     * Triggered: DELETE /trips/:id <br>
     * Last Updated Date: March 02, 2026
     * @async
     * @function
     * @memberOf TripsController
     * @param {object} req - Express request object
     * @param {object} res - Express response object
     * @returns {void}
     * @author Sam
     */
    static deleteTrip = async (req, res) => {
        try{
            const trip_details = await TripModel.findTripById(req.params.id);

            /* Guard: session user_id must match the trip creator */
            /* this already check in the route so here is handling only if the user is the creator or not */
            if(!trip_details || trip_details.user_id !== req.session.user_id){
                req.flash('error', 'You are not authorized to delete this trip.');
                return res.redirect('/dashboard');
            }

            /* Soft delete — set is_archive = 1 instead of removing the record */
            await TripModel.archiveTrip(req.params.id);
            req.flash('success', 'Trip removed successfully.');
            res.redirect('/dashboard');
            /* use proper code blocks */
        }catch(error){
            req.flash('error', 'Unable to delete trip. Please try again.');
            res.redirect('/dashboard');
        }
    };

    /**
     * DOCU: Add the logged-in user as a member of the specified trip <br>
     * Triggered: POST /trips/:id/join <br>
     * Last Updated Date: March 02, 2026
     * @async
     * @function
     * @memberOf TripsController
     * @param {object} req - Express request object
     * @param {object} res - Express response object
     * @returns {void}
     * @author Sam
     */
    /* use proper function naming */
    static joinUserToTrip = async (req, res) => {
        try{
            const trip_details = await TripModel.findTripById(req.params.id);

            /* Guard: session user_id must not match the trip creator */
            /* this already check in the route so here is handling only if the user is the creator or not */
            if(!trip_details || trip_details.user_id === req.session.user_id){
                req.flash('error', 'You cannot join your own trip.');
                return res.redirect('/dashboard');
            }

            /* Register the user as a trip member */
            await TripModel.addTripMember(req.session.user_id, req.params.id);
            req.flash('success', `You've joined the trip to ${trip_details.destination}!`);
            res.redirect('/dashboard');
            /* use proper code blocks */
        }catch(error){
            req.flash('error', 'Unable to join trip. Please try again.');
            res.redirect('/dashboard');
        }
    };

    /**
     * DOCU: Remove the logged-in user from a trip they previously joined <br>
     * Triggered: DELETE /trips/:id/cancel <br>
     * Last Updated Date: March 02, 2026
     * @async
     * @function
     * @memberOf TripsController
     * @param {object} req - Express request object
     * @param {object} res - Express response object
     * @returns {void}
     * @author Sam
     */
    static removeUserFromTrip = async (req, res) => {
        try{
            /* Soft delete the user's membership record for this trip */
            await TripModel.archiveTripMember(req.session.user_id, req.params.id);
            req.flash('success', 'You have cancelled your participation in this trip.');
            res.redirect('/dashboard');
            /* use proper code blocks */
        }catch(error){
            req.flash('error', 'Unable to cancel trip participation. Please try again.');
            res.redirect('/dashboard');
        }
    };

}

module.exports = TripsController;