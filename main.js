const form = document.querySelector('#profile-form');
const status = document.querySelector('#form-status');
const feedback = document.querySelector('#feedback');
const playerList = document.querySelector('#player-list');
const submitButton = form.querySelector('button[type="submit"]');
const gameSelect = form.elements.namedItem('game');
const cancelButton = document.querySelector('#cancel-edit');
const formTitle = document.querySelector('#form-title');
let editingId = null;
let gamesReady = false;
let busy = false;

async function request(url, options) {
  const response = await fetch(url, options);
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
    for (const game of games) gameSelect.add(new Option(game.name, game.name));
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

async function loadProfiles(message = '') {
  feedback.textContent = 'Loading player listings...';
  try {
    const profiles = await request('/api/profiles');
    playerList.replaceChildren(...profiles.map(makePlayerCard));
    const count = profiles.length ? profiles.length + ' player listing(s) available.' : 'No players yet. Create the first listing!';
    feedback.textContent = message ? message + ' ' + count : count;
  } catch (error) {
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
