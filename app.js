'use strict';

const $ = (selector) => document.querySelector(selector);
const all = (selector) => Array.from(document.querySelectorAll(selector));
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const ease = 'cubic-bezier(.22,1,.36,1)';
const github = 'https://github.com/SakkuruBhomic/';

function element(tag, label, className) {
  const node = document.createElement(tag);
  node.textContent = label;
  if (className) node.className = className;
  return node;
}

function externalLink(label, url, className) {
  const link = element('a', label, className);
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}

function reveal(node, offset = 'translateY(10px)', duration = 300) {
  if (reduceMotion.matches) return;
  node.animate(
    [
      { opacity: 0, transform: offset },
      { opacity: 1, transform: 'none' },
    ],
    { duration, easing: ease },
  );
}

const nav = $('#main-nav');
const menu = $('.mobile-menu');
function toggleMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  if (open) reveal(nav, 'translateY(-6px)', 180);
}
menu.onclick = () => toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click', (event) => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
matchMedia('(max-width: 760px)').addEventListener('change', () => toggleMenu(false));
const navLinks = all('#main-nav a');
const sections = all('.block');
let lastSection;
function updateNavigation() {
  const current = sections
    .filter((section) => section.getBoundingClientRect().top <= innerHeight * 0.35)
    .pop();
  const atBottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
  const active = atBottom ? 'about' : current?.id || 'home';
  if (active === lastSection) return;
  lastSection = active;
  navLinks.forEach((link) => {
    const selected = link.hash === '#' + active;
    link.classList.toggle('active', selected);
    if (selected) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', updateNavigation, { passive: true });
window.addEventListener('resize', updateNavigation);
updateNavigation();

// Reveal lower sections once as they approach the viewport.
if ('IntersectionObserver' in window && !reduceMotion.matches) {
  const entering = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entering.unobserve(entry.target);
        reveal(entry.target, 'translateY(16px)', 450);
      }
    },
    { rootMargin: '0px 0px 42px' },
  );
  all('.quests, .about-grid, .records, .contact-row').forEach((node) => entering.observe(node));
}

const localTime = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Kolkata',
  hour: '2-digit',
  minute: '2-digit',
});
function tick() {
  const now = new Date();
  $('#clock').dateTime = now.toISOString();
  $('#clock').textContent = localTime.format(now) + ' IST';
}
tick();
setInterval(tick, 10000);

$('#expand').onclick = () => $('#land-dialog').showModal();

for (const dialog of all('dialog')) {
  dialog.querySelector('.dialog-x').onclick = () => dialog.close();
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    )
      dialog.close();
  });
}

// The post cards work as direct links even without JavaScript. The photo viewer
// keeps locally hosted copies so readers don't need to sign in to see the album.
function setupPhotoViewer() {
  const viewer = $('#photo-dialog');
  const previous = $('#photo-previous');
  const next = $('#photo-next');
  const photo = $('#photo-view');
  let album = [];
  let position = 0;
  function show(index) {
    position = (index + album.length) % album.length;
    const frame = album[position];
    photo.src = frame.src;
    photo.alt = frame.alt;
    const count = album.length > 1 ? (position + 1) + ' / ' + album.length + ' · ' : '';
    $('#photo-label').textContent = count + frame.alt;
  }
  for (const trigger of all('.print')) {
    trigger.onclick = () => {
      const article = trigger.closest('article');
      album = [trigger.querySelector('img')];
      if (article.classList.contains('event-post')) {
        album.push(
          {src: 'assets/devfest-arena.jpg', alt: 'The entrance to VMRDA Children’s Arena'},
          {src: 'assets/devfest-stage.jpg', alt: 'A session on the DevFest Vizag stage'},
        );
      }
      previous.hidden = next.hidden = album.length === 1;
      $('#photo-heading').textContent = article.querySelector('h3').textContent;
      $('#photo-post').href = article.querySelector('.post-link').href;
      show(0);
      viewer.showModal();
    };
  }
  previous.onclick = () => show(position - 1);
  next.onclick = () => show(position + 1);
  viewer.addEventListener('keydown', (event) => {
    if (album.length === 1 || event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key === 'ArrowRight') show(position + 1);
    if (event.key === 'ArrowLeft') show(position - 1);
  });
}
setupPhotoViewer();

