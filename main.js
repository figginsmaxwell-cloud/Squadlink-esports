const form = document.querySelector('#profile-form');
const status = document.querySelector('#form-status');
const feedback = document.querySelector('#feedback');
const playerList = document.querySelector('#player-list');
const submitButton = form.querySelector('button[type="submit"]');
const gameSelect = form.elements.namedItem('game');

async function request(url, options) {
  const response = await fetch(url, options);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Request failed.');
  }
  return data;
}

async function loadGames() {
  try {
    const games = await request('/api/games');
    gameSelect.replaceChildren(new Option('Choose a game', ''));
    for (const game of games) {
      gameSelect.add(new Option(game.name, game.name));
    }
    submitButton.disabled = games.length === 0;
    if (!games.length) status.textContent = 'No games found. Run npm run db:seed.';
  } catch (error) {
    status.textContent = 'Could not load games. Make sure the Express server is running.';
  }
}

function makePlayerCard(profile) {
  const card = document.createElement('article');
  card.className = 'player-card';

  const heading = document.createElement('h3');
  heading.textContent = profile.gamer_tag;
  const details = document.createElement('p');
  details.className = 'player-details';
  details.textContent = [profile.game, profile.rank, profile.platform, profile.playstyle].join(' | ');
  const description = document.createElement('p');
  description.textContent = profile.description;
  const contact = document.createElement('p');
  contact.textContent = profile.discord ? 'Discord: ' + profile.discord : 'No Discord username provided';

  card.append(heading, details, description, contact);
  return card;
}

async function loadProfiles() {
  feedback.textContent = 'Loading player listings...';
  try {
    const profiles = await request('/api/profiles');
    playerList.replaceChildren(...profiles.map(makePlayerCard));
    feedback.textContent = profiles.length
      ? profiles.length + ' player listing(s) available.'
      : 'No players yet. Create the first listing!';
  } catch (error) {
    feedback.textContent = 'Could not load players. Check the Express server and refresh.';
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const profile = Object.fromEntries(new FormData(form));
  submitButton.disabled = true;
  status.textContent = 'Saving your listing...';

  try {
    await request('/api/profiles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profile)
    });
    form.reset();
    status.textContent = 'Player listing published!';
    await loadProfiles();
  } catch (error) {
    status.textContent = 'Could not save listing: ' + error.message;
  } finally {
    submitButton.disabled = false;
  }
});

loadGames();
loadProfiles();
