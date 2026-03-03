const db = require('../helpers/db');

class UserModel {

    /**
     * DOCU: Find a single user by a specified field and value <br>
     * Triggered: UsersController.registerUser(), UsersController.loginUser() <br>
     * Last Updated Date: March 02, 2026
     * @async
     * @function
     * @memberOf UserModel
     * @param {string} field - The column name to search by (e.g. 'id', 'email')
     * @param {string|number} value - The value to match against the given field
     * @returns {Promise<object|null>} The matched user row or null if not found
     * @author Sam
     */
    /* use proper varible naming */
    static findUser = async (field, value) => {
        /* Build a reusable parameterized query that works for any user field lookup */
        let [find_user_rows] = await db.execute(`SELECT * FROM users WHERE ${field} = ?`, [value]);
        /* use proper variable naming */
        return find_user_rows[0] || null;
    };

    /**
     * DOCU: Create a new user record in the database <br>
     * Triggered: UsersController.registerUser() <br>
     * Last Updated Date: March 02, 2026
     * @async
     * @function
     * @memberOf UserModel
     * @param {object} user_data - { first_name, last_name, email, password_hash }
     * @returns {Promise<object>} MySQL result object containing insertId
     * @author Sam
     */
    static createUser = async (user_data) => {
        let create_user_query = `
            INSERT INTO users (first_name, last_name, email, password_hash, created_at, updated_at)
            VALUES (?, ?, ?, ?, NOW(), NOW())
        `;
        /* use proper variable naming */
        let [create_user_rows] = await db.execute(create_user_query, [
            user_data.first_name,
            user_data.last_name,
            user_data.email,
            user_data.password_hash,
        ]);

        return create_user_rows;
    };

}

module.exports = UserModel;