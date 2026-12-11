# SquadLink

SquadLink is an esports teammate finder for players who want to find people to play competitive games with. The goal is to let players post and browse profiles by game, rank and platform.

## Setup (current development stage)

Install Node.js 22.13 or later. Clone the repository, open its folder in a terminal, then run:

```sh
npm install
npm run db:seed
npm run server
```

Keep the Express terminal running. Open a second terminal in the same folder and run `npm run dev`. Open the local URL shown in the Vite terminal. The Find Players section should confirm that the API is online. The seed command creates `db/squadlink.db` and inserts ten games without duplicating them. The database file is ignored by Git. The recruitment form currently previews listings; the Express routes for saving and retrieving profiles are not connected yet.

## AI Disclosure Statement

I am using ChatGPT to help plan the project and generate starter code for the Vite homepage, recruitment form, Express connection, and SQLite setup. Testing and changes will be documented as the project develops.