const projects = {
  rescue: {
    name: 'Risk2Rescue',
    role: 'Team lead · Smart India Hackathon 2026',
    post: '7512883526619348993',
    repo: 'Final-SiH',
    story: [
      'A resident wants to see hazards nearby. A field team needs to find a way through them. I led our team in building a prototype that gives each group its own view of the same map.',
      'We pulled in earthquakes from USGS, fire detections from NASA FIRMS and weather from Open-Meteo. We also mapped shelters and evacuation corridors.',
      'Our team finished 12th in VIIT’s internal selection after three rounds.',
    ],
  },
  calendar: {
    name: 'Attendance Tracker',
    role: 'Developer · VIIT, NSRIT & DIET',
    post: '7533759761641730049',
    demo: 'https://attendancetracker-rosy-three.vercel.app/',
    story: [
      'I started with a question between classes. If I attend the rest of today, where does that leave my percentage? The planner separates unmarked periods from absences and adjusts to six, seven or eight periods a day.',
    ],
  },
  campus: {
    name: 'IAN',
    role: 'Team lead · VIIT AI-Powered Project Expo',
    post: '7513564142620917760',
    repo: 'IAN-Institutional-Academic-Network-',
    demo: 'https://ian-institutional-academic-network.vercel.app/',
    story: [
      'When a student applies for hackathon travel or on-duty leave, whose desk is their request on? We built the Institutional Academic Network to answer that question.',
      'Students attach documents and follow their request from coordinator to deputy HOD to HOD. Faculty can leave remarks and export records. The portal also helps students draft their letters.',
    ],
  },
  space: {
    name: 'LAST WORDS',
    role: 'Solo developer · NASA Space Apps Challenge 2026',
    post: '7528621463566827520',
    repo: 'last-words',
    demo: 'https://last-words1.vercel.app/',
    story: [
      'What happens to a spacecraft when nobody hears from it again? This interactive timeline follows eight machines from the Moon to deep space.',
      'Young readers can explore illustrated stories and try a lunar laser experiment. Each mission also has a deeper account for students and teachers.',
    ],
  },
  terminal: {
    name: 'CodeConvert AI',
    role: 'Developer tools · React & Monaco',
    repo: 'codeconvert-ai',
    story: [
      'Binary search is a good way to see where languages differ. Start with the same algorithm, compare its loop bounds and types, then read the explanation beside each version.',
      'The demo includes eight examples in 13 languages. For custom input, the app can use a configured AI provider or a local Ollama model.',
    ],
  },
  tape: {
    name: 'Playlist Copier',
    role: 'Desktop utility · Python & Tkinter',
    repo: 'ytmusic_playlist_copier',
    story: [
      'Sometimes I just want the names of the tracks in a playlist. This desktop app keeps the original order and removes duplicate title and artist pairs.',
      'Copy the list to the clipboard, save plain text or export a two-column CSV. Only playlist metadata is collected. The audio stays on YouTube Music.',
    ],
  },
};
const cards = all('.project-card');
const filters = all('[data-filter]');
let visibleProjects = cards.map(card => card.querySelector('[data-project]').dataset.project);
for (const button of filters) {
  button.onclick = () => {
    if (button.getAttribute('aria-pressed') === 'true') return;
    const before = cards.map((card) => card.getBoundingClientRect());
    filters.forEach((filter) => filter.setAttribute('aria-pressed', String(filter === button)));
    cards.forEach((card) => {
      card.hidden =
        button.dataset.filter !== 'all' && card.dataset.category !== button.dataset.filter;
    });
    visibleProjects = cards
      .filter((card) => !card.hidden)
      .map((card) => card.querySelector('button').dataset.project);
    $('#filter-result').textContent = visibleProjects.length + ' projects shown';
    if (reduceMotion.matches) return;
    cards.forEach((card, index) => {
      if (card.hidden) return;
      const previous = before[index];
      if (!previous.width) return reveal(card);
      const next = card.getBoundingClientRect();
      card.animate(
        [
          { translate: previous.x - next.x + 'px ' + (previous.y - next.y) + 'px' },
          { translate: '0 0' },
        ],
        { duration: 320, easing: ease },
      );
    });
  };
}
const drawer = $('#project-dialog');
let currentProject;
function showProject(id, direction = 1) {
  currentProject = id;
  const project = projects[id];
  $('#detail-name').textContent = project.name;
  $('#detail-role').textContent = project.role;
  const cover = document.querySelector('[data-project="' + id + '"] img');
  const detailImage = $('#detail-image');
  detailImage.src = cover.src;
  detailImage.alt = cover.alt;
  detailImage.classList.toggle('sprite', cover.classList.contains('sprite'));
  $('#detail-copy').replaceChildren(...project.story.map((text) => element('p', text)));
  $('#planner').hidden = id !== 'calendar';
  const links = $('#detail-links');
  links.replaceChildren();
  if (project.demo) links.append(externalLink('Launch project ↗', project.demo, 'button main-btn'));
  if (project.repo) links.append(externalLink('View on GitHub ↗', github + project.repo, 'button alt-btn'));
  if (project.post) {
    const url = 'https://www.linkedin.com/feed/update/urn:li:activity:' + project.post + '/';
    links.append(externalLink('Read my LinkedIn post ↗', url, 'text-button project-post'));
  }
  $('#position').textContent = visibleProjects.indexOf(id) + 1 + ' / ' + visibleProjects.length;
  $('#prev').hidden = $('#next').hidden = visibleProjects.length === 1;
  if (drawer.open) reveal($('.drawer-content'), 'translateX(' + direction * 18 + 'px)', 250);
  else drawer.showModal();
  drawer.scrollTop = 0;
}
function stepProject(direction) {
  const count = visibleProjects.length;
  const index = (visibleProjects.indexOf(currentProject) + direction + count) % count;
  if (count > 1) showProject(visibleProjects[index], direction);
}
all('[data-project]').forEach(
  (button) => (button.onclick = () => showProject(button.dataset.project)),
);
$('#next').onclick = () => stepProject(1);
$('#prev').onclick = () => stepProject(-1);
drawer.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowRight') stepProject(1);
  if (event.key === 'ArrowLeft') stepProject(-1);
});
function recalculate() {
  const attended = all('.periods [aria-pressed="true"]').length;
  const projected = (((60 + attended) / 88) * 100).toFixed(2);
  $('.plan-result').textContent = attended + '/8 periods attended · ' + projected + '% overall';
}
for (let n = 1; n <= 8; n++) {
  const period = element('button', 'P' + n);
  period.setAttribute('aria-label', 'Attend period ' + n);
  period.setAttribute('aria-pressed', String(n <= 6));
  period.onclick = () => {
    period.setAttribute('aria-pressed', String(period.getAttribute('aria-pressed') !== 'true'));
    recalculate();
  };
  $('.periods').append(period);
}
recalculate();

