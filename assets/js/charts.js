function updateTrack(input) {
  const fraction = (input.valueAsNumber - input.min) / (input.max - input.min);
  input.style.setProperty('--fill', (100 * fraction) + '%');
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
