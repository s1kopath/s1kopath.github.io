// Asad as a cartoon in the corner of the homepage. He comes up, waves and says hi once the visitor has scrolled past the hero, his eyes follow the mouse,
// and a click opens a few questions that he answers; the "Ask me" button on his shirt says so. The cross beside his head
// sends him away until the next visit (sessionStorage: asad-hidden, which ends with the tab). The drawing is assets/images/asad.svg; src/mascot.css moves its parts.
// The answers repeat what the page says, so change them together with the page.

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(done => setTimeout(done, ms));
const icon = name => `<svg class="icon icon-${name}" aria-hidden="true"><use href="/assets/icons/ui.svg#${name}"/></svg>`;
const cross = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
const time = () => new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Dhaka', hour: 'numeric', minute: '2-digit' }).format();
const whatsapp = document.querySelector('a[href^="https://wa.me/"]')?.href;

const answers = [
    { ask: 'What can you build?', icon: 'laptop', say: () => 'Online stores, booking platforms, inventory systems and custom business tools.', link: ['#work', 'briefcase', 'See selected work'] },
    { ask: 'What does it cost?', icon: 'wallet', say: () => 'It depends on the scope. Send me a short description, and I will suggest a fixed price or a rate that fits the work.', link: [whatsapp ?? '#contact', whatsapp ? 'whatsapp' : 'message-square-text', whatsapp ? 'Message on WhatsApp' : 'Describe your project'] },
    { ask: 'When will you reply?', icon: 'clock-3', say: () => `Within 24 hours, wherever you are. It is ${time()} here in Dhaka.`, link: ['#contact', 'message-square-text', 'Contact me'] },
];

const link = ([href, name, words]) => `<a class="link" href="${href}"${href.startsWith('#') ? '' : ' target="_blank" rel="noopener noreferrer"'} data-goatcounter-click="mascot-${name}" hidden>${icon(name)}${words}${href.startsWith('#') ? '' : '<span class="sr-only"> (opens in a new tab)</span>'}</a>`;

const mascot = document.createElement('aside');
mascot.className = 'mascot';
mascot.dataset.pose = 'away';
mascot.setAttribute('aria-label', 'Asad, drawn as a cartoon');
mascot.innerHTML = `
    <button type="button" class="mascot-asad" aria-expanded="false" aria-controls="mascot-talk" aria-label="Ask me a question"></button>
    <button type="button" class="mascot-bye" aria-label="Hide Asad" title="Hide Asad">${cross}</button>
    <div class="mascot-talk" id="mascot-talk" hidden>
        <p class="mascot-says" aria-live="polite"></p>
        ${answers.map(answer => link(answer.link)).join('')}
        <div class="mascot-asks">${answers.map(answer => `<button type="button">${icon(answer.icon)}${answer.ask}</button>`).join('')}</div>
        <button type="button" class="mascot-close" aria-label="Close">${cross}</button>
    </div>`;

const [asad, bye, talk, says, asks, close] = ['.mascot-asad', '.mascot-bye', '.mascot-talk', '.mascot-says', '.mascot-asks', '.mascot-close'].map(name => mascot.querySelector(name));
const links = [...talk.querySelectorAll('a')], buttons = [...asks.children];
const narrow = matchMedia('(width < 48rem)');
const gone = new AbortController(); // the visitor has sent him away

/* His face */

let drawing, faceTimer, talkTimer;

const face = (name, ms) => {
    clearTimeout(faceTimer);
    drawing.dataset.face = name;
    if (ms) faceTimer = setTimeout(() => face(''), ms);
};

const wave = async () => {
    if (drawing.classList.contains('is-waving')) return;
    drawing.classList.add('is-waving');
    await wait(2600);
    drawing.classList.remove('is-waving');
};

// The mouth moves for about as long as the words take to say
const speak = words => {
    says.textContent = words;
    if (calm) return;
    clearInterval(talkTimer);
    let turns = Math.min(Math.round(words.length / 5), 16);
    talkTimer = setInterval(() => {
        face(turns % 2 ? 'talk' : '');
        if (--turns < 0) { clearInterval(talkTimer); face(''); }
    }, 120);
};

