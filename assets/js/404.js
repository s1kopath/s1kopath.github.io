// The 404 page: offers the page that a mistyped address was probably meant for, brings Asad to the window of the 0
// and lights the windows of the digits. Without this file the page is complete, only still.

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(done => setTimeout(done, ms));

/* /projcts, /Projects or /projects/ were meant for a page that exists */

const pages = [
    { words: ['projects', 'work', 'portfolio'], name: 'Projects', href: '/projects', icon: 'layout-grid' },
    { words: ['prototypes'], name: 'Prototypes', href: '/prototypes', icon: 'flask-conical' },
    { words: ['contact', 'hire'], name: 'Contact', href: '/#contact', icon: 'message-square-text' },
];

// How many letters have to be added, removed or replaced to get from one word to the other
const steps = (from, to) => {
    let row = [...Array(to.length + 1).keys()];
    for (let i = 1; i <= from.length; i++) {
        const next = [i];
        for (let j = 1; j <= to.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (from[i - 1] !== to[j - 1]));
        row = next;
    }
    return row[to.length];
};

const typed = location.pathname.split('/').find(Boolean)?.toLowerCase().replace(/\.\w+$/, '') ?? '';
const meant = pages.find(({ words }) => words.some(word => steps(typed, word) <= (word.length > 6 ? 2 : 0)));

if (meant) {
    const actions = document.querySelector('.lost-actions'), [home, other] = actions.children;
    document.querySelector('.lost-text .lead').textContent = `Did you mean ${meant.name}?`;
    other.href = meant.href;
    other.lastChild.data = `Go to ${meant.name}`;
    other.querySelector('use').setAttribute('href', `/assets/icons/ui.svg#${meant.icon}`);
    other.classList.remove('btn-white');
    home.classList.add('btn-white');
    actions.prepend(other);
}

/* The lamps in the digits */

const towers = document.querySelector('.towers'), digits = [...towers.querySelectorAll('.tower')];

const copy = name => {
    const layer = document.createElement('div');
    layer.className = name;
    layer.ariaHidden = 'true';
    layer.append(...digits.map(digit => digit.cloneNode(true)));
    digits.at(-1).after(layer);
    return layer;
};

if (!calm && matchMedia('(hover: hover)').matches) copy('glow');
const wave = calm ? null : copy('wave');
wave?.addEventListener('animationend', () => wave.classList.remove('is-running'));

/* Asad in the 0 */

const zero = towers.querySelector('.zero'), says = towers.querySelector('.zero-says');
const lines = [says.textContent, 'I checked the metro too.', 'The homepage is still there.'];
let drawing, faceTimer, line = 0;

const face = (name, ms) => {
    clearTimeout(faceTimer);
    drawing.dataset.face = name;
    if (ms) faceTimer = setTimeout(() => face(''), ms);
};

const greet = async () => {
    wave.classList.add('is-running');
    if (drawing.classList.contains('is-waving')) return;
    drawing.classList.add('is-waving');
    await wait(2600);
    drawing.classList.remove('is-waving');
};

const blink = async () => {
    while (true) {
        await wait(2200 + Math.random() * 3800);
        if (document.hidden) continue;
        drawing.classList.add('is-blinking');
        await wait(130);
        drawing.classList.remove('is-blinking');
    }
};

// The eyes and the head turn towards the mouse, or towards the place a finger touched
const look = { x: 0, y: 0, toX: 0, toY: 0, frame: 0 };

const turn = () => {
    look.x += (look.toX - look.x) * .14;
    look.y += (look.toY - look.y) * .14;
    drawing.style.setProperty('--x', look.x.toFixed(3));
    drawing.style.setProperty('--y', look.y.toFixed(3));
    look.frame = Math.abs(look.toX - look.x) + Math.abs(look.toY - look.y) > .004 ? requestAnimationFrame(turn) : 0;
};

const follow = ({ clientX, clientY }) => {
    const box = zero.getBoundingClientRect();
    look.toX = Math.tanh((clientX - box.left - box.width / 2) / 260);
    look.toY = Math.tanh((clientY - box.top - box.height * .6) / 260);
    look.frame ||= requestAnimationFrame(turn);
};

const start = async () => {
    const answer = await fetch('/assets/images/asad.svg');
    if (!answer.ok) return;

    const asad = document.createElement('button');
    asad.type = 'button';
    asad.className = 'mascot-asad';
    asad.ariaLabel = 'Ask Asad where the page is';
    asad.innerHTML = await answer.text();
    drawing = asad.firstElementChild;
    drawing.setAttribute('aria-hidden', 'true');
    drawing.dataset.face = '';
    if (!calm) zero.dataset.pose = 'away';
    zero.replaceChildren(asad);

    asad.addEventListener('click', event => {
        event.stopPropagation(); // a touch on the city pauses it, a touch on Asad does not
        line = (line + 1) % lines.length;
        says.textContent = lines[line];
        face('happy', 1100);
        if (calm) return;
        greet();
        says.classList.remove('is-new');
        void says.offsetWidth; // starts the animation again
        says.classList.add('is-new');
    });

    if (calm) return;
    await wait(1250); // the digits are up by then
    zero.dataset.pose = 'up';
    await wait(450);
    greet();
    addEventListener('pointermove', follow, { passive: true });
    addEventListener('pointerdown', follow, { passive: true });
    blink();
};

start().catch(() => {}); // the picture in the page stays
