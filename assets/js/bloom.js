// Each petal is a curved surface traced from the center out to its edge.
// The flower opens and turns in 3D before projection onto the canvas.
(() => {
  const canvas = document.querySelector('#flower');
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const {PI, sin, cos} = Math;
  const turns = 2 * PI;
  const lightInk = ['#6046bb', '#8a53cf', '#6372df', '#4197d8'];
  const darkInk = ['#bca2ff', '#df9bff', '#96aaff', '#74d7ff'];
  let currentTime = .3;
  const target = {x: 0, y: 0};
  const duration = 4500;
  let xTilt = 0, yTilt = 0, start = 0, lastFrame = 0;
  let visible = !('IntersectionObserver' in window), frame = null;

  function point(x, y, radius, color) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, turns);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function draw(time) {
    currentTime = time;
    const dark = document.documentElement.dataset.theme === 'dark';
    const ink = dark ? darkInk : lightInk;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(580, 534 + sin(time * .9) * 9);
    const spin = time * .095;
    const tilt = .52 + .12 * sin(time * .68) + yTilt * .35;
    const yaw = .12 + .09 * cos(time * .7) + xTilt * .34;
    const bx = cos(yaw), bz = sin(yaw), cy = cos(tilt), cz = sin(tilt);
    const spread = .5 + .5 * sin(time * 1.04 + .6);
    const project = (x, y, z) => {
      const depth = z * bx - x * bz;
      const scale = 2100 / (2160 - depth * cy - y * cz);
      return [(x * bx + z * bz) * scale, (y * cy - depth * cz) * scale];
    };

    // Light orbital paths and a few travelling points behind the flower.
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 3; i++) {
      const phase = time * .12 + i * 1.9;
      ctx.save();
      ctx.rotate(phase);
      ctx.beginPath();
      ctx.ellipse(0, 0, 511, 254 + 89 * i, 0, 0, turns);
      ctx.strokeStyle = dark ? '#b4acff60' : '#7767c64a';
      ctx.stroke();
      for (let j = 0; j < 4; j++) {
        const a = j * 1.54 - phase * 2.7;
        point(511 * cos(a), (254 + 89 * i) * sin(a), j % 2 ? 4 : 6, ink[(j + i) % ink.length] + 'ab');
      }
      ctx.restore();
    }
    for (let i = 0; i < 95; i++) {
      const a = i * 2.39 + time * (.05 + i % 3 * .035);
      const r = 360 + 174 * cos(i * 4.7 + time * .34);
      point(r * cos(a), .9 * r * sin(a), 1.3 + (i % 4) * .67, ink[i % 4] + '83');
    }

    for (let layer = 0; layer < 3; layer++) {
      const count = [7, 6, 5][layer];
      const petals = Array.from({length: count}, (_, i) => i * turns / count + spin + layer * .48 + .12 * sin(time * .6 + layer));
      petals.sort((a, b) => sin(a) - sin(b));
      petals.forEach((a,i) => {
        const phase = time * 1.1 + a * 2 + layer;
        const open = .86 + .14 * spread + .035 * sin(phase);
        const length = [458, 337, 199][layer] * open;
        const ca = cos(a), sa = sin(a);
        const color = ink[(Math.round((a - spin - layer * .48) * count / turns) + layer) % 4];
        const curve = (u, v) => {
          const r = length * (.035 + .98 * u + .04 * cos(v * PI/2) * sin(PI*u));
          const across = length * (.39 + layer * .035) * Math.pow(Math.max(0,sin(PI*u)), .52) * (v + .24 * u) + length * .22 * u*u;
          const z = length * ((.11 + .055 * layer) * sin(PI*u) +
            (.18 + layer * .17 + .16 * (1 - spread)) * u*u +
            (.25 * v*v - .14 + .105 * sin(phase + v)) * sin(PI*u) + .14 * v * sin(PI*u));
          return project(ca*r - sa*across, sa*r + ca*across, z);
        };
        const end = curve(1,0);
        const paint = ctx.createLinearGradient(0,0,...end);
        paint.addColorStop(0, dark ? '#6043c98c' : '#5840be8c');
        paint.addColorStop(.6, color + '3a');
        paint.addColorStop(1, dark ? color + '10' : '#ffffff48');
        ctx.beginPath();
        for (let j = 0; j <= 42; j++) ctx.lineTo(...curve(j/42, -1));
        for (let j = 42; j >= 0; j--) ctx.lineTo(...curve(j/42, 1));
        ctx.fillStyle = paint;
        ctx.fill();

        ctx.beginPath();
        for (let j = 0; j <= 26; j++) {
          ctx.moveTo(0, 0);
          for (let k = 0; k <= 32; k++) ctx.lineTo(...curve(k/32, j/13 - 1));
        }
        ctx.lineWidth = 1.28;
        ctx.strokeStyle = color + 'b2';
        ctx.stroke();
        for (let j = 1; j < 14; j++) {
          const u = (j + .42 * sin(time * 2 + i)) / 14;
          point(...curve(u, .83 * sin(j * 72)), 2.35, '#ffffffd9');
        }
      });
    }

    for (let i = 0; i < 124; i++) {
      const a = i * 2.39996 - spin;
      const r = Math.sqrt(i) * (5.8 + .9 * spread);
      const pos = project(cos(a)*r, sin(a)*r, 55 - r*.46 + 6 * cos(3*a + time));
      point(...pos, 3.6 + (i % 3) * .8, i % 4 === 0 ? '#b5d9ff' : '#fff7eb');
    }
    ctx.restore();
  }

  function requestFrame() {
    if (frame === null && visible && !document.hidden && !reduced.matches) {
      frame = requestAnimationFrame(animate);
    }
  }

  // Open once on entry, then render only while following the pointer.
  function animate(now) {
    frame = null;
    if (now - lastFrame < 32) return requestFrame();
    lastFrame = now;
    const progress = Math.min(1, (now - start) / duration);
    xTilt += (target.x - xTilt) * .15;
    yTilt += (target.y - yTilt) * .15;
    draw(.3 - 3.6 * (1 - progress) ** 2);
    if (progress < 1 || Math.abs(target.x - xTilt) + Math.abs(target.y - yTilt) > .001) requestFrame();
  }

  function update() {
    cancelAnimationFrame(frame);
    frame = null;
    xTilt = yTilt = target.x = target.y = 0;
    if (reduced.matches) draw(.3);
    requestFrame();
  }
  canvas.addEventListener('pointermove', event => {
    if (reduced.matches || event.pointerType === 'touch') return;
    target.x = 2 * event.offsetX / canvas.clientWidth - 1;
    target.y = 2 * event.offsetY / canvas.clientHeight - 1;
    requestFrame();
  });
  canvas.addEventListener('pointerleave', () => {
    target.x = target.y = 0;
    requestFrame();
  });
  reduced.addEventListener('change', update);
  document.addEventListener('themechange', () => draw(currentTime));
  document.addEventListener('visibilitychange', update);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start = performance.now();
      update();
    }).observe(canvas);
  }
  start = performance.now();
  update();
})();
