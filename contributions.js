(() => {
  'use strict';

  const profileUrl = 'https://github.com/SakkuruBhomic';
  const longDate = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
  });
  const shortDate = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'
  });
  const monthName = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' });
  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  function element(tag, className, text) {
    const node = document.createElement(tag);
    node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function githubLink(label) {
    const link = element('a', 'ghcal-link', label);
    link.href = profileUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return link;
  }

  function midnight(isoDate) {
    return new Date(isoDate + 'T00:00:00Z');
  }

  function counts(n) {
    return n + (n === 1 ? ' contribution' : ' contributions');
  }

  function addCalendar(root, snapshot) {
    const days = snapshot.days;
    if (!Array.isArray(days) || !days.length) throw new Error('Missing calendar days');

    const offset = midnight(days[0].date).getUTCDay();
    const columns = Math.ceil((offset + days.length) / 7);
    const frame = element('section', 'ghcal');
    frame.setAttribute('aria-labelledby', 'ghcal-title');

    const head = element('div', 'ghcal-head');
    const title = element('h3', 'ghcal-title', 'Contribution calendar');
    title.id = 'ghcal-title';
    const total = days.reduce((sum, day) => sum + day.count, 0);
    head.append(title, element('span', 'ghcal-total', counts(total)));
    const range = shortDate.format(midnight(snapshot.start)) + ' – ' + shortDate.format(midnight(snapshot.end));
    const interval = element('p', 'ghcal-period', range);

    const scroller = element('div', 'ghcal-scroll');
    const grid = element('div', 'ghcal-grid');
    grid.style.setProperty('--ghcal-weeks', String(columns));
    grid.setAttribute('role', 'group');
    grid.setAttribute('aria-label', 'Daily GitHub contributions');
    grid.setAttribute('aria-describedby', 'ghcal-help');

    [1, 3, 5].forEach(dayIndex => {
      const label = element('span', 'ghcal-weekday', weekdays[dayIndex]);
      label.style.gridRow = String(dayIndex + 2);
      label.style.gridColumn = '1';
      label.setAttribute('aria-hidden', 'true');
      grid.append(label);
    });

    const buttons = days.map((day, index) => {
      const date = midnight(day.date);
      const column = 2 + Math.floor((offset + index) / 7);
      if (index === 0 || date.getUTCDate() === 1) {
        const label = element('span', 'ghcal-month', monthName.format(date));
        label.style.gridColumn = String(column);
        label.setAttribute('aria-hidden', 'true');
        grid.append(label);
      }
      const button = element('button', 'ghcal-day ghcal-level-' + day.level);
      button.type = 'button';
      button.tabIndex = -1;
      button.style.gridRow = String(date.getUTCDay() + 2);
      button.style.gridColumn = String(column);
      const description = longDate.format(date) + ' · ' + counts(day.count);
      button.setAttribute('aria-label', description);
      button.title = description;
      grid.append(button);
      return button;
    });
    scroller.append(grid);

    const foot = element('div', 'ghcal-foot');
    const selected = element('span', 'ghcal-selected');
    const legend = element('span', 'ghcal-legend');
    legend.setAttribute('aria-hidden', 'true');
    legend.append(document.createTextNode('Less'));
    for (let level = 0; level <= 4; level++) {
      legend.append(element('i', 'ghcal-level-' + level));
    }
    legend.append(document.createTextNode('More'));
    foot.append(selected, legend);

    const help = element('p', 'ghcal-help', 'Choose a day or explore with the arrow keys. ');
    help.id = 'ghcal-help';
    help.append(githubLink('View on GitHub ↗'));
    frame.append(head, interval, scroller, foot, help);

    let current = 0;
    function choose(index) {
      buttons[current].tabIndex = -1;
      buttons[current].classList.remove('ghcal-active');
      current = index;
      buttons[index].tabIndex = 0;
      buttons[index].classList.add('ghcal-active');
      selected.textContent = buttons[index].getAttribute('aria-label');
    }
    const latestActive = days.map(day => day.count > 0).lastIndexOf(true);
    choose(latestActive >= 0 ? latestActive : days.length - 1);

    function chooseTarget(event) {
      const index = buttons.indexOf(event.target);
      if (index !== -1) choose(index);
    }
    grid.addEventListener('focusin', chooseTarget);
    grid.addEventListener('click', chooseTarget);
    grid.addEventListener('keydown', event => {
      const weekday = (offset + current) % 7;
      const moves = {
        ArrowLeft: current - 7, ArrowRight: current + 7,
        ArrowUp: weekday > 0 ? current - 1 : current,
        ArrowDown: weekday < 6 ? current + 1 : current,
        Home: 0, End: days.length - 1
      };
      if (!(event.key in moves)) return;
      event.preventDefault();
      buttons[Math.max(0, Math.min(days.length - 1, moves[event.key]))].focus();
    });
    root.replaceChildren(frame);
  }

  async function loadCalendar() {
    const root = document.getElementById('contributions');
    if (!root) return;
    try {
      const response = await fetch('assets/contributions.json');
      if (!response.ok) throw new Error('Calendar unavailable');
      addCalendar(root, await response.json());
    } catch {
      const message = element('p', 'ghcal-fallback', 'The local activity calendar is unavailable. ');
      message.append(githubLink('Open Bhomic’s GitHub profile ↗'));
      root.replaceChildren(message);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadCalendar, { once: true });
  } else {
    loadCalendar();
  }
})();
