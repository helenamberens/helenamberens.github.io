const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const byId = id => document.getElementById(id);
const message = byId('message');
const key = byId('key');
const columns = byId('columns');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let direction = 1;
let position = 0;
let steps = [];
let timer;
let trace;

function transform(input, keyword, sign) {
  if (!keyword) return [];
  return Array.from(input, (letter, i) => {
    const from = alphabet.indexOf(letter);
    const keyLetter = keyword[i % keyword.length];
    const shift = alphabet.indexOf(keyLetter) * sign;
    const to = (from + shift + 26) % 26;
    return { letter, from, keyLetter, shift, to, result: alphabet[to] };
  });
}

function point(index, radius = 104) {
  const angle = 2 * Math.PI * index / 26;
  return [Math.sin(angle) * radius, -Math.cos(angle) * radius];
}

function svg(name, attrs, parent) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', name);
  for (const [k, v] of Object.entries(attrs)) element.setAttribute(k, v);
  parent.append(element);
  return element;
}

const dial = Array.from(alphabet, (letter, index) => {
  const group = svg('g', { transform: 'translate(' + point(index, 140) + ')' }, byId('dial'));
  svg('circle', { r: 14 }, group);
  svg('text', { y: 5 }, group).textContent = letter;
  return group;
});

function render() {
  const step = steps[position];
  const trail = byId('trail');
  trace?.cancel();
  trail.setAttribute('d', '');
  dial.forEach(node => node.removeAttribute('class'));
  byId('counter').textContent = (step ? position + 1 : 0) + ' / ' + steps.length;
  for (const id of ['start', 'finish']) byId(id).style.display = step ? '' : 'none';
  for (const id of ['previous', 'next', 'play']) byId(id).disabled = steps.length < 2;
  if (!step) {
    for (const id of ['source', 'target', 'keytag', 'amount']) byId(id).textContent = '–';
    byId('explain').textContent = 'Enter a message and a key to begin.';
    return;
  }
  const { letter, from, keyLetter, shift, to, result } = step;
  byId('source').textContent = letter;
  byId('target').textContent = result;
  byId('keytag').textContent = 'KEY ' + keyLetter;
  const offset = Math.abs(shift);
  const delta = shift === 0 ? '0' : (shift > 0 ? '+' : '−') + offset;
  byId('amount').textContent = 'SHIFT ' + delta;
  byId('explain').textContent = keyLetter + ' = ' + offset + '   ·   ' + letter +
    (shift < 0 ? ' − ' : ' + ') + offset + ' → ' + result;
  dial[from].setAttribute('class', 'from');
  dial[to].setAttribute('class', shift ? 'to' : 'same');
  [...columns.children].forEach((button, i) => button.setAttribute('aria-pressed', i === position));

  for (const [id, index] of [['start', from], ['finish', to]]) {
    const [x, y] = point(index);
    byId(id).setAttribute('cx', x);
    byId(id).setAttribute('cy', y);
  }
  if (!shift) return;
  const large = offset > 13 ? 1 : 0;
  const clockwise = shift > 0 ? 1 : 0;
  trail.setAttribute('d', 'M' + point(from) + ' A104 104 0 ' + large + ' ' + clockwise + ' ' + point(to));
  if (!reduceMotion.matches && trail.animate) {
    trace = trail.animate([
      { strokeDasharray: '1', strokeDashoffset: 1 },
      { strokeDasharray: '1', strokeDashoffset: 0 }
    ], { duration: 470, easing: 'ease-out' });
  }
}

function stop() {
  clearInterval(timer);
  timer = undefined;
  byId('play').classList.remove('running');
  byId('play').setAttribute('aria-label', 'Play steps');
}

function select(index) {
  stop();
  position = (index + steps.length) % steps.length;
  render();
}

function refresh(startAt = 0) {
  stop();
  position = startAt;
  steps = transform(message.value, key.value, direction);
  byId('input-label').textContent = direction === 1 ? 'Message' : 'Ciphertext';
  byId('encrypt').setAttribute('aria-pressed', direction === 1);
  byId('decrypt').setAttribute('aria-pressed', direction === -1);
  columns.replaceChildren();
  steps.forEach((step, index) => {
    const button = document.createElement('button');
    button.setAttribute('aria-label', 'Letter ' + (index + 1) + ', ' + step.letter +
      ' with key ' + step.keyLetter + ' gives ' + step.result);
    for (const value of [step.letter, step.keyLetter, step.result]) {
      const span = document.createElement('span');
      span.textContent = value;
      button.append(span);
    }
    button.addEventListener('click', () => select(index));
    columns.append(button);
  });
  render();
}

for (const input of [message, key]) {
  input.addEventListener('input', () => {
    const clean = text => text.replace(/[^a-zA-Z]/g, '').toUpperCase();
    const caret = clean(input.value.slice(0, input.selectionStart)).length;
    input.value = clean(input.value);
    input.setSelectionRange(caret, caret);
    refresh();
  });
}

function setMode(sign) {
  if (direction === sign) return;
  if (steps.length) message.value = steps.map(step => step.result).join('');
  direction = sign;
  refresh(position);
}

byId('encrypt').addEventListener('click', () => setMode(1));
byId('decrypt').addEventListener('click', () => setMode(-1));
byId('previous').addEventListener('click', () => select(position - 1));
byId('next').addEventListener('click', () => select(position + 1));
byId('reset').addEventListener('click', () => {
  message.value = message.defaultValue;
  key.value = key.defaultValue;
  direction = 1;
  refresh();
});
byId('play').addEventListener('click', () => {
  if (timer) return stop();
  if (position === steps.length - 1) position = 0;
  byId('play').classList.add('running');
  byId('play').setAttribute('aria-label', 'Pause steps');
  render();
  timer = setInterval(() => {
    position++;
    render();
    if (position === steps.length - 1) stop();
  }, 1250);
});
document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
refresh();