let repoData;
const search = $('#repo-query');
const repoStatus = $('#repo-status');
function displayRepos() {
  if (!repoData) return;
  const query = search.value.trim().toLowerCase();
  const matches = repoData.repos.filter((repo) =>
    [repo.name, repo.description, repo.language].join(' ').toLowerCase().includes(query),
  );
  const origin = repoData.source === 'live' ? 'Live from GitHub' : 'Saved list';
  repoStatus.textContent =
    matches.length +
    ' of ' +
    repoData.repos.length +
    ' public repositories · ' +
    (repoData.message || origin + ' · ' + repoData.asOf);
  const list = $('#repo-list');
  list.replaceChildren(
    ...matches.map((repo) => {
      const link = externalLink('', repo.url);
      link.append(element('b', repo.name + ' ↗'));
      if (repo.description) link.append(element('small', repo.description));
      const facts = [
        repo.language,
        repo.stars ? '★ ' + repo.stars : '',
        repo.updated ? 'Updated ' + repo.updated.slice(0, 10) : '',
      ];
      link.append(element('small', facts.filter(Boolean).join(' · '), 'repo-meta'));
      return link;
    }),
  );
  if (!matches.length) list.append(element('p', 'No matches. Try a project name or language.'));
}
async function loadRepositories(refresh) {
  const action = $('#repo-refresh');
  if (action.disabled) return;
  action.disabled = true;
  repoStatus.textContent = 'Checking GitHub…';
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);
  try {
    if (!repoData) {
      try {
        const saved = await fetch('assets/repos.json?v=2');
        if (saved.ok) {
          repoData = await saved.json();
          displayRepos();
        }
      } catch { /* Still try the live public list below. */ }
    }
    // GitHub Pages serves static files, so no local server route is required.
    const response = await fetch(
      'https://api.github.com/users/SakkuruBhomic/repos?type=owner&sort=updated&per_page=100',
      { credentials: 'omit', cache: refresh ? 'no-store' : 'default', signal: controller.signal },
    );
    if (!response.ok) throw new Error('GitHub unavailable');
    const data = await response.json();
    const repos = data
      .filter(item => item.private === false && item.owner?.login === 'SakkuruBhomic')
      .map(item => ({
        name: item.name,
        description: item.description,
        language: item.language,
        updated: item.updated_at,
        stars: item.stargazers_count,
        url: github + encodeURIComponent(item.name),
      }));
    repoData = { repos, source: 'live', asOf: new Date().toISOString().slice(0, 10) };
    displayRepos();
  } catch {
    if (repoData) {
      repoData.message = 'Showing ' + (repoData.source === 'live' ? 'last sync' : 'saved list') +
        ' from ' + repoData.asOf + ' · Live update unavailable';
      displayRepos();
    } else {
      repoStatus.textContent = 'GitHub is unavailable. ';
      repoStatus.append(externalLink('Visit the profile ↗', github));
    }
  } finally {
    clearTimeout(timeout);
    action.disabled = false;
  }
}
$('#repo-open').onclick = () => {
  $('#repo-dialog').showModal();
  $('#repo-dialog').scrollTop = 0;
  if (!repoData) loadRepositories(false);
};
$('#repo-refresh').onclick = () => loadRepositories(true);
search.oninput = displayRepos;

