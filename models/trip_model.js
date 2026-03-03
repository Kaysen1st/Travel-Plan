const db = require('../helpers/db');

const IS_ACTIVE   = 0;
const IS_ARCHIVED = 1;
/* this must be in constant */
class TripModel {

    /**
     * DOCU: Retrieve all non-archived trips created by a specific user with member count <br>
     * Triggered: TripModel.getDashboardTrips() <br>
     * Last Updated Date: March 02, 2026
     * @async
     * @function
     * @memberOf TripModel
     * @param {number} user_id - The creator's user ID
     * @returns {Promise<object[]>} Array of trip rows with member counts
     * @author Sam
     */
    static getCreatedTripsByUser = async (user_id) => {
        let get_created_trips_query = `
            SELECT trips.*, COUNT(trip_members.user_id) AS member_count
            FROM trips
            LEFT JOIN trip_members ON trips.id = trip_members.trip_id AND trip_members.is_archive = ?
            WHERE trips.user_id = ? AND trips.is_archive = ?
            GROUP BY trips.id
            ORDER BY trips.created_at DESC
        `;
        let [get_created_trips_rows] = await db.execute(get_created_trips_query, [IS_ACTIVE, user_id, IS_ACTIVE]);

        return get_created_trips_rows;
    };

    /**
     * DOCU: Retrieve all non-archived trips that a user has joined but did not create <br>
     * Triggered: TripModel.getDashboardTrips() <br>
     * Last Updated Date: March 02, 2026
     * @async
     * @function
     * @memberOf TripModel
     * @param {number} user_id - The user's ID
     * @returns {Promise<object[]>} Array of joined trip rows with creator info
     * @author Sam
     */
    /* use proper function name */
    static getJoinedTripsByUser = async (user_id) => {
        /* use proper variable naming */
        let get_joined_trips_query = `
            SELECT trips.*, users.first_name AS creator_first_name, users.last_name AS creator_last_name
            FROM trips
            INNER JOIN trip_members ON trips.id = trip_members.trip_id
            INNER JOIN users ON trips.user_id = users.id
            WHERE trip_members.user_id = ?
            AND trips.user_id != ?
            AND trips.is_archive = ?
            AND trip_members.is_archive = ?
            ORDER BY trips.created_at DESC
        `;
        /* use proper variable naming */
        let [get_joined_trips_rows] = await db.execute(get_joined_trips_query, [user_id, user_id, IS_ACTIVE, IS_ACTIVE]);

        return get_joined_trips_rows;
    };

    /**
     * DOCU: Retrieve all non-archived trips not created by or already joined by a specific user <br>
     * Triggered: TripModel.getDashboardTrips() <br>
     * Last Updated Date: March 02, 2026
     * @async
     * @function
     * @memberOf TripModel
     * @param {number} user_id - The logged-in user's ID
     * @returns {Promise<object[]>} Array of available trip rows with creator info
     * @author Sam
     */
    /* you can optimize this query simple as possible */
    static getAvailableTripsByUser = async (user_id) => {
        let get_available_trips_query = `
            SELECT trips.*, users.first_name AS creator_first_name, users.last_name AS creator_last_name
            FROM trips
            INNER JOIN users ON trips.user_id = users.id
            WHERE trips.user_id != ?
            AND trips.is_archive = ?
            AND trips.id NOT IN (
                SELECT trip_id FROM trip_members WHERE user_id = ? AND is_archive = ?
            )
            ORDER BY trips.created_at DESC
        `;
        /* use proper variable naming */
        let [get_available_trips_rows] = await db.execute(get_available_trips_query, [user_id, IS_ACTIVE, user_id, IS_ACTIVE]);

        return get_available_trips_rows;
    };

    /**
     * DOCU: Retrieve all dashboard trip data for a user <br>
     * Triggered: TripsController.showDashboard() <br>
     * Last Updated Date: March 02, 2026
     * @async
     * @function
     * @memberOf TripModel
     * @param {number} user_id - The logged-in user's ID
     * @returns {Promise<object>} Object containing created_trips, joined_trips, available_trips arrays
     * @author Sam
     */
    static getDashboardTrips = async (user_id) => {
        /* no need to await all use api or route in checking the this  */
        const created_trips   = await TripModel.getCreatedTripsByUser(user_id);
        const joined_trips    = await TripModel.getJoinedTripsByUser(user_id);
        const available_trips = await TripModel.getAvailableTripsByUser(user_id);

        return { created_trips, joined_trips, available_trips };
    };

    /**
     * DOCU: Retrieve a single non-archived trip by its ID including creator's full name <br>
     * Triggered: TripsController.showTrip(), TripsController.showEditTripForm(), TripsController.updateTrip(), TripsController.deleteTrip(), TripsController.joinUserToTrip() <br>
     * Last Updated Date: March 02, 2026
     * @async
     * @function
     * @memberOf TripModel
     * @param {number} trip_id - The trip's ID
     * @returns {Promise<object|null>} The trip row with creator info or null if not found
     * @author Sam
     */
    static findTripById = async (trip_id) => {
        /* INNER JOIN is used here — only return trips that have a matching user record */
        let find_trip_query = `
            SELECT trips.*, users.first_name AS creator_first_name, users.last_name AS creator_last_name
            FROM trips
            INNER JOIN users ON trips.user_id = users.id
            WHERE trips.id = ? AND trips.is_archive = ?
        `;
        /* use proper variable naming */
        let [find_trip_rows] = await db.execute(find_trip_query, [trip_id, IS_ACTIVE]);

        return find_trip_rows[0] || null;
    };

