// Standard bivariate Gaussian. The horizontal plane is fixed at ±3 standard
// deviations. Rescale the vertical axis to keep the full peak on screen.
const canvas = document.querySelector('#density');
const ctx = canvas.getContext('2d');
const rho = document.querySelector('#rho');
const coefficient = document.querySelector('#coefficient');

function updateTrack(input) {
  const fraction = (input.valueAsNumber - input.min) / (input.max - input.min);
  input.style.setProperty('--fill', (100 * fraction) + '%');
}

function drawDensity(r) {
  const variance = 1 - r * r;
  const peak = 1 / (2 * Math.PI * Math.sqrt(variance));
  const height = 320 + 105 * Math.abs(r);
  const project = (x, y, z = 0) => [600 + 107 * x + 67 * y, 484 + 42 * x - 55 * y - height * z];
  const curve = (x, y) => project(x, y, Math.exp(-(x*x - 2*r*x*y + y*y) / (2 * variance)));

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const gradient = ctx.createLinearGradient(180, 80, 995, 690);
  gradient.addColorStop(0, '#5626a7');
  gradient.addColorStop(.41, '#8355d2');
  gradient.addColorStop(.68, '#6362d3');
  gradient.addColorStop(1, '#388ec9');
  const tint = ctx.createLinearGradient(0, 80, 0, 722);
  tint.addColorStop(0, '#ceb9fc');
  tint.addColorStop(.58, '#e5e3ff');
  tint.addColorStop(1, '#e3f0ff');

  function line(points, color, width = 1.5, fill = null) {
    ctx.beginPath();
    for (const point of points) ctx.lineTo(...point);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  // Back-to-front strips cover hidden faces without a 3D dependency.
  const n = 56;
  let previous;
  for (let i = 0; i <= n; i++) {
    const row = Array.from({length: n + 1}, (_, j) => curve(-3 + i * 6/n, -3 + j * 6/n));
    if (previous) {
      line([...row, ...previous.slice().reverse()], tint, 1, tint);
      for (let j = 0; j <= n; j++) {
        line([previous[j], row[j]], gradient, j % 4 === 0 ? 2.25 : 1.15);
      }
      line(previous, gradient, i % 4 === 1 ? 2.35 : 1.35);
    }
    previous = row;
  }
  line(previous, gradient, 2);

  ctx.fillStyle = '#585576';
  ctx.font = '25px ui-monospace, monospace';
  ctx.textAlign = 'center';
  for (let t = -3; t <= 3; t++) {
    const [x1, y1] = project(t, -3);
    const [x2, y2] = project(3, t);
    line([[x1, y1], [x1 - 6, y1 + 6]], '#7568a0');
    line([[x2, y2], [x2 + 8, y2 + 4]], '#7568a0');
    ctx.fillText(t, x1 - 23, y1 + 35);
    ctx.fillText(t, x2 + 25, y2 + 31);
  }
  ctx.font = 'italic 38px Georgia, serif';
  ctx.fillText('x', 332, 741);
  ctx.fillText('y', 1040, 698);

  const [cx, cy] = project(0, 0, 1);
  ctx.setLineDash([5, 6]);
  line([[cx, cy], [cx + 62, cy - 46], [cx + 100, cy - 46]], '#645899', 2);
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(cx, cy, 8, 0, 2 * Math.PI);
  ctx.fillStyle = '#5829ad';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#fcfbff';
  ctx.stroke();
  ctx.font = '26px ui-monospace, monospace';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#453578';
  ctx.fillText('f(0,0) = ' + peak.toFixed(3), cx + 115, cy - 37);
  updateTrack(rho);
  coefficient.value = 'ρ = ' + r.toFixed(2);
  rho.setAttribute('aria-valuetext', r.toFixed(2) + ', peak density ' + peak.toFixed(3));
}

let introFrame;
function endIntro() {
  cancelAnimationFrame(introFrame);
}
rho.addEventListener('input', () => {
  endIntro();
  drawDensity(rho.valueAsNumber);
});
rho.addEventListener('focus', endIntro);
rho.addEventListener('pointerdown', endIntro);

// A single demonstration, interrupted immediately by interaction.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && !location.hash && rho.value === rho.defaultValue) {
  const start = performance.now();
  function demonstrate(time) {
    const progress = Math.min(1, Math.max(0, (time - start) / 1850));
    rho.value = (-0.11 - 0.66 * Math.cos(Math.PI * progress)).toFixed(2);
    drawDensity(rho.valueAsNumber);
    if (progress < 1) introFrame = requestAnimationFrame(demonstrate);
  }
  demonstrate(start);
} else {
  drawDensity(rho.valueAsNumber);
}

