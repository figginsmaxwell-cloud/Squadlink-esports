const form = document.querySelector('#profile-form');
const status = document.querySelector('#form-status');
const preview = document.querySelector('#preview');

// Preview the submitted fields before connecting the Express API.
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const profile = Object.fromEntries(new FormData(form));
  for (const key of Object.keys(profile)) {
    profile[key] = profile[key].trim();
  }
  if (!profile.gamer_tag || !profile.rank || !profile.description) {
    status.textContent = 'Please fill out the required fields with actual text.';
    preview.hidden = true;
    return;
  }

  const heading = document.createElement('h3');
  heading.textContent = profile.gamer_tag;
  const details = document.createElement('p');
  details.textContent = [profile.game, profile.rank, profile.platform, profile.playstyle].join(' | ');
  const description = document.createElement('p');
  description.textContent = profile.description;
  const contact = document.createElement('p');
  contact.textContent = profile.discord ? 'Discord: ' + profile.discord : 'No Discord username provided';

  preview.replaceChildren(heading, details, description, contact);
  preview.hidden = false;
  status.textContent = 'Preview ready. This listing is not saved yet.';
});
