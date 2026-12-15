const $ = selector => document.querySelector(selector);
const repeat = (n, draw) => Array.from({length: n}, (_, i) => draw(i)).join('');
const rays = (n, path) => repeat(n, i => '<g transform="rotate(' + i * 360/n + ')">' + path + '</g>');
const stars = rays(8, '<path d="M0 -26V-33"/>');
const flowers = repeat(3, i => `<g transform="translate(${27 + i * 23} ${i === 1 ? 79 : 96})">
  <path d="M0 0Q0 30 ${50 - (27 + i * 23)} ${i === 1 ? 48 : 31}"/>
  ${rays(9, '<ellipse cy="-8" rx="3.5" ry="6" fill="currentColor"/>')}<circle r="4" fill="#913955"/></g>`);
const waves = repeat(5, i => `<path d="M12 ${105 + i*4} q10 -5 19 0t19 0t19 0t19 0"/>`);

// All illustrations are drawn in the same 100 × 145 coordinate space.
const catalog = [
  {
    id: 'pride', title: 'Pride and Prejudice', author: 'Jane Austen', lines: ['Pride and', 'Prejudice'],
    colors: ['#184c4c','#ffeab0'],
    synopsis: 'Elizabeth Bennet has strong opinions about Mr. Darcy. In a family of five sisters with uncertain futures, she must decide how much to trust her first impressions.',
    art: `<g transform="translate(50 89) rotate(22)">
      <path d="M0 40V-20"/>
      ${repeat(13, i => `<path d="M0 ${30-i*3}q-22 -8 -23 -28 M0 ${30-i*3}q22 -8 23 -28"/>`)}
      <ellipse cy="-13" rx="18" ry="24" fill="#3f8782"/><ellipse cy="-10" rx="13" ry="17" fill="currentColor"/>
      <circle cy="-9" r="8" fill="#22446a"/></g>`
  },
  {
    id: 'moby', title: 'Moby-Dick', author: 'Herman Melville', lines: ['Moby-Dick'],
    colors: ['#233b63','#f2e8ce'],
    synopsis: 'Ishmael takes a job aboard the Pequod. What begins as a whaling voyage becomes an obsession as Captain Ahab leads his crew in pursuit of a single white whale.',
    art: `<circle cx="51" cy="67" r="23" fill="#ee9576" stroke="none"/>
      <path fill="currentColor" d="M43 103Q44 88 30 87Q21 85 13 69Q34 77 39 76Q47 75 50 85Q59 72 73 74L88 69Q81 86 66 87Q56 88 57 103Q49 99 43 103Z"/>${waves}`
  },
  {
    id: 'women', title: 'Little Women', author: 'Louisa May Alcott', lines: ['Little','Women'],
    colors: ['#9b4156','#ffe2c6'],
    synopsis: 'Meg, Jo, Beth and Amy March grow up in Massachusetts during the Civil War. Their ambitions pull them in different directions, even as they keep finding their way back to one another.',
    art: flowers
  },
  {
    id: 'odyssey', title: 'The Odyssey', author: 'Homer', lines: ['The Odyssey'],
    colors: ['#553e81','#ffda91'],
    synopsis: 'After a decade of war, Odysseus faces another long journey across an unpredictable sea. In Ithaca, Penelope and Telemachus are fighting their own battle to protect their home.',
    art: `<g transform="translate(49 78)">${stars}</g><circle cx="49" cy="78" r="24"/>
      <path d="M47 97V49M16 91Q19 101 35 102H70Q81 101 85 89Q73 96 56 96H24Q21 91 16 91Z" fill="currentColor"/>
      <path d="M50 55Q63 61 76 89H50Q54 74 50 55ZM43 59Q29 75 24 88H43Z" fill="#e8b770"/>${waves}`
  },
  {
    id: 'garden', title: 'The Secret Garden', author: 'Frances Hodgson Burnett', lines: ['The Secret','Garden'],
    colors: ['#3e6950','#fff2b5'],
    synopsis: 'Newly arrived at a Yorkshire manor, Mary Lennox discovers a locked door in a garden wall. A robin, a buried key and two new friends help her uncover the story behind it.',
    art: `<g transform="translate(48 85) rotate(32)"><circle cy="-15" r="11" stroke-width="3"/><circle cy="-15" r="6"/>
      <path d="M0 -4V37M0 33H11V28H6M0 20H7" stroke-width="4"/></g>
      ${repeat(2, i => `<g transform="${i ? 'translate(100 0) scale(-1 1)' : ''}">
        <path d="M48 126Q-2 119 23 58"/>${repeat(6,j => `<ellipse cx="${18+Math.abs(j-2)*3}" cy="${66+j*10}" rx="8" ry="2.6" fill="#b9d49d" transform="rotate(${j*10 - 17} ${18+Math.abs(j-2)*3} ${66+j*10})"/>`)}</g>`)}`
  },
  {
    id: 'frank', title: 'Frankenstein', author: 'Mary Shelley', lines: ['Frankenstein'],
    colors: ['#232536','#93dfc9'],
    synopsis: 'Victor Frankenstein discovers how to give life to a body he has assembled. When he abandons his creation, both must reckon with the consequences of his experiment.',
    art: `<g transform="translate(50 82)">${repeat(9,i=>`<circle r="${9+i*3}" opacity=".55"/>`)}
      <path d="M11 -38L-18 4H-4L-13 40L18 -6H5Z" fill="currentColor"/></g>`
  },
  {
    id: 'alice', title: 'Alice in Wonderland', author: 'Lewis Carroll', lines: ['Alice in','Wonderland'],
    colors: ['#eab6bb','#562344'],
    synopsis: 'Alice follows a white rabbit underground. In a world where a tea party never ends and a courtroom is full of playing cards, even deciding who she is proves difficult.',
    art: `<g transform="translate(50 90) rotate(-15)">
      <rect x="-21" y="-30" width="42" height="60" rx="3" fill="#fff1db"/>
      <path d="M0 13Q-20 -2 -10 -8Q-4 -12 0 -5Q5 -13 11 -8Q19 -1 0 13" fill="#c73b55"/>
      <path d="M-15 -24v7m-3 -3h6M15 24v-7m-3 3h6"/></g>`
  },
  {
    id: 'time', title: 'The Time Machine', author: 'H. G. Wells', lines: ['The Time','Machine'],
    colors: ['#266482','#f6e3be'],
    synopsis: 'A Victorian inventor travels thousands of centuries into the future. The apparent peace of the world he finds there hides a disturbing divide.',
    art: `<g transform="translate(50 90)"><circle r="33"/><circle r="24"/>
      ${rays(12, '<path d="M0 -24V-30" stroke-width="1.5"/>')}
      <path d="M-10 -10L0 0L15 -12" stroke-width="2"/><ellipse rx="44" ry="9" transform="rotate(-31)"/></g>`
  },
  {
    id: 'heights', title: 'Wuthering Heights', author: 'Emily Brontë', lines: ['Wuthering','Heights'],
    colors: ['#5f4b68','#ffe1ca'],
    synopsis: 'A visitor to the Yorkshire moors hears a story of two households and a childhood bond between Catherine and Heathcliff whose consequences echo across generations.',
    art: `<circle cx="37" cy="74" r="17" fill="#e79c87"/>
      <path d="M9 99Q24 79 52 93T91 94M9 103Q30 80 60 99T91 94M9 110Q20 89 54 104T91 97M9 116Q56 85 91 113"/>
      <path d="M56 93V79L65 70L75 79V97Z" fill="currentColor"/><path stroke="#5f4b68" stroke-width="3" d="M65 93v-7"/>`
  },
  {
    id: 'gatsby', title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', lines: ['The Great','Gatsby'],
    colors: ['#20354a','#f8cb78'],
    synopsis: 'Nick Carraway moves to Long Island and befriends a neighbor famous for his extravagant parties. Behind the spectacle, Jay Gatsby is waiting for one particular guest.',
    art: `<g transform="translate(50 88)">${repeat(6,i=>`<path d="M0 -34L${7+i*5} 0L0 34L-${7+i*5} 0Z"/>`)}
      <circle r="8" fill="#84d9c5"/></g>`
  }
];