// HyDia, PoPETs 2025, Appendix C, Table 12. Membership test on 2^15 subjects.
// Keep unequal core counts at their actual x coordinates, not equal intervals.
const cores = [2, 4, 8, 16, 24, 32, 48];
const hydia = [26.8, 16.2, 11.9, 8.4, 7.5, 7.5, 6.6];
const hers = [67.3, 37.2, 21.8, 14.6, 11.3, 11.4, 11.0];
const plot = document.querySelector('#runtime');
const step = document.querySelector('#core-step');
const x = index => 46 + (cores[index] - 2) * 8.2;
const y = value => 150 - 1.94 * value;

function svgNode(tag, attrs, label = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const key in attrs) node.setAttribute(key, attrs[key]);
  node.textContent = label;
  plot.append(node);
  return node;
}

for (const time of [0, 20, 40, 60]) {
  svgNode('line', {x1: 42, x2: 430, y1: y(time), y2: y(time), stroke: '#cdcee3'});
  svgNode('text', {x: 33, y: y(time) + 4, 'text-anchor': 'end'}, time + 's');
}

cores.forEach((core, i) => svgNode('text', {x: x(i), y: 171, 'text-anchor': 'middle'}, core));
const cursor = svgNode('line', {y1: 11, y2: 151, stroke: '#726491', 'stroke-dasharray': '3 3'});
function drawSeries(values, color) {
  const points = values.map((v,i) => x(i) + ',' + y(v)).join(' ');
  svgNode('polyline', {points, stroke: color, 'stroke-width': 2.5});
  return values.map((v,i) => svgNode('circle', {
    cx: x(i), cy: y(v), r: 3.2, fill: color, stroke: 'white', 'stroke-width': 1.2
  }));
}
const dots = [drawSeries(hers, '#3379a3'), drawSeries(hydia, '#7147ba')];
function showTiming(index) {
  step.value = cores[index];
  updateTrack(step);
  const count = cores[index] + ' cores';
  document.querySelector('#cores').value = count;
  document.querySelector('#hydia').value = hydia[index].toFixed(1) + ' s';
  document.querySelector('#hers').value = hers[index].toFixed(1) + ' s';
  step.setAttribute('aria-valuetext', count + ', HyDia ' + hydia[index] + ' seconds, HERS ' + hers[index] + ' seconds');
  cursor.setAttribute('x1', x(index));
  cursor.setAttribute('x2', x(index));
  dots.forEach(row => row.forEach((dot,i) => dot.setAttribute('r', i === index ? 5.2 : 3.2)));
}

function selectPoint(event) {
  const bounds = plot.getBoundingClientRect();
  const position = (event.clientX - bounds.left) * 440 / bounds.width;
  const distances = cores.map((_, i) => Math.abs(position - x(i)));
  showTiming(distances.indexOf(Math.min(...distances)));
}
step.addEventListener('input', () => {
  const distances = cores.map(count => Math.abs(count - step.valueAsNumber));
  showTiming(distances.indexOf(Math.min(...distances)));
});
step.addEventListener('keydown', event => {
  const delta = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
  if (!delta) return;
  event.preventDefault();
  const index = cores.indexOf(step.valueAsNumber) + delta;
  showTiming(Math.max(0, Math.min(cores.length - 1, index)));
});
plot.addEventListener('pointermove', selectPoint);
plot.addEventListener('pointerdown', selectPoint);
showTiming(Math.max(0, cores.indexOf(step.valueAsNumber)));
document.querySelector('.benchmark').hidden = false;
