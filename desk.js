// Draw at the sprite's native resolution. The browser scales the finished frame.
(() => {
  const canvas = document.querySelector('#desk-art');
  const ctx = canvas.getContext('2d');
  const studio = document.querySelector('#studio');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const ink = '#241d35';
  const paper = '#fffae6';
  const cream = '#ffe6bb';
  const plum = '#68498d';
  const lilac = '#ae85ee';
  const purple = '#8961c7';
  const orange = '#ff963d';
  const ginger = '#e85a30';
  const rose = '#ff5485';
  const mint = '#6bf6c1';
  const white = '#fffef5';
  let expression = 0;
  let dx = 0,
    dy = 0;
  let sleeping = true;
  let wakeTimer;
  let frame = 0;
  let visible = true;

  function rect(x, y, width, height, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
  }

  // Integer scanlines keep diagonal edges and their outlines on the pixel grid.
  function shape(color, points, outline = 0) {
    const rows = [];
    const ys = points.map((p) => p[1]);
    for (let y = Math.min(...ys); y < Math.max(...ys); y++) {
      const edges = [];
      let [x0, y0] = points.at(-1);
      for (const [x1, y1] of points) {
        if (y0 > y !== y1 > y) {
          edges.push(Math.round(x0 + ((y - y0) * (x1 - x0)) / (y1 - y0)));
        }
        x0 = x1;
        y0 = y1;
      }
      edges.sort((a, b) => a - b);
      for (let i = 0; i < edges.length; i += 2) {
        rows.push([edges[i], y, edges[i + 1] - edges[i]]);
      }
    }
    if (outline) {
      for (const [x, y, w] of rows)
        rect(x - outline, y - outline, w + 2 * outline, 1 + 2 * outline, ink);
    }
    for (const [x, y, w] of rows) rect(x, y, w, 1, color);
  }
  function box(x, y, w, h, r, color, border = 0) {
    if (border) box(x - border, y - border, w + 2 * border, h + 2 * border, r + 1, ink);
    for (let i = 0; i < r; i++) {
      const cut = Math.round(r - Math.sqrt(r * r - (r - i - 0.25) ** 2));
      rect(x + cut, y + i, w - 2 * cut, 1, color);
      rect(x + cut, y + h - i - 1, w - 2 * cut, 1, color);
    }
    rect(x, y + r, w, h - 2 * r, color);
  }
  function heart(x, y, color) {
    rect(x + 1, y, 3, 1, color);
    rect(x + 6, y, 3, 1, color);
    rect(x, y + 1, 10, 3, color);
    rect(x + 4, y + 1, 2, 1, ink);
    for (let i = 1; i <= 4; i++) rect(x + i, y + 3 + i, 10 - i * 2, 1, color);
    rect(x + 1, y + 1, 2, 1, white);
  }
  function sparkle(x, y, size, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    shape(
      color,
      [
        [0, -6],
        [2, -2],
        [6, 0],
        [2, 2],
        [0, 6],
        [-2, 2],
        [-6, 0],
        [-2, -2],
      ],
      1,
    );
    ctx.restore();
  }

  function computer() {
    // Cast shadow and cables behind the desktop.
    box(15, 111, 176, 9, 5, '#35263730');
    box(34, 126, 124, 7, 4, '#35263730');
    for (const [x, y, w, h] of [
      [113, 109, 16, 6],
      [126, 113, 10, 3],
      [133, 115, 3, 6],
      [136, 118, 12, 3],
      [146, 116, 3, 5],
      [149, 116, 10, 3],
      [156, 116, 3, 7],
    ])
      rect(x, y, w, h, ink);
    box(59, 100, 82, 11, 2, plum, 2);
    box(49, 94, 99, 15, 2, lilac, 2);
    box(49, 94, 83, 15, 2, '#f6d9c4', 1);
    rect(50, 96, 81, 2, paper);
    rect(50, 106, 81, 2, '#c19baf');
    rect(136, 98, 9, 2, plum);
    rect(136, 102, 9, 2, plum);
    box(56, 100, 5, 3, 1, mint, 1);
    box(66, 100, 3, 3, 1, rose, 1);
    rect(95, 100, 30, 3, ink);
    rect(97, 100, 22, 1, plum);
    rect(119, 104, 6, 1, plum);
    // CRT shell, vents and bevel.
    box(52, 31, 94, 64, 5, purple, 2);
    box(54, 31, 92, 58, 5, lilac);
    rect(127, 31, 15, 3, '#dab4ff');
    for (let y = 46; y < 75; y += 4) rect(135, y, 7, 2, plum);
    box(50, 31, 82, 64, 5, '#cda7ac', 2);
    box(51, 31, 79, 61, 5, paper);
    rect(52, 37, 2, 48, white);
    rect(55, 32, 72, 2, white);
    box(56, 36, 70, 48, 5, '#bb95a6', 1);
    box(58, 38, 66, 44, 5, plum);
    box(60, 40, 62, 40, 5, '#273655', 1);
    box(61, 41, 60, 37, 5, '#192840');
    for (let y = 43; y < 78; y += 3) rect(64, y, 54, 1, '#233350');
    rect(64, 45, 2, 8, '#55617a');
    rect(66, 43, 8, 2, '#55617a');
    rect(67, 46, 4, 1, '#55617a');
    for (let x = 60; x < 82; x += 4) rect(x, 87, 2, 3, '#80647a');
    box(113, 87, 11, 3, 1, '#ffa53d', 1);
    rect(114, 87, 8, 1, '#ffda74');
    rect(107, 88, 3, 2, '#1f9e84');
  }

  function face(blink) {
    if (expression === 1) {
      heart(73, 54, rose);
      heart(98, 54, rose);
    } else if (expression === 2) {
      rect(70, 56, 42, 2, ink);
      for (const x of [70, 94]) {
        rect(x, 55, 18, 6, ink);
        rect(x + 2, 61, 14, 2, ink);
        for (let k = 0; k < 4; k++) {
          rect(x + 6 - k, 56 + k, 2, 1, mint);
          rect(x + 10 - k, 56 + k, 1, 1, mint);
        }
      }
    } else {
      for (const x of [76, 101]) {
        if (blink) rect(x + dx - 1, 60 + dy, 8, 2, mint);
        else {
          box(x + dx, 53 + dy, 6, 10, 2, mint);
          rect(x + dx + 1, 54 + dy, 2, 2, white);
        }
      }
    }
    rect(71, 65, 8, 3, rose);
    rect(104, 65, 8, 3, rose);
    rect(85, 63, 3, 3, mint);
    rect(88, 66, 6, 3, mint);
    rect(94, 63, 3, 3, mint);
  }

  function cat(wave) {
    // Tail curves over the side of the monitor.
    shape(
      orange,
      [
        [112, 20],
        [121, 20],
        [130, 24],
        [136, 30],
        [136, 44],
        [140, 48],
        [143, 45],
        [143, 41],
        [147, 41],
        [149, 43],
        [149, 49],
        [144, 54],
        [137, 54],
        [130, 47],
        [130, 34],
        [118, 29],
      ],
      2,
    );
    rect(131, 36, 5, 3, ginger);
    rect(132, 43, 4, 3, ginger);
    rect(137, 49, 3, 5, ginger);
    box(143, 41, 6, 6, 2, cream);
    const rise = sleeping ? wave : 2;
    box(78, 15 - rise, 47, 15 + rise, 10, orange, 2);
    box(88, 15 - rise, 29, 2, 1, '#ffc361');
    for (const x of [98, 106, 114]) {
      rect(x, 16 - rise, 3, 4, ginger);
      rect(x + 1, 20 - rise, 1, 2, ginger);
    }
    box(105, 25, 14, 5, 2, '#ffc36d');
    ctx.save();
    ctx.translate(0, sleeping ? 0 : -3);
    shape(
      orange,
      [
        [64, 20],
        [64, 10],
        [66, 9],
        [73, 15],
        [83, 15],
        [90, 9],
        [92, 10],
        [92, 20],
        [94, 23],
        [94, 26],
        [90, 30],
        [66, 30],
        [62, 26],
        [62, 22],
      ],
      2,
    );
    shape('#ff846e', [
      [66, 12],
      [71, 17],
      [66, 18],
    ]);
    shape('#ff846e', [
      [90, 12],
      [90, 18],
      [85, 17],
    ]);
    for (const x of [74, 78, 82]) rect(x, 15, 2, x === 78 ? 5 : 3, ginger);
    box(68, 25, 21, 5, 3, cream);
    for (const x of [68, 83]) {
      if (sleeping) {
        rect(x, 22, 2, 2, ink);
        rect(x + 2, 24, 4, 1, ink);
      } else {
        rect(x + 2, 20, 3, 5, ink);
        rect(x + 2, 20, 1, 2, white);
      }
    }
    rect(77, 24, 3, 2, ink);
    rect(76, 26, 2, 1, ink);
    rect(79, 26, 2, 1, ink);
    rect(65, 25, 3, 2, rose);
    rect(89, 25, 3, 2, rose);
    ctx.restore();
    for (const x of [62, 88]) {
      box(x, 28, 9, 5, 2, cream, 1);
      rect(x + 2, 31, 1, 2, '#d9947c');
      rect(x + 5, 31, 1, 2, '#d9947c');
    }
    if (sleeping) {
      for (const [x, y, s] of [
        [49, 17 - wave, 1],
        [40, 6 - wave, 1.5],
      ]) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(s, s);
        rect(0, 0, 7, 2, ink);
        rect(0, 6, 7, 2, ink);
        for (let i = 0; i < 4; i++) rect(4 - i, 2 + i, 2, 1, ink);
        ctx.restore();
      }
    }
  }

  function plant() {
    const leaves = [
      [
        [28, 90],
        [18, 72],
        [17, 60],
        [22, 59],
        [31, 70],
        [33, 89],
      ],
      [
        [31, 89],
        [28, 67],
        [34, 52],
        [39, 52],
        [41, 65],
        [35, 87],
      ],
      [
        [30, 89],
        [37, 72],
        [46, 65],
        [51, 65],
        [50, 76],
        [38, 89],
      ],
      [
        [25, 90],
        [14, 85],
        [8, 75],
        [8, 70],
        [17, 71],
        [25, 76],
        [31, 89],
      ],
      [
        [31, 89],
        [25, 80],
        [25, 70],
        [31, 71],
        [35, 78],
        [35, 89],
      ],
      [
        [34, 89],
        [40, 81],
        [49, 80],
        [48, 85],
        [41, 90],
      ],
    ];
    for (const [i, leaf] of leaves.entries()) shape(i % 2 ? '#4cce73' : '#209d68', leaf, 1);
    shape('#b9ed5f', [
      [31, 71],
      [30, 66],
      [34, 54],
      [37, 54],
    ]);
    shape('#b9ed5f', [
      [10, 72],
      [17, 73],
      [24, 80],
      [17, 76],
    ]);
    shape('#9ee555', [
      [26, 72],
      [29, 73],
      [33, 85],
    ]);
    shape(
      '#ff6d83',
      [
        [18, 92],
        [44, 92],
        [41, 111],
        [38, 113],
        [24, 113],
        [21, 110],
      ],
      2,
    );
    rect(22, 96, 3, 12, '#ffaf9a');
    rect(36, 96, 5, 14, '#e24169');
    rect(25, 111, 13, 2, '#dc3e66');
    box(16, 88, 30, 7, 1, '#ff8d92', 2);
    rect(18, 89, 24, 2, '#ffc093');
    rect(40, 91, 6, 4, '#df4466');
    for (const x of [27, 34]) rect(x, 101, 2, 3, ink);
    rect(30, 104, 3, 1, ink);
  }

  function accessories(phase) {
    // Keyboard and mouse
    shape(
      purple,
      [
        [55, 115],
        [127, 115],
        [135, 126],
        [135, 131],
        [46, 131],
        [46, 126],
      ],
      2,
    );
    shape(
      paper,
      [
        [56, 114],
        [126, 114],
        [135, 127],
        [46, 127],
      ],
      1,
    );
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 14; col++) {
        const x = 56 + col * 5 - row;
        const y = 116 + row * 3;
        if (row === 2 && col > 3 && col < 10) continue;
        rect(x, y, 4, 2, col === 13 ? rose : plum);
        rect(x, y, 4, 1, col === 13 ? '#ff9da1' : lilac);
      }
    }
    rect(74, 122, 29, 2, plum);
    rect(74, 122, 29, 1, lilac);
    box(146, 119, 18, 10, 4, lilac, 2);
    box(146, 119, 17, 7, 4, paper);
    rect(154, 119, 2, 4, ink);
    // Mug
    box(176, 91, 13, 16, 4, '#ffbb5f', 2);
    box(178, 94, 8, 10, 2, ink);
    box(180, 96, 4, 6, 1, cream);
    box(155, 88, 25, 25, 5, '#ff9952', 2);
    rect(155, 89, 20, 21, '#ffcee3');
    rect(157, 91, 3, 15, white);
    rect(175, 92, 5, 16, rose);
    box(155, 87, 25, 6, 3, paper, 1);
    box(158, 89, 19, 3, 2, '#8d483e');
    heart(163, 98, rose);
    for (let column = 0; column < 2; column++) {
      for (let i = 0; i < 13; i++) {
        const offset = Math.round(Math.sin((i + phase + column) * 0.5) * 1.4);
        rect(163 + column * 8 + offset, 82 - i - column * 4, 2, 1, white);
      }
    }
  }

  function render(ms) {
    const time = motion.matches ? 0 : ms;
    const wave = Math.round(Math.sin(time / 620));
    ctx.clearRect(0, 0, 204, 144);
    sparkle(21, 37 + wave, 1.5, white);
    sparkle(163, 55 - wave, 1, white);
    sparkle(191, 78 + wave, 1, rose);
    sparkle(34, 127 - wave, 1, white);
    sparkle(180, 128 + wave, 1, white);
    box(151, 10 + wave, 29, 20, 4, paper, 2);
    shape(
      paper,
      [
        [156, 30 + wave],
        [163, 30 + wave],
        [156, 36 + wave],
      ],
      2,
    );
    rect(155, 27 + wave, 10, 3, paper);
    ctx.save();
    ctx.translate(155, 12 + wave);
    ctx.scale(2, 2);
    heart(0, 0, expression === 2 ? '#8f5adf' : rose);
    ctx.restore();
    computer();
    face(time % 3600 > 3420);
    cat(wave);
    plant();
    accessories(time / 180);
  }
  function update() {
    clearInterval(frame);
    render(performance.now());
    if (visible && !motion.matches && !document.hidden) {
      frame = setInterval(() => render(performance.now()), 100);
    }
  }
  studio.addEventListener('click', () => {
    expression = (expression + 1) % 3;
    sleeping = false;
    clearTimeout(wakeTimer);
    wakeTimer = setTimeout(() => {
      sleeping = true;
      render(performance.now());
    }, 2800);
    document.querySelector('#reaction').textContent = [
      'Happy smile!',
      'Heart eyes!',
      'Sunglasses on!',
    ][expression];
    if (!motion.matches)
      canvas.animate(
        [
          { transform: 'translateY(0)' },
          { transform: 'translateY(-7px)' },
          { transform: 'translateY(0)' },
        ],
        { duration: 320, easing: 'ease-out' },
      );
    render(performance.now());
  });
  studio.closest('.world').addEventListener('pointermove', (event) => {
    if (motion.matches || event.pointerType === 'touch') return;
    const bounds = canvas.getBoundingClientRect();
    dx = Math.round(
      Math.max(-3, Math.min(3, (event.clientX - bounds.left - bounds.width * 0.45) / 40)),
    );
    dy = Math.round(
      Math.max(-2, Math.min(2, (event.clientY - bounds.top - bounds.height * 0.42) / 40)),
    );
  });
  studio.closest('.world').addEventListener('pointerleave', () => {
    dx = dy = 0;
  });
  motion.addEventListener('change', update);
  document.addEventListener('visibilitychange', update);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(studio);
  update();
})();
