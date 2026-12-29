// Asad as a cartoon in the corner of the homepage. He comes up, waves and says hi, his eyes follow the mouse,
// and a click opens a few questions that he answers. The drawing is assets/images/asad.svg; src/mascot.css moves its parts.
// The answers repeat what the page says, so change them together with the page.

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(done => setTimeout(done, ms));
const icon = name => `<svg class="icon icon-${name}" aria-hidden="true"><use href="/assets/icons/ui.svg#${name}"/></svg>`;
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
    <button type="button" class="mascot-asad" aria-expanded="false" aria-controls="mascot-talk" aria-label="Ask Asad a question"></button>
    <div class="mascot-talk" id="mascot-talk" hidden>
        <p class="mascot-says" aria-live="polite"></p>
        ${answers.map(answer => link(answer.link)).join('')}
        <div class="mascot-asks">${answers.map(answer => `<button type="button">${icon(answer.icon)}${answer.ask}</button>`).join('')}</div>
        <button type="button" class="mascot-close" aria-label="Close"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
    </div>`;

const [asad, talk, says, asks, close] = ['.mascot-asad', '.mascot-talk', '.mascot-says', '.mascot-asks', '.mascot-close'].map(name => mascot.querySelector(name));
const links = [...talk.querySelectorAll('a')], buttons = [...asks.children];
const narrow = matchMedia('(width < 48rem)');

/* His face */

let drawing, faceTimer, talkTimer;

const face = (name, ms) => {
    clearTimeout(faceTimer);
    drawing.dataset.face = name;
    if (ms) faceTimer = setTimeout(() => face(''), ms);
};

const wave = async () => {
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
    while (true) {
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

const pose = () => {
    const open = !talk.hidden;
    const away = ending && !open;
    mascot.dataset.pose = away ? 'away' : 'up';
    // On phones he is a small round picture once the page moves, so he covers less of it
    if (!away) mascot.classList.toggle('is-small', !open && narrow.matches && scrollY > 60);
    asad.inert = away;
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

const greet = async () => {
    mascot.dataset.pose = 'up';
    await wait(500);
    if (!talk.hidden || ending) return; // the visitor was faster
    if (!calm) wave();
    show(`Hi, I’m Asad. ${matchMedia('(hover: hover)').matches ? 'Click' : 'Tap'} me if you have a question.`, false);
    const leave = () => { if (greeting) mascot.matches(':hover') ? greeting = setTimeout(leave, 2000) : hush(); };
    greeting = setTimeout(leave, 8000);
    try { sessionStorage.setItem('asad-said-hi', '1'); } catch { /* he says hi again on the next page */ }
};

asad.addEventListener('click', () => {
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
links.forEach(each => each.addEventListener('click', hush));
mascot.addEventListener('keydown', event => { if (event.key === 'Escape') hush(); });

/* He comes in */

const start = async () => {
    const answer = await fetch('/assets/images/asad.svg');
    if (!answer.ok) return;
    asad.innerHTML = await answer.text();
    drawing = asad.firstElementChild;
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

    let met = false;
    try { met = sessionStorage.getItem('asad-said-hi') === '1'; } catch { /* private window: he has not met anyone */ }
    await wait(calm ? 0 : 1100);
    const [early, late] = [watch('0px'), watch('0px 0px -25% 0px')];
    ends.forEach((_, end) => (end.matches('[data-run]') ? early : late).observe(end));
    if (met || scrollY > innerHeight) pose(); else await greet();

    addEventListener('scroll', () => { if (greeting && scrollY > innerHeight * .6) hush(); pose(); }, { passive: true });
    narrow.addEventListener('change', pose);
    if (calm) return;
    addEventListener('pointermove', follow, { passive: true });
    addEventListener('pointerdown', follow, { passive: true });
    blink();
};

start().catch(() => {}); // without the drawing the page is complete as it is