    /**
     * DOCU: Create a new flight plan record in the database <br>
     * Triggered: TripsController.createTrip() <br>
     * Last Updated Date: March 02, 2026
     * @async
     * @function
     * @memberOf TripModel
     * @param {object} trip_data - { destination, start_date, end_date, plan, user_id }
     * @returns {Promise<object>} MySQL result object containing insertId
     * @author Sam
     */
    static createTrip = async (trip_data) => {
        let create_trip_query = `
            INSERT INTO trips (destination, start_date, end_date, plan, user_id, is_archive, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())
        `;
        /* use proper variable naming */
        let [create_trip_rows] = await db.execute(create_trip_query, [
            trip_data.destination,
            trip_data.start_date,
            trip_data.end_date,
            trip_data.plan,
            trip_data.user_id,
            IS_ACTIVE,
        ]);

        return create_trip_rows;
    };

    /**
     * DOCU: Update an existing trip's details <br>
     * Triggered: TripsController.updateTrip() <br>
     * Last Updated Date: March 02, 2026
     * @async
     * @function
     * @memberOf TripModel
     * @param {object} trip_data - { destination, start_date, end_date, plan, trip_id }
     * @returns {Promise<object>} MySQL result object
     * @author Sam
     */
    static updateTrip = async (trip_data) => {
        let update_trip_query = `
            UPDATE trips
            SET destination = ?, start_date = ?, end_date = ?, plan = ?, updated_at = NOW()
            WHERE id = ? AND is_archive = ?
        `;
        /* use proper variable naming */
        let [update_trip_rows] = await db.execute(update_trip_query, [
            trip_data.destination,
            trip_data.start_date,
            trip_data.end_date,
            trip_data.plan,
            trip_data.trip_id,
            IS_ACTIVE,
        ]);

        return update_trip_rows;
    };

    /**
     * DOCU: Soft delete a trip by setting is_archive to 1 <br>
     * Triggered: TripsController.deleteTrip() <br>
     * Last Updated Date: March 02, 2026
     * @async
     * @function
     * @memberOf TripModel
     * @param {number} trip_id - The trip's ID
     * @returns {Promise<object>} MySQL result object
     * @author Sam
     */
    static archiveTrip = async (trip_id) => {
        let archive_trip_query = `
            UPDATE trips
            SET is_archive = ?, updated_at = NOW()
            WHERE id = ?
        `;
        /* use proper variable naming */
        let [archive_trip_rows] = await db.execute(archive_trip_query, [IS_ARCHIVED, trip_id]);

        return archive_trip_rows;
    };

    /**
     * DOCU: Add a user as a member of a trip, restoring membership if previously cancelled <br>
     * Triggered: TripsController.joinUserToTrip() <br>
     * Last Updated Date: March 02, 2026
     * @async
     * @function
     * @memberOf TripModel
     * @param {number} user_id - The joining user's ID
     * @param {number} trip_id - The trip's ID
     * @returns {Promise<object>} MySQL result object
     * @author Sam
     */
    static addTripMember = async (user_id, trip_id) => {
        /* INSERT ... ON DUPLICATE KEY UPDATE restores an archived membership in a single query */
        let add_trip_member_query = `
            INSERT INTO trip_members (user_id, trip_id, is_archive, created_at)
            VALUES (?, ?, ?, NOW())
            ON DUPLICATE KEY UPDATE is_archive = ?
        `;
        /* use proper variable naming */
        let [add_trip_member_rows] = await db.execute(add_trip_member_query, [user_id, trip_id, IS_ACTIVE, IS_ACTIVE]);

        return add_trip_member_rows;
    };

    /**
     * DOCU: Soft delete a user's trip membership by setting is_archive to 1 <br>
     * Triggered: TripsController.removeUserFromTrip() <br>
     * Last Updated Date: March 02, 2026
     * @async
     * @function
     * @memberOf TripModel
     * @param {number} user_id - The user's ID
     * @param {number} trip_id - The trip's ID
     * @returns {Promise<object>} MySQL result object
     * @author Sam
     */
    static archiveTripMember = async (user_id, trip_id) => {
        let archive_trip_member_query = `
            UPDATE trip_members
            SET is_archive = ?
            WHERE user_id = ? AND trip_id = ?
        `;
        /* use proper variable naming */
        let [archive_trip_member_rows] = await db.execute(archive_trip_member_query, [IS_ARCHIVED, user_id, trip_id]);

        return archive_trip_member_rows;
    };

    /**
     * DOCU: Retrieve all members who joined a trip excluding the creator <br>
     * Triggered: TripsController.showTrip() <br>
     * Last Updated Date: March 02, 2026
     * @async
     * @function
     * @memberOf TripModel
     * @param {number} trip_id - The trip's ID
     * @returns {Promise<object[]>} Array of member rows with first and last name
     * @author Sam
     */
    static getTripMembers = async (trip_id) => {
        /* INNER JOIN is used — only return users that exist in both users and trip_members */
        let get_trip_members_query = `
            SELECT users.first_name, users.last_name
            FROM users
            INNER JOIN trip_members ON users.id = trip_members.user_id
            INNER JOIN trips ON trip_members.trip_id = trips.id
            WHERE trip_members.trip_id = ?
            AND users.id != trips.user_id
            AND trip_members.is_archive = ?
        `;
        /* use proper variable naming */
        let [get_trip_members_rows] = await db.execute(get_trip_members_query, [trip_id, IS_ACTIVE]);

        return get_trip_members_rows;
    };

}

module.exports = TripModel;
