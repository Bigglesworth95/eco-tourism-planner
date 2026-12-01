## Project Overview

This app is a parks companion that helps users discover where to go, what to eat, and what wildlife to explore. 
It recommends parks and states based on interests in wildlife, weather, and restaurants; 
lets visitors record their trips and uses that community data to highlight hidden gems and popular favorites; 
helps users find and evaluate restaurants near any park, including unique non‑chain options; 
and offers detailed wildlife information by showing which species live in each park, where specific species can be found, and where endangered species reside.

## Demo

Watch the demo here: https://youtu.be/5KsS7g4BYoY

## Tech Stack 
1. React
2. Node
3. PostgreSQL
4. AWS RDS

## My Contributions 
1. I developed the box-search technique that limited queries to nearby locations to a maximum of 100 miles to avoid repeating lengthy, coordinate-based distance calculations (heuristic: 1.5 degrees = 100 miles)
2. I wrote the SQL queries, including the get and autocomplete queries, located in the routes file
3. I helped optimize the front-end, including implementing the autocomplete effect

## Project status

This was a group project for CIS 5500 (Database & Information Systems) at the University of Pennsylvania, completed in Summer 2026
The AWS RDS database it used has been shut down, so the app won't run as-is. The screenshots below show it working.

## Running it yourself

1. Set up a PostgreSQL database and load the data. The schema is in `[path/to/schema.sql]`, and the data came from Kaggle.
2. Copy `server/config.example.json` to `server/config.json` and fill in your database host, user and password.
3. Start the server: `cd server && npm install && npm start`
4. Start the client: `cd client && npm install && npm start`

## Database Info
1. Global Temperatures |
Link: https://www.kaggle.com/datasets/eshummalik/global-temperature-trends
2. Restaurants |
Link: https://www.kaggle.com/datasets/kwxdata/380k-restaurants-mostly-usa-based
3. National Parks |
Link: https://www.kaggle.com/datasets/nationalparkservice/park-biodiversity


_Note:_DDL located in the database folder 
