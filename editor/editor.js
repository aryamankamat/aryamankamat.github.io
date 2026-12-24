const text = (key, label) => ({ key, label });
const long = (key, label) => ({ key, label, type: 'long' });
const lines = (key, label) => ({ key, label, type: 'lines' });
const image = (key, label) => ({ key, label, type: 'file', accept: 'image/jpeg,image/png,image/webp' });
const file = (key, label, accept) => ({ key, label, type: 'file', accept });
const choice = (key, label, options) => ({ key, label, type: 'choice', options });

// Every section of the form. "at" is where it lives in content.json.
const sections = [
  {
    title: 'Event photos', at: 'photos', list: 'photo',
    help: 'Shown on the home page under the Thursday events. Get permission from people you can recognize.',
    fields: [image('src', 'Photo'), text('alt', 'What the photo shows')],
  },
  {
    title: 'Certificates', at: 'certificates', list: 'certificate',
    help: 'Add an image or PDF of each one. Cover anything private, such as your home address, first.',
    fields: [
      text('name', 'Name'), text('issuer', 'Issued by'), text('use', 'What it covers'),
      text('issued', 'Issued, for example Sep 2024'), text('expires', 'Valid until (optional)'),
      text('id', 'Credential ID (optional)'), text('url', 'Link to verify (optional)'),
      choice('group', 'Section', { event: 'Event work', marketing: 'Marketing' }),
      file('file', 'Image or PDF', 'image/jpeg,image/png,image/webp,application/pdf'),
    ],
  },
  {
    title: 'Experience', at: 'experience', list: 'role',
    help: 'Newest first within each section.',
    fields: [
      text('role', 'Job title'), text('org', 'Company'), text('place', 'Place'), text('dates', 'Dates'),
      choice('group', 'Section', { events: 'Events and hospitality', it: 'IT', current: 'Other current job' }),
      long('summary', 'Summary'), lines('points', 'Points, one per line'),
      choice('onResume', 'On the resume, show', { points: 'The points', summary: 'Only the summary' }),
    ],
  },
  {
    title: 'References', at: 'references', list: 'quote',
    help: 'Only use words the person really wrote, with their permission.',
    fields: [long('quote', 'Quote'), text('name', 'Name'), text('role', 'Job title and company')],
  },
  {
    title: 'Portrait', at: 'portrait',
    help: 'A clear photo of your face, shown on the home page.',
    fields: [image('src', 'Photo'), text('alt', 'Description, for example "Aryaman Kamat"')],
  },
  {
    title: 'Video and resume', at: '',
    help: 'Both are optional. Keep the video under a minute and 50 MB.',
    fields: [file('video', 'Introduction video', 'video/mp4,video/webm'), file('resumePdf', 'Resume PDF', 'application/pdf')],
  },
  {
    title: 'Contact details', at: 'person',
    help: 'Used in the footer and the resume.',
    fields: [text('email', 'Email'), text('location', 'Location'), text('availability', 'Availability'), text('linkedin', 'LinkedIn link'), text('github', 'GitHub link')],
  },
  {
    title: 'Languages', at: 'person.languages', list: 'language',
    help: 'Put your strongest first.',
    fields: [text('name', 'Language'), text('level', 'Level (optional)')],
  },
  {
    title: 'Education', at: 'education', list: 'entry',
    help: '',
    fields: [text('award', 'Diploma or degree'), text('school', 'School'), text('place', 'Place'), text('dates', 'Dates'), long('note', 'Note')],
  },
  {
    title: 'Skills', at: 'skills', list: 'group',
    help: 'Used on the resume and by search engines.',
    fields: [text('title', 'Group'), lines('items', 'Skills, one per line')],
  },
];

const form = document.querySelector('#form');
const nav = document.querySelector('#sections');
const message = document.querySelector('#message');
const saveButton = document.querySelector('#save');

let content;
let current = sections[0];
let unsaved = false;

const find = (path) => (path ? path.split('.').reduce((value, key) => value[key], content) : content);

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function changed() {
  unsaved = true;
  message.textContent = 'Changes not saved yet';
}