const quest = $('#quest-game');
function chess() {
  $('#quest-title').textContent = 'Mate in one';
  const board = element('div', '', 'chess-board');
  const status = element(
    'p',
    'White to move. Choose the queen, then its destination.',
    'quest-status',
  );
  status.setAttribute('role', 'status');
  const pieces = { h8: ['♚', 'Black king'], f6: ['♔', 'White king'], g5: ['♕', 'White queen'] };
  const squares = {};
  let solved = false;
  function move(square) {
    if (solved) return;
    if (square === 'g5') {
      squares.g5.classList.add('selected');
      status.textContent = 'Queen selected. Where can she trap the king?';
    } else if (squares.g5.classList.contains('selected')) {
      if (square !== 'g7') {
        status.textContent = 'Try again. Put the queen where the white king can protect her.';
        return;
      }
      solved = true;
      squares.g5.textContent = '';
      squares.g5.setAttribute('aria-label', 'g5');
      squares.g5.classList.remove('selected', 'white-piece');
      squares.g7.classList.add('white-piece', 'selected');
      squares.g7.textContent = '♕';
      squares.g7.setAttribute('aria-label', 'g7 White queen');
      status.textContent =
        'Qg7# · Checkmate! The king on f6 protects the queen, and both exits are covered.';
    } else status.textContent = 'Select the white queen on g5 first.';
  }
  for (let rank = 8; rank >= 1; rank--) {
    for (const file of 'abcdefgh') {
      const key = file + rank;
      const piece = pieces[key];
      const cell = element('button', piece?.[0] || '', 'square');
      cell.classList.toggle('dark', (file.charCodeAt(0) + rank) % 2 === 0);
      cell.classList.toggle('white-piece', Boolean(piece && key !== 'h8'));
      cell.setAttribute('aria-label', key + (piece ? ' ' + piece[1] : ''));
      if (rank === 1 || file === 'a') cell.append(element('b', file === 'a' ? key : file));
      cell.onclick = () => move(key);
      board.append(cell);
      squares[key] = cell;
    }
  }
  const reset = element('button', 'Reset board', 'reset-quest');
  reset.onclick = chess;
  quest.replaceChildren(
    element('p', 'I played chess at KV Bhandup. Here’s a little endgame to solve.'),
    board,
    status,
    reset,
  );
}
function sql() {
  $('#quest-title').textContent = 'SQL quick play';
  const code = element('code', 'SELECT COUNT(DISTINCT subject)\nFROM attendance;', 'sql-code');
  const options = element('div', '', 'answers');
  const feedback = element('p', 'Choose the result.', 'quest-status');
  feedback.setAttribute('role', 'status');
  for (const value of [2, 3, 4]) {
    const answer = element('button', String(value));
    answer.onclick = () => {
      for (const option of options.children)
        option.setAttribute('aria-pressed', String(option === answer));
      feedback.textContent =
        value === 2
          ? 'Correct! DISTINCT merges the two Maths rows and COUNT skips NULL.'
          : value === 3
            ? 'Nearly. COUNT(subject) skips NULL, and DISTINCT drops repeated subjects.'
            : 'That counts every row. Try counting each named subject just once.';
    };
    options.append(answer);
  }
  quest.replaceChildren(
    element(
      'p',
      'The subject column contains Maths, Physics, Maths and NULL. What does this query return?',
    ),
    code,
    options,
    feedback,
    externalLink(
      'My HackerRank SQL certificate ↗',
      'https://www.hackerrank.com/certificates/9cb828fe78dd',
      'quest-source',
    ),
  );
}
all('[data-quest]').forEach(
  (button) =>
    (button.onclick = () => {
      if (button.dataset.quest === 'chess') chess();
      else sql();
      $('#quest-dialog').showModal();
    }),
);
