require('dotenv').config();

const config = {
    db: {
        host:     process.env.DB_HOST,
        user:     process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
    },
    session: {
        secret:            process.env.SESSION_SECRET || 'trip_buddy_secret',
        resave:            false,
        saveUninitialized: false,
        cookie:            { secure: false }
    },
    /* remove the 5000 already catch in env */
    port: process.env.PORT || 5000
};

module.exports = config;