function cover(book) {
  const [paper, ink] = book.colors;
  return `<span class="cover"><svg aria-hidden="true" viewBox="0 0 100 145" color="${ink}">
    <rect width="100" height="145" fill="${paper}"/>
    <g stroke="currentColor" fill="none" stroke-width=".75" stroke-linecap="round">
      <rect x="7" y="5" width="88" height="135" rx="2" opacity=".67"/>
      <path d="M12 11H90M12 135H90" opacity=".6"/>${book.art}
    </g>
    <g font-family="Georgia,serif" font-size="13.6" fill="currentColor" text-anchor="middle">
      ${book.lines.map((line,i) => `<text x="51" y="${(book.lines.length === 1 ? 33 : 28)+i*14}"${line.length >= 11 ? ' textLength="78" lengthAdjust="spacingAndGlyphs"' : ''}>${line}</text>`).join('')}
      <text x="51" y="132" font-size="5.1" letter-spacing=".24">${book.author.toUpperCase()}</text>
    </g></svg></span>`;
}

const storageKey = 'helena-library-v1';
let session = {};
try {
  session = JSON.parse(localStorage.getItem(storageKey)) || {};
} catch { /* The embedded demo also works with storage disabled. */ }
const saved = new Set(Array.isArray(session.saved) ? session.saved : []);
const reviews = session.reviews || {};
let savedOnly = false;
let selected;

