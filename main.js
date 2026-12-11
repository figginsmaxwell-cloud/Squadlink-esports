const form = document.querySelector('#profile-form');
const status = document.querySelector('#form-status');
const feedback = document.querySelector('#feedback');
const playerList = document.querySelector('#player-list');
const submitButton = form.querySelector('button[type="submit"]');
const gameSelect = form.elements.namedItem('game');
const cancelButton = document.querySelector('#cancel-edit');
const formTitle = document.querySelector('#form-title');
const filters = document.querySelector('#filters');
let profiles = null;
let editingId = null;
let gamesReady = false;
let busy = false;

async function request(url, options) {
  const response = await fetch(url, options);
  if (!(response.headers.get('content-type') || '').includes('application/json')) {
    throw new Error('Unexpected API response. Stop old servers, restart Express and Vite, and refresh.');
  }
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Request failed.');
  return data;
}

function updateButtons() {
  submitButton.disabled = busy || !gamesReady;
  cancelButton.disabled = busy;
  for (const button of playerList.querySelectorAll('button')) {
    button.disabled = busy || (button.dataset.action === 'edit' && !gamesReady);
  }
}

function setBusy(value) {
  busy = value;
  updateButtons();
}

async function loadGames() {
  try {
    const games = await request('/api/games');
    gameSelect.replaceChildren(new Option('Choose a game', ''));
    const filterGame = filters.elements.namedItem('game');
    filterGame.replaceChildren(new Option('All games', ''));
    for (const game of games) {
      gameSelect.add(new Option(game.name, game.name));
      filterGame.add(new Option(game.name, game.name));
    }
    gamesReady = games.length > 0;
    if (!gamesReady) status.textContent = 'No games found. Run npm run db:seed.';
  } catch (error) {
    status.textContent = 'Could not load games. Make sure the Express server is running.';
  }
  updateButtons();
}

function resetForm() {
  form.reset();
  editingId = null;
  formTitle.textContent = 'Create a player listing';
  submitButton.textContent = 'Publish listing';
  cancelButton.hidden = true;
}

function editProfile(profile) {
  if (busy || !gamesReady) return;
  editingId = profile.id;
  for (const field of ['gamer_tag', 'game', 'rank', 'platform', 'playstyle', 'discord', 'description']) {
    form.elements.namedItem(field).value = profile[field] || '';
  }
  formTitle.textContent = 'Edit player listing';
  submitButton.textContent = 'Save changes';
  cancelButton.hidden = false;
  status.textContent = 'Editing ' + profile.gamer_tag;
  document.querySelector('#recruit').scrollIntoView({ behavior: 'smooth' });
  form.elements.namedItem('gamer_tag').focus({ preventScroll: true });
}

cancelButton.addEventListener('click', () => {
  if (busy) return;
  resetForm();
  status.textContent = 'Edit canceled.';
});

async function deleteProfile(profile) {
  if (busy || !window.confirm('Delete the listing for ' + profile.gamer_tag + '?')) return;
  setBusy(true);
  try {
    await request('/api/profiles/' + profile.id, { method: 'DELETE' });
    if (editingId === profile.id) resetForm();
    await loadProfiles('Player listing deleted.');
  } catch (error) {
    feedback.textContent = 'Could not delete listing: ' + error.message;
  } finally {
    setBusy(false);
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

  const actions = document.createElement('div');
  actions.className = 'card-actions';
  const edit = document.createElement('button');
  edit.type = 'button';
  edit.dataset.action = 'edit';
  edit.textContent = 'Edit';
  edit.addEventListener('click', () => editProfile(profile));
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'danger';
  remove.textContent = 'Delete';
  remove.addEventListener('click', () => deleteProfile(profile));
  actions.append(edit, remove);
  card.append(heading, details, description, contact, actions);
  return card;
}

// Filter the profiles already retrieved from the API.
function renderProfiles(message = '') {
  if (profiles === null) return;
  const criteria = Object.fromEntries(new FormData(filters));
  const search = criteria.search.trim().toLowerCase();
  const rank = criteria.rank.trim().toLowerCase();
  const matches = profiles.filter(profile =>
    profile.gamer_tag.toLowerCase().includes(search) &&
    (!criteria.game || profile.game === criteria.game) &&
    (!criteria.platform || profile.platform === criteria.platform) &&
    profile.rank.toLowerCase().includes(rank) &&
    (!criteria.playstyle || profile.playstyle === criteria.playstyle)
  );

  playerList.replaceChildren(...matches.map(makePlayerCard));
  let count = 'Showing ' + matches.length + ' of ' + profiles.length + ' player listing(s).';
  if (!profiles.length) count = 'No players yet. Create the first listing!';
  else if (!matches.length) count = 'No players match your filters. Try clearing them.';
  feedback.textContent = message ? message + ' ' + count : count;
  updateButtons();
}

filters.addEventListener('input', () => renderProfiles());
filters.addEventListener('submit', event => event.preventDefault());
filters.addEventListener('reset', event => {
  event.preventDefault();
  for (const field of filters.querySelectorAll('input, select')) field.value = '';
  renderProfiles();
});

async function loadProfiles(message = '') {
  feedback.textContent = 'Loading player listings...';
  try {
    profiles = await request('/api/profiles');
    renderProfiles(message);
  } catch (error) {
    profiles = null;
    playerList.replaceChildren();
    feedback.textContent = (message ? message + ' ' : '') + 'Could not load players. Check the Express server and refresh.';
  }
  updateButtons();
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (busy || !gamesReady) return;
  const profile = Object.fromEntries(new FormData(form));
  const isEdit = editingId !== null;
  const url = isEdit ? '/api/profiles/' + editingId : '/api/profiles';
  setBusy(true);
  status.textContent = 'Saving your listing...';
  try {
    await request(url, {
      method: isEdit ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profile)
    });
    resetForm();
    status.textContent = isEdit ? 'Player listing updated!' : 'Player listing published!';
    await loadProfiles();
  } catch (error) {
    status.textContent = 'Could not save listing: ' + error.message;
  } finally {
    setBusy(false);
  }
});

loadGames();
loadProfiles();