async function post(url, body) {
  const res = await fetch(url, { method: 'POST', body });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

// Phone photos are huge and can carry the GPS location. Redrawing them fixes both.
async function shrink(photo) {
  const bitmap = await createImageBitmap(photo);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = el('canvas', { width: Math.round(bitmap.width * scale), height: Math.round(bitmap.height * scale) });
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((done) => canvas.toBlob(done, 'image/jpeg', 0.85));
  return { blob, name: photo.name.replace(/\.\w+$/, '.jpg'), w: canvas.width, h: canvas.height };
}

async function upload(item, field, picked) {
  message.textContent = `Adding ${picked.name}…`;
  try {
    let { name } = picked;
    let blob = picked;
    if (picked.type.startsWith('image/')) {
      const small = await shrink(picked);
      ({ blob, name } = small);
      if (field.key === 'src') Object.assign(item, { w: small.w, h: small.h });
    }
    const result = await post(`/api/upload?name=${encodeURIComponent(name)}`, blob);
    item[field.key] = result.file;
    changed();
    draw();
  } catch (error) {
    message.textContent = `Could not add that file. ${error.message}`;
  }
}

function fileInput(item, field) {
  const box = el('div', { className: 'file' });
  const value = item[field.key];
  if (value) {
    if (/\.(jpe?g|png|webp)$/.test(value)) box.append(el('img', { src: `/${value}`, alt: '' }));
    box.append(el('span', { textContent: value.split('/').pop() }));
    const remove = el('button', { type: 'button', textContent: 'Remove' });
    remove.addEventListener('click', () => { item[field.key] = ''; changed(); draw(); });
    box.append(remove);
  }
  const input = el('input', { type: 'file', accept: field.accept });
  input.addEventListener('change', () => input.files[0] && upload(item, field, input.files[0]));
  return el('div', {}, el('label', {}, field.label, input), box);
}

function input(item, field) {
  if (field.type === 'file') return fileInput(item, field);

  let control;
  if (field.type === 'choice') {
    control = el('select', {}, ...Object.entries(field.options).map(([value, label]) => new Option(label, value)));
  } else if (field.type) {
    control = el('textarea', { rows: field.type === 'lines' ? 5 : 3 });
  } else {
    control = el('input', { type: 'text' });
  }
  control.value = field.type === 'lines' ? item[field.key].join('\n') : item[field.key] ?? '';
  control.addEventListener('input', () => {
    item[field.key] = field.type === 'lines' ? control.value.split('\n').map((s) => s.trim()).filter(Boolean) : control.value;
    changed();
  });
  return el('label', {}, field.label, control);
}

function blank(fields) {
  const item = {};
  for (const f of fields) {
    if (f.type === 'lines') item[f.key] = [];
    else item[f.key] = f.type === 'choice' ? Object.keys(f.options)[0] : '';
  }
  return item;
}

function tools(list, i) {
  const button = (label, fn, disabled = false) => {
    const b = el('button', { type: 'button', textContent: label, disabled });
    b.addEventListener('click', () => { fn(); changed(); draw(); });
    return b;
  };
  const swap = (a, b) => { [list[a], list[b]] = [list[b], list[a]]; };
  return el('div', { className: 'tools' },
    button('Move up', () => swap(i, i - 1), i === 0),
    button('Move down', () => swap(i, i + 1), i === list.length - 1),
    button('Delete', () => list.splice(i, 1)));
}

function draw() {
  nav.replaceChildren(...sections.map((section) => {
    const b = el('button', { type: 'button', textContent: section.title });
    b.setAttribute('aria-current', section === current);
    b.addEventListener('click', () => { current = section; draw(); scrollTo(0, 0); });
    return b;
  }));

  const data = find(current.at);
  const parts = [el('h2', { textContent: current.title }), el('p', { className: 'help', textContent: current.help })];
  if (current.list) {
    data.forEach((item, i) => {
      const name = item.name || item.role || item.award || item.title || item.alt || `New ${current.list}`;
      parts.push(el('fieldset', {}, el('legend', { textContent: name }), ...current.fields.map((f) => input(item, f)), tools(data, i)));
    });
    const add = el('button', { type: 'button', textContent: `Add a ${current.list}` });
    add.addEventListener('click', () => {
      data.push(blank(current.fields));
      changed();
      draw();
      form.querySelector('fieldset:last-of-type').scrollIntoView();
    });
    parts.push(add);
  } else {
    parts.push(el('fieldset', {}, ...current.fields.map((f) => input(data, f))));
  }
  form.replaceChildren(...parts);
}

// Catches the things that would leave a hole on the live page
function problem() {
  if (content.photos.some((p) => !p.src || !p.alt)) return 'Every event photo needs a picture and a description.';
  if (content.portrait.src && !content.portrait.alt) return 'The portrait needs a description.';
  if (content.certificates.some((c) => !c.name || !c.issued)) return 'Every certificate needs a name and an issue date.';
  if (content.certificates.some((c) => c.url && !/^https:\/\//.test(c.url))) return 'Verify links must start with https://';
  if (content.references.some((r) => !r.quote || !r.name)) return 'Every reference needs a quote and a name.';
  return '';
}

saveButton.addEventListener('click', async () => {
  const issue = problem();
  if (issue) {
    message.textContent = issue;
    return;
  }
  saveButton.disabled = true;
  try {
    await post('/api/save', JSON.stringify(content));
    unsaved = false;
    message.textContent = 'Saved. Upload the changed files to GitHub to put them live.';
  } catch (error) {
    message.textContent = `Not saved. ${error.message}`;
  }
  saveButton.disabled = false;
});

form.addEventListener('submit', (e) => e.preventDefault());
addEventListener('beforeunload', (e) => unsaved && e.preventDefault());

content = await (await fetch('/api/content')).json();
message.textContent = 'Everything is saved';
draw();
