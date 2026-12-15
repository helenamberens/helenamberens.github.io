// Each signed integer is a literal. For example, [1, -2] means A or not B.
const nameOf = literal => 'ABCD'[Math.abs(literal) - 1];
const setting = value => value === undefined ? '?' : value ? 'on' : 'off';
const describe = literal => nameOf(literal) + ' ' + setting(literal > 0);

function truth(literal, values) {
  const value = values[Math.abs(literal) - 1];
  return value === undefined ? undefined : value === (literal > 0);
}

function dpll(clauses) {
  const steps = [];
  function visit(values, message) {
    steps.push({ values, message });
    const pending = [];
    for (const [index, clause] of clauses.entries()) {
      if (clause.some(literal => truth(literal, values))) continue;
      const unknowns = clause.filter(literal => truth(literal, values) === undefined);
      if (!unknowns.length) {
        steps.push({ values, message: 'Both conditions in clause ' + (index + 1) + ' are false. Backtrack to the last decision.' });
        return null;
      }
      pending.push({ number: index + 1, unknowns });
    }
    if (!pending.length) return values.map(value => value ?? false);

    function assign(literal, reason) {
      const next = values.slice();
      next[Math.abs(literal) - 1] = literal > 0;
      return visit(next, reason);
    }

    // Unit propagation before guessing. A contradiction returns to the
    // nearest branch with an unexplored alternative.
    const unit = pending.find(row => row.unknowns.length === 1);
    if (unit) {
      const [literal] = unit.unknowns;
      return assign(literal, 'Clause ' + unit.number + ' has only one option left. Set ' + describe(literal) + '.');
    }
    const literal = pending[0].unknowns[0];
    return assign(literal, 'Try ' + describe(literal) + ' and see what it forces.')
      || assign(-literal, 'Try the other branch. Set ' + describe(-literal) + '.');
  }
  const solution = visit(Array(4).fill(undefined), 'Start with every switch undecided. A question mark means either setting is still possible.');
  return { solution, steps };
}

function puzzle(index) {
  const [a, b, c, d] = [[1, 2, 3, 4], [3, -1, 4, -2], [-4, 3, 2, 1], [2, 4, -1, 3]][index % 4];
  return [[a,b], [-a,c], [-a,-c], [-b,d], [-d,c]];
}

const inputs = document.querySelector('#inputs');
const wires = document.querySelectorAll('.traces path');
const rows = document.querySelector('#rows');
const solve = document.querySelector('#solve');
const actions = document.querySelector('#actions');
const walkthrough = document.querySelector('#walkthrough');
const advance = document.querySelector('#advance');
const auto = document.querySelector('#auto');
const count = document.querySelector('#count');
const title = document.querySelector('#title');
const explanation = document.querySelector('#explanation');
let index = 0;
let clauses;
let trace;
let position;
let timer;
let values;

function render(nextValues, heading, copy) {
  values = nextValues;
  values.forEach((value, i) => {
    const button = inputs.children[i];
    button.className = value === undefined ? 'unknown' : setting(value);
    button.setAttribute('aria-pressed', value === undefined ? 'mixed' : String(value));
    button.querySelector('.state').textContent = setting(value);
    wires[i].classList.toggle('lit', value === true);
  });
  document.querySelector('#bits').textContent = values.map(v => v === undefined ? '?' : Number(v)).join('');

  let satisfied = 0;
  clauses.forEach((clause, i) => {
    const results = clause.map(literal => truth(literal, values));
    const row = rows.children[i];
    const status = row.querySelector('.indicator');
    const ok = results.includes(true);
    const unresolved = !ok && results.includes(undefined);
    if (ok) satisfied++;
    row.querySelectorAll('.clause').forEach((term, j) => term.classList.toggle('true', results[j] === true));
    status.className = 'indicator ' + (ok ? 'good' : unresolved ? '' : 'bad');
    status.textContent = ok ? '✓' : unresolved ? '?' : '×';
    status.setAttribute('aria-label', ok ? 'Satisfied' : unresolved ? 'Undecided' : 'Unsatisfied');
  });

  const complete = satisfied === clauses.length;
  count.textContent = satisfied + ' of ' + clauses.length + ' satisfied';
  title.textContent = heading || (complete ? 'Solved!' : 'How DPLL works');
  explanation.textContent = copy || (complete
    ? 'Every clause has at least one true condition. You found a satisfying assignment. Try a new puzzle or replay the solver.'
    : 'DPLL tries a switch setting, follows any forced choices and backtracks if two clauses disagree.');
}

