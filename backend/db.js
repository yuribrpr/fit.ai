const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'auth.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('Connected to the SQLite database.');

        // Create users table
        db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL
    )`, (err) => {
            if (err) {
                console.error('Error creating users table', err.message);
            } else {
                console.log('Users table ready.');
                // Safely add new profile columns if they don't exist
                const alterQueries = [
                    "ALTER TABLE users ADD COLUMN weight REAL",
                    "ALTER TABLE users ADD COLUMN height REAL",
                    "ALTER TABLE users ADD COLUMN avatar_url TEXT",
                    "ALTER TABLE users ADD COLUMN is_onboarded INTEGER DEFAULT 0"
                ];
                alterQueries.forEach(query => {
                    db.run(query, (err) => { /* Ignore errors if columns already exist */ });
                });
            }
        });

        // Create workouts table
        db.run(`CREATE TABLE IF NOT EXISTS workouts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      prompt_data TEXT NOT NULL,
      plan_content TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id)
    )`, (err) => {
            if (err) {
                console.error('Error creating workouts table', err.message);
            } else {
                console.log('Workouts table ready.');
            }
        });
    }
});

module.exports = db;
