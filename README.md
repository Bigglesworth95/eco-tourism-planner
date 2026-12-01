## Project status

This was a group project for CIS 5500 (Database & Information Systems) at the University of Pennsylvania, completed in [Summer 2026].
The AWS RDS database it used has been shut down, so the app won't run as-is. The screenshots below show it working.

## Running it yourself

1. Set up a [PostgreSQL/MySQL] database and load the data. The schema is in `[path/to/schema.sql]`, and the data came from [source, e.g. NPS API / Kaggle dataset].
2. Copy `server/config.example.json` to `server/config.json` and fill in your database host, user and password.
3. Start the server: `cd server && npm install && npm start`
4. Start the client: `cd client && npm install && npm start`