function stopAuto() {
  clearInterval(timer);
  timer = undefined;
  auto.setAttribute('aria-pressed', 'false');
}

function stop() {
  stopAuto();
  const returnFocus = walkthrough.contains(document.activeElement);
  walkthrough.hidden = true;
  actions.hidden = false;
  if (returnFocus) solve.focus({ preventScroll: true });
}

function reset() {
  stop();
  clauses = puzzle(index);
  rows.innerHTML = clauses.map(clause => '<li>' + clause.map(literal =>
    '<span class="clause"><b>' + nameOf(literal) + '</b> ' + setting(literal > 0) + '</span>'
  ).join('<span class="or">or</span>') + '<span class="indicator" role="img"></span></li>').join('');
  const solution = dpll(clauses).solution;
  const initial = solution.slice();
  for (const literal of [clauses[0][0], clauses[0][1], clauses[1][1]]) {
    const i = Math.abs(literal) - 1;
    initial[i] = !solution[i];
  }
  render(initial);
}

for (let i = 0; i < 4; i++) {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', 'Switch ' + nameOf(i + 1));
  button.innerHTML = '<span class="name">' + nameOf(i + 1) + '</span><span class="track"></span><span class="state"></span>';
  button.addEventListener('click', () => {
    stop();
    const next = values.map(value => value ?? false);
    next[i] = !next[i];
    render(next);
  });
  inputs.append(button);
}

function finish() {
  stop();
  const first = clauses[0][0];
  render(trace.solution, 'Solved by DPLL', describe(first) + ' forces contradictory settings for ' + nameOf(clauses[1][1])
    + '. With ' + describe(-first) + ', the other three choices are forced.');
}

function showStep(i) {
  if (i === trace.steps.length) return finish();
  position = i;
  const step = trace.steps[i];
  advance.textContent = i === trace.steps.length - 1 ? 'Finish' : 'Next step';
  document.querySelector('#previous').disabled = i === 0;
  render(step.values, 'DPLL · Step ' + (i + 1) + ' of ' + trace.steps.length, step.message);
}

solve.addEventListener('click', () => {
  trace = dpll(clauses);
  actions.hidden = true;
  walkthrough.hidden = false;
  showStep(0);
  advance.focus({ preventScroll: true });
  const notes = document.querySelector('aside');
  if (notes.getBoundingClientRect().bottom > innerHeight) {
    window.scrollTo(0, document.querySelector('.board').offsetTop - 8);
  }
});

document.querySelector('#previous').addEventListener('click', () => {
  stopAuto();
  showStep(position - 1);
  if (position === 0) advance.focus({ preventScroll: true });
});
advance.addEventListener('click', () => {
  stopAuto();
  showStep(position + 1);
});
auto.addEventListener('click', () => {
  if (timer !== undefined) return stopAuto();
  auto.setAttribute('aria-pressed', 'true');
  timer = setInterval(() => showStep(position + 1), 4000);
});
document.addEventListener('visibilitychange', () => { if (document.hidden) stopAuto(); });
document.querySelector('#answer').addEventListener('click', finish);
document.querySelector('#reset').addEventListener('click', reset);
document.querySelector('#next').addEventListener('click', () => { index++; reset(); });
reset();
