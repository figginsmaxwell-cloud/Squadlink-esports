# SquadLink - Esports Teammate Finder

## About the project

SquadLink is a website for gamers who want to find teammates for competitive or casual games. Players can publish a listing with their gamer tag, game, rank, platform, playstyle, description and optional Discord username. Other players can browse listings or search and filter them. Listings can also be edited and deleted. The information is saved in a SQLite database.

## Setup instructions

You need Git and Node.js 22.13 or newer (Node.js 24 is recommended). No API keys or environment variables are required.

1. Clone the public repository and enter the folder:

```sh
git clone https://github.com/figginsmaxwell-cloud/Squadlink-esports.git
cd Squadlink-esports
```

2. Install the dependencies and create the database:

```sh
npm install
npm run db:seed
```

The seed script creates the local database at `db/squadlink.db` using `db/schema.sql` and adds ten games. It can be run again without duplicating games or deleting existing profiles. The database file and node_modules are ignored by Git.

3. Start the Express server in the first terminal:

```sh
npm run server
```

4. Leave Express running and open a second terminal in the same project folder:

```sh
npm run dev
```

5. Open http://localhost:5173 in your browser. Use the form to create a listing and the Find Players section to browse, filter, edit or delete listings.

If a port is already in use or the app cannot reach the API, stop old project terminals with Ctrl+C, then start one Express server and one Vite server. Express uses port 3000 and Vite uses port 5173.

## How it works

The front end uses Vite, HTML, CSS and JavaScript. The form sends a JSON request with fetch to the Express API through Vite's proxy. Express validates the input and uses prepared SQL statements with question mark placeholders to save the profile. It sends JSON back to the front end, which reloads and displays the listings.

The SQLite database has two related tables, games and profiles. The profiles.game_id foreign key references games.id. A SQL JOIN returns the game name along with each player listing.

| Method | API route | Purpose |
| --- | --- | --- |
| GET | /api/health | Check the server |
| GET | /api/games | List available games |
| GET | /api/profiles | Retrieve profiles |
| POST | /api/profiles | Create a profile |
| PUT | /api/profiles/:id | Update a profile |
| DELETE | /api/profiles/:id | Delete a profile |

## Testing and limitations

The app was tested locally by creating, viewing, editing and deleting profiles, and using search and filters. To check persistence, refresh the page or restart both servers after saving a listing. Try submitting a gamer tag containing only spaces to check server-side validation.

This is a shared local demo and does not have individual accounts or authentication. Anyone using the board can edit or delete listings. Players contact each other outside the app, and rankings are self-reported. A future version could add login, profile ownership and messaging.

## AI Disclosure Statement

I used ChatGPT to help plan the app, generate and revise the HTML, CSS and JavaScript, write the Express routes and SQLite schema and seed script, troubleshoot errors, and help with documentation and GitHub commits. ChatGPT also assisted with publishing the code to GitHub.

I pulled the changes into VS Code and ran the app on my computer to check each major feature. I tested the recruitment form, checked the database seed output, and tried creating, editing, deleting and filtering profiles. One issue I found was that saving an edited profile gave an unexpected HTML response instead of JSON. I reported the error to ChatGPT and showed screenshots of the terminals. We found multiple servers running, closed the old terminals and restarted Express and Vite. Editing worked afterward. Based on that issue, I requested help troubleshooting the app, and the final code was revised to show a clearer error for non-JSON responses and prevent Vite from silently switching to another port.