const blink = async () => {
    while (!gone.signal.aborted) {
        await wait(2200 + Math.random() * 3800);
        if (document.hidden || mascot.dataset.pose === 'away') continue;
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

const follow = event => {
    const box = asad.getBoundingClientRect(), far = (from, reach) => Math.tanh(from / reach);
    look.toX = far(event.clientX - box.left - box.width * .42, 260);
    look.toY = far(event.clientY - box.top - box.height * .45, 260);
    look.frame ||= requestAnimationFrame(turn);
};

/* What he says */

let greeting; // the timer of the first hello, while that is on the screen
let ending = false; // a part of the page where he steps aside is on the screen
let met = false; // he has said hi, or the visitor has clicked him
let metAt = 0; // how far down the page he said hi

const pose = () => {
    const open = !talk.hidden;
    const away = ending && !open;
    mascot.dataset.pose = away ? 'away' : 'up';
    // On phones he is a small round picture once the page moves, so he covers less of it
    if (!away) mascot.classList.toggle('is-small', !open && narrow.matches && scrollY > 60);
    asad.inert = bye.inert = away;
    bye.hidden = asad.getAttribute('aria-expanded') === 'true'; // the open questions have their own cross
};

const show = (words, asking) => {
    clearTimeout(greeting);
    greeting = 0;
    links.forEach(each => { each.hidden = true; });
    buttons.forEach(each => { each.hidden = false; });
    asks.hidden = !asking;
    talk.classList.toggle('is-hello', !asking);
    talk.hidden = false;
    asad.setAttribute('aria-expanded', String(asking));
    speak(words);
    pose();
};

const hush = () => {
    if (talk.hidden) return;
    const held = talk.contains(document.activeElement);
    clearTimeout(greeting);
    clearInterval(talkTimer);
    greeting = 0;
    talk.hidden = true;
    asad.setAttribute('aria-expanded', 'false');
    face('');
    pose();
    if (held && !asad.inert) asad.focus({ preventScroll: true });
};

// His words would cover the end of the moving list in the hero, so he waits until that is off the screen
const pastHero = () => scrollY > innerHeight * .85;

let waiting = false;
const greet = async () => {
    if (met || waiting || ending || !pastHero()) return;
    waiting = true;
    await wait(500);
    waiting = false;
    if (met || !talk.hidden || ending || !pastHero() || gone.signal.aborted) return; // the visitor was faster, or has moved on
    met = true;
    metAt = scrollY;
    if (!calm) wave();
    show(`Hi, I’m Asad. ${matchMedia('(hover: hover)').matches ? 'Click' : 'Tap'} me if you have a question.`, false);
    const leave = () => { if (greeting) mascot.matches(':hover') ? greeting = setTimeout(leave, 2000) : hush(); };
    greeting = setTimeout(leave, 8000);
    try { sessionStorage.setItem('asad-said-hi', '1'); } catch { /* he says hi again on the next page */ }
};

asad.addEventListener('click', () => {
    met = true;
    if (!talk.hidden && !greeting) {
        hush();
        return face('wink', 700);
    }
    show('What would you like to know?', true);
    if (!calm) { clearInterval(talkTimer); face('happy', 1100); }
});

asks.addEventListener('click', event => {
    const button = event.target.closest('button'), i = buttons.indexOf(button);
    if (i < 0) return;
    show(answers[i].say(), true);
    links[i].hidden = false;
    button.hidden = true;
    links[i].focus({ preventScroll: true });
});

close.addEventListener('click', hush);
bye.addEventListener('click', async () => {
    try { sessionStorage.setItem('asad-hidden', '1'); } catch { /* then he is only gone from this page */ }
    hush();
    gone.abort();
    asad.inert = bye.inert = true;
    mascot.dataset.pose = 'away';
    await wait(calm ? 0 : 600);
    mascot.remove();
});
links.forEach(each => each.addEventListener('click', hush));
mascot.addEventListener('keydown', event => { if (event.key === 'Escape') hush(); });

/* He comes in */

const start = async () => {
    try {
        localStorage.removeItem('asad-hidden'); // the cross used to hide him for good
        if (sessionStorage.getItem('asad-hidden') === '1') return;
    } catch { /* nothing is remembered here, so he comes */ }
    const answer = await fetch('/assets/images/asad.svg');
    if (!answer.ok) return;
    asad.innerHTML = `<span class="mascot-pic">${await answer.text()}</span><span class="mascot-cue">${icon('message-square-text')}<span>Ask me</span></span>`;
    drawing = asad.querySelector('.mascot-pic > svg');
    drawing.setAttribute('aria-hidden', 'true');
    drawing.dataset.face = '';
    document.body.append(mascot);

    // The contact section and the footer have links in this corner, so he steps aside there.
    // He also leaves it while he runs through "How a project starts" (runner.js), so there is only one of him.
    const ends = new Map([...document.querySelectorAll('#contact, .site-end, [data-run]')].map(end => [end, false]));
    const watch = margin => new IntersectionObserver(entries => {
        entries.forEach(entry => ends.set(entry.target, entry.isIntersecting));
        const now = [...ends.values()].includes(true);
        if (now === ending) return;
        ending = now;
        if (ending) hush();
        pose();
    }, { rootMargin: margin });

    try { met ||= sessionStorage.getItem('asad-said-hi') === '1'; } catch { /* private window: he has not met anyone */ }
    await wait(calm ? 0 : 1100);
    const [early, late] = [watch('0px'), watch('0px 0px -25% 0px')];
    ends.forEach((_, end) => (end.matches('[data-run]') ? early : late).observe(end));
    gone.signal.addEventListener('abort', () => { early.disconnect(); late.disconnect(); });
    if (gone.signal.aborted) return;
    pose();
    greet();

    const live = { passive: true, signal: gone.signal };
    addEventListener('scroll', () => { if (greeting && Math.abs(scrollY - metAt) > innerHeight * .6) hush(); pose(); greet(); }, live);
    narrow.addEventListener('change', pose, live);
    if (calm) return;
    addEventListener('pointermove', follow, live);
    addEventListener('pointerdown', follow, live);
    asad.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') wave(); });
    blink();
};

start().catch(() => {}); // without the drawing the page is complete as it is
