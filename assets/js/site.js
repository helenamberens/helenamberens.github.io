const root = document.documentElement;
const header = document.querySelector('.masthead');
const menu = document.querySelector('.menu');
const nav = document.querySelector('nav');
const prefersStill = matchMedia('(prefers-reduced-motion: reduce)');

root.classList.add('js');
menu.hidden = false;

function showMenu(open) {
  header.classList.toggle('menu-open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}

menu.addEventListener('click', event => {
  const open = !header.classList.contains('menu-open');
  showMenu(open);
  if (open && event.detail === 0) nav.querySelector('a').focus({ preventScroll: true });
});

// Safari can blur a link before delivering the tap. Keep the menu in
// place until a link activates or focus actually moves outside the header.
function closeOutside(event) {
  if (header.classList.contains('menu-open') && !header.contains(event.target)) showMenu(false);
}
document.addEventListener('pointerdown', closeOutside);
document.addEventListener('focusin', closeOutside);
header.addEventListener('click', event => {
  if (event.target.closest('a')) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('menu-open')) {
    showMenu(false);
    menu.focus();
  }
});
matchMedia('(min-width: 761px)').addEventListener('change', () => showMenu(false));

const sections = Array.from(header.querySelectorAll('nav a, .contact-link'), link => ({
  link, section: document.querySelector(link.hash)
}));
function updateNavigation() {
  header.classList.toggle('scrolled', scrollY > 28);
  const atBottom = scrollY + innerHeight >= root.scrollHeight - 2;
  let active;
  for (const item of sections) {
    if (atBottom || item.section.getBoundingClientRect().top < innerHeight * .35) active = item;
  }
  for (const item of sections) {
    if (item === active) item.link.setAttribute('aria-current', 'location');
    else item.link.removeAttribute('aria-current');
  }
}

updateNavigation();
window.addEventListener('scroll', updateNavigation, { passive: true });
window.addEventListener('resize', updateNavigation);

// Each wedge of the painted flower unfolds around its own axis. Swap back to
// the single original image at the end so seams never show at rest.
function bloom(flower, delay = 0) {
  if (prefersStill.matches || flower.dataset.opening || !flower.naturalWidth) return;
  const count = flower.src.includes('cosmos') ? 8 : 5;
  const angle = 360 / count;
  const shell = document.createElement('span');
  shell.className = 'unfold';
  shell.setAttribute('aria-hidden', 'true');
  shell.style.width = flower.offsetWidth + 'px';
  shell.style.height = flower.offsetHeight + 'px';
  shell.style.left = flower.offsetLeft + 'px';
  shell.style.top = flower.offsetTop + 'px';
  flower.offsetParent.append(shell);
  flower.dataset.opening = 'true';
  flower.style.visibility = 'hidden';

  function point(degrees) {
    const radians = degrees * Math.PI / 180;
    return (50 + 90 * Math.sin(radians)) + '% ' + (50 - 90 * Math.cos(radians)) + '%';
  }

  const unfolding = [];
  for (let i = 0; i < count; i++) {
    const petal = document.createElement('span');
    const axis = i * angle;
    petal.style.backgroundImage = 'url("' + flower.src + '")';
    petal.style.clipPath = 'polygon(50% 50%, ' + point(axis - angle / 2 - 1) + ', ' + point(axis + angle / 2 + 1) + ')';
    shell.append(petal);
    const fold = (degrees, scale) =>
      'perspective(300px) rotate(' + axis + 'deg) rotateX(' + degrees + 'deg) rotate(' + -axis + 'deg) scale(' + scale + ')';
    const animation = petal.animate([
      { transform: fold(-86, .3), opacity: 0 },
      { transform: fold(-60, .75), opacity: 1, offset: .32 },
      { transform: fold(8, 1.02), offset: .82 },
      { transform: fold(0, 1) }
    ], { delay: delay + i * 52, duration: 1100, easing: 'ease-in-out', fill: 'both' });
    unfolding.push(animation.finished);
  }
  Promise.all(unfolding).then(() => {
    shell.remove();
    flower.style.visibility = '';
    delete flower.dataset.opening;
  });
}

if ('IntersectionObserver' in window && 'animate' in Element.prototype) {
  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        const flower = entry.target;
        const open = () => {
          if (flower.offsetParent) bloom(flower, flower.src.includes('forget-me-not') ? 200 : 0);
        };
        if (flower.complete) open();
        else flower.addEventListener('load', open, { once: true });
        visibility.unobserve(flower);
      }
    }
  });
  document.querySelectorAll('.bloom').forEach(flower => visibility.observe(flower));
}

// Native scrolling preserves touch swipes, trackpads and keyboard navigation.
const photos = document.querySelector('.photos');
const controls = document.querySelector('.gallery-controls');
const slides = Array.from(photos.children);
const thumbnails = controls.querySelector('.thumbnails');
const caption = controls.querySelector('[aria-live]');
const currentPhoto = () => Math.max(0, Math.min(slides.length - 1, Math.round(photos.scrollLeft / photos.clientWidth)));
function showPhoto(index) {
  const next = (index + slides.length) % slides.length;
  photos.scrollTo({ left: next * photos.clientWidth, behavior: prefersStill.matches ? 'instant' : 'smooth' });
}
slides.forEach((slide, index) => {
  const button = document.createElement('button');
  button.setAttribute('aria-label', 'Show photo ' + (index + 1) + ' of ' + slides.length + ', ' + slide.dataset.caption);
  const image = new Image();
  image.src = slide.src;
  image.alt = '';
  button.append(image);
  button.addEventListener('click', () => showPhoto(index));
  thumbnails.append(button);
});
function updatePhoto() {
  const index = currentPhoto();
  if (thumbnails.children[index].hasAttribute('aria-current')) return;
  thumbnails.querySelector('[aria-current]')?.removeAttribute('aria-current');
  thumbnails.children[index].setAttribute('aria-current', 'true');
  caption.textContent = slides[index].dataset.caption;
}
controls.firstElementChild.addEventListener('click', () => showPhoto(currentPhoto() - 1));
controls.lastElementChild.addEventListener('click', () => showPhoto(currentPhoto() + 1));
photos.addEventListener('scroll', updatePhoto);
updatePhoto();
controls.hidden = false;

// Each demo also works as a standalone link, including without a dialog.
const demo = document.querySelector('#demo');
const frame = demo.querySelector('iframe');
const closeDemo = () => demo.close();
for (const link of document.querySelectorAll('.launch')) {
  const title = link.querySelector('h3').textContent;
  link.setAttribute('aria-label', 'Try demo, ' + title);
  if (demo.showModal) link.setAttribute('aria-haspopup', 'dialog');
  link.addEventListener('click', event => {
    if (!demo.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    document.querySelector('#demo-title').textContent = title;
    demo.querySelector('a').href = link.href;
    frame.title = title + ' demo';
    frame.src = link.href;
    demo.showModal();
  });
}
frame.addEventListener('load', () => {
  // Keyboard events inside the frame do not bubble to the portfolio.
  frame.contentDocument?.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !event.defaultPrevented) closeDemo();
  });
});
demo.querySelector('button').addEventListener('click', closeDemo);
demo.addEventListener('click', event => {
  if (event.target === demo) closeDemo();
});
demo.addEventListener('close', () => frame.removeAttribute('src'));