function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ saved: [...saved], reviews }));
    return true;
  } catch {
    return false;
  }
}

const bookmark = '<svg aria-hidden="true"><use href="#bookmark"/></svg>';
const normalize = value => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
function matches() {
  const words = normalize($('#query').value).split(/\s+/);
  const result = catalog.filter(book => {
    const index = normalize(book.title + ' ' + book.author);
    return (!savedOnly || saved.has(book.id)) && words.every(word => index.includes(word));
  });
  const sort = $('#sort').value;
  if (sort === 'title' || sort === 'author') result.sort((a,b) => a[sort].localeCompare(b[sort], 'en'));
  return result;
}

function render() {
  const books = matches();
  $('#count').textContent = saved.size;
  $('#saved').setAttribute('aria-pressed', savedOnly);
  $('#status').textContent = books.length + (savedOnly ? ' saved' : '') + (books.length === 1 ? ' book' : ' books');
  $('#books').innerHTML = books.map(book => `<li data-id="${book.id}">
    <button class="open">${cover(book)}
      <span class="caption">${book.title}</span>
      <span class="writer">${book.author}</span>
    </button>
    <button class="quick-save" aria-pressed="${saved.has(book.id)}" aria-label="Save ${book.title}">${bookmark}</button>
  </li>`).join('');
  $('#empty').hidden = books.length > 0;
  const noSaved = savedOnly && !saved.size;
  $('#empty h2').textContent = noSaved ? 'Your shelf is empty' : 'No books found';
  $('#empty p').textContent = noSaved ? 'Use a bookmark to save a book here.' : 'Try another author or title.';
}

function toggle(book) {
  if (saved.has(book.id)) saved.delete(book.id);
  else saved.add(book.id);
  persist();
  render();
}

function updateSaveButton() {
  const active = saved.has(selected.id);
  $('#save-book').setAttribute('aria-pressed', active);
  $('#save-book').innerHTML = bookmark + (active ? 'Remove from saved' : 'Save to shelf');
}

let listScroll = 0;
function openBook(book) {
  selected = book;
  listScroll = window.scrollY;
  $('#catalog').hidden = true;
  $('#details').hidden = false;
  $('#jacket').innerHTML = cover(book);
  $('#book-title').textContent = book.title;
  $('#author').textContent = book.author;
  $('#synopsis').textContent = book.synopsis;
  $('#review').value = reviews[book.id] || '';
  $('#feedback').textContent = 'Private to this browser';
  updateSaveButton();
  window.scrollTo(0, 0);
  $('#book-title').focus({ preventScroll: true });
}

$('#books').addEventListener('click', event => {
  const row = event.target.closest('li');
  if (!row) return;
  const book = catalog.find(item => item.id === row.dataset.id);
  if (event.target.closest('.quick-save')) {
    const position = Array.from($('#books').children).indexOf(row);
    toggle(book);
    const buttons = document.querySelectorAll('.quick-save');
    (buttons[position] || buttons[buttons.length-1] || $('#empty button')).focus({ preventScroll: true });
  } else if (event.target.closest('.open')) openBook(book);
});

$('#save-book').addEventListener('click', () => {
  toggle(selected);
  updateSaveButton();
});
$('#back').addEventListener('click', () => {
  $('#details').hidden = true;
  $('#catalog').hidden = false;
  window.scrollTo(0, listScroll);
  const origin = $('[data-id="' + selected.id + '"] .open');
  (origin || $('#saved')).focus({ preventScroll: Boolean(origin) });
});
$('#query').addEventListener('input', render);
$('#sort').addEventListener('change', render);
$('#saved').addEventListener('click', () => {
  savedOnly = !savedOnly;
  render();
});
$('#empty button').addEventListener('click', () => {
  savedOnly = false;
  $('#query').value = '';
  render();
  $('#query').focus();
});
$('#review').addEventListener('input', () => {
  $('#feedback').textContent = 'Unsaved changes';
});
$('form').addEventListener('submit', event => {
  event.preventDefault();
  const value = $('#review').value.trim();
  if (value) reviews[selected.id] = value;
  else delete reviews[selected.id];
  const stored = persist();
  $('#feedback').textContent = (value ? 'Saved' : 'Cleared') + (stored ? ' on this device' : ' for this visit');
});

render();
