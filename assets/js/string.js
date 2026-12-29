// Projects on a string: the prints hang from pegs, swing, and drop off when they are clicked or pulled.
// All positions are measured from the top left corner of the board that holds the strings.

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const board = document.querySelector('[data-strings]');
const drop = document.querySelector('[data-drop]');
const SVG = 'http://www.w3.org/2000/svg';

const STEP = 1 / 120;      // seconds in one step of the movement
const FALL = 2600;         // pull of the earth on the string
const SWING = 1700;        // and on the prints, which are paper and swing slowly
const LINK = 32;           // length of one piece of string
const OVER = 40;           // how far a string runs past the edge of the page
const HEAVY = .1, LIGHT = 1; // how easily a piece of string moves with and without a print

const clamp = (v, low, high) => Math.min(Math.max(v, low), high);
const mix = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;

const make = (tag, attributes, parent) => {
    const node = document.createElementNS(SVG, tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    parent?.append(node);
    return node;
};

/* Things on the page */

const lines = make('svg', { class: 'lines', 'aria-hidden': 'true' });
board.prepend(lines);

const items = [...board.querySelectorAll('.print')].map((slot, index) => {
    const peg = make('svg', { class: 'peg', viewBox: '0 0 16 42', 'aria-hidden': 'true' }, slot);
    make('path', { class: 'peg-back', d: 'M8.6 1.5a1.5 1.5 0 0 1 3 0l1.9 13-1.6 25a1.7 1.7 0 0 1-3.3 0z' }, peg);
    make('path', { d: 'M7.4 1.5a1.5 1.5 0 0 0-3 0l-1.9 13 1.6 25a1.7 1.7 0 0 0 3.3 0z' }, peg);
    make('rect', { x: 1.6, y: 14.6, width: 12.8, height: 3.6, rx: 1.8 }, peg);
    return {
        slot, peg,
        body: slot.querySelector('.print-body'),
        button: slot.querySelector('.print-open'),
        lean: [.012, -.018, .02, -.008, .016, -.014][index % 6], // no print hangs perfectly straight
        side: 1,
        angle: 0, turning: 0, gone: false,
    };
});

let rows = [], width = 0, held = null, shown = null, frame = 0, last = 0, spare = 0;

/* The strings */

const settle = (row, seconds) => {
    for (let i = seconds / STEP; i > 0; i--) move(row);
    for (const item of row.items) item.turning = 0;
};

const hang = taut => {
    width = board.clientWidth;
    lines.replaceChildren();
    rows = [];
    for (const item of items) {
        if (item.slot.hidden) continue;
        item.top = item.slot.offsetTop + item.slot.offsetParent.offsetTop * (item.slot.offsetParent !== board);
        item.middle = item.slot.offsetLeft + item.slot.offsetWidth / 2;
        item.height = item.body.offsetHeight;
        const row = rows.find(r => Math.abs(r.top - item.top) < 8) ?? rows[rows.push({ top: item.top, items: [] }) - 1];
        row.items.push(item);
        item.row = row;
    }

    rows.forEach((row, index) => {
        const falls = taut && inSight(row);
        const span = width + OVER * 2, count = Math.round(span / LINK), sag = clamp(width * .066, 26, 104), tilt = (index % 2 ? 1 : -1) * width * .007;
        row.link = span / count * (1 + (sag / span) ** 2 * 8 / 3);
        row.at = Array.from({ length: count + 1 }, (_, i) => {
            const x = -OVER + span * i / count, y = row.top - sag * .55 + tilt * (i / count * 2 - 1);
            return { x, y, wasX: x, wasY: y, ease: i && i < count ? LIGHT : 0 };
        });
        for (const item of row.items) {
            item.knot = row.at[Math.round((item.middle + OVER) / span * count)];
            item.knot.ease = item.gone ? LIGHT : HEAVY;
            item.aside = item.middle - item.knot.x;
            item.speed = 0;
            item.angle = item.lean;
            // A row swings one way, as in the wind, each print a little differently
            item.side = (index % 2 ? -1 : 1) * (row.items.indexOf(item) % 2 ? .8 : 1);
        }
        // How far a print may swing before it would reach the one next to it
        const [one, two] = row.items;
        row.room = two ? clamp((two.middle - one.middle - one.body.offsetWidth) / one.height * .6, .05, .15) : .15;
        row.lines = [make('path', {}, lines), make('path', { class: 'twist' }, lines)];
        row.quiet = 0;
        // Let it come to rest, then lift it so that its highest print hangs just below its place on the page
        const straight = row.at.map(p => p.y);
        settle(row, 3);
        const lift = Math.min(...row.items.map(item => item.knot.y)) - row.top - 14;
        row.at.forEach((p, i) => {
            p.rest = p.y - lift;
            // A string that falls starts straight between the same two ends, so every row comes to rest at the same height
            const y = falls ? straight[i] - lift : p.rest;
            if (falls) p.x = p.wasX = -OVER + span * i / count;
            p.wasY += y - p.y;
            if (falls) p.wasY = y;
            p.y = y;
        });
        if (falls) for (const item of row.items) Object.assign(item, { angle: item.lean, speed: 0 });
        draw(row);
    });
};

// One step for a string and the prints on it
const move = row => {
    const { at, link } = row;
    let most = 0;
    for (const p of at) {
        if (!p.ease) continue;
        const dx = (p.x - p.wasX) * .993;
        let dy = (p.y - p.wasY) * .993;
        // It catches a falling print softly and hardly bounces, so a row never lands on the row above or below it
        if (dy < 0) dy *= .93;
        else if (p.y > p.rest) dy *= .8;
        p.wasX = p.x;
        p.wasY = p.y;
        p.x += dx;
        p.y += dy + FALL * STEP * STEP;
        most = Math.max(most, Math.abs(dx) + Math.abs(dy));
    }
    // A string holds when it is pulled and gives way when it is pushed
    for (let round = 0; round < 44; round++) {
        for (let k = 1; k < at.length; k++) {
            const i = round % 2 ? at.length - k : k, a = at[i - 1], b = at[i];
            const dx = b.x - a.x, dy = b.y - a.y, far = Math.hypot(dx, dy), give = a.ease + b.ease;
            if (far <= link || !give) continue;
            const fix = (far - link) / far / give;
            a.x += dx * fix * a.ease;
            a.y += dy * fix * a.ease;
            b.x -= dx * fix * b.ease;
            b.y -= dy * fix * b.ease;
        }
    }
    for (const item of row.items) {
        const speed = (item.knot.x - item.knot.wasX) / STEP, push = clamp((speed - item.speed) / STEP, -5000, 5000), long = item.height * .8;
        item.speed = speed;
        if (item === held?.item) {
            item.turning += ((held.angle - item.angle) * 260 - item.turning * 22) * STEP;
        } else {
            item.turning += (-SWING / long * Math.sin(item.angle - item.lean) + push / long * .45 * Math.cos(item.angle) - item.turning * 1.05) * STEP;
        }
        const out = item.angle - item.lean;
        if (item !== held?.item && Math.abs(out) > row.room && out * item.turning > 0) item.turning *= .8;
        item.turning = clamp(item.turning, -9, 9);
        item.angle += item.turning * STEP;
        most = Math.max(most, Math.abs(item.turning) * 2.5, Math.abs(item.angle - item.lean) * 4);
    }
    row.most = most;
};

const draw = row => {
    const { at } = row;
    let d = `M${at[0].x.toFixed(1)} ${at[0].y.toFixed(1)}`;
    for (let i = 1; i < at.length - 1; i++) {
        const a = at[i], b = at[i + 1];
        d += `Q${a.x.toFixed(1)} ${a.y.toFixed(1)} ${((a.x + b.x) / 2).toFixed(1)} ${((a.y + b.y) / 2).toFixed(1)}`;
    }
    for (const line of row.lines) line.setAttribute('d', d);
    for (const item of row.items) {
        const x = (item.knot.x + item.aside - item.middle).toFixed(2), y = (item.knot.y - item.top).toFixed(2);
        item.body.style.transform = `translate(${x}px, ${y}px) rotate(${item.angle.toFixed(4)}rad)`;
        item.peg.style.transform = `translate(${x}px, ${y}px) rotate(${(item.gone ? 0 : item.angle * .9).toFixed(4)}rad)`;
    }
};

const inSight = row => {
    const top = board.getBoundingClientRect().top + row.top;
    return top < innerHeight + 200 && top > -600;
};

const run = now => {
    spare = Math.min(spare + (now - last) / 1000, .05);
    last = now;
    const steps = Math.floor(spare / STEP);
    spare -= steps * STEP;
    let busy = false;
    for (const row of rows) {
        if (row.quiet > 30 || !inSight(row)) continue;
        if (held?.item.row === row) pull();
        for (let i = 0; i < steps; i++) move(row);
        draw(row);
        // Still for half a second: stop until something moves it again
        row.quiet = row.most < .03 && !held ? row.quiet + 1 : 0;
        busy = true;
    }
    frame = busy ? requestAnimationFrame(run) : 0;
};

const wake = row => {
    if (calm.matches) return;
    for (const r of row ? [row] : rows) r.quiet = 0;
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(run);
};

// A push adds less the further a print already swings, so neighbours never land on each other
const push = (item, by, far, fast) => {
    const out = (item.angle - item.lean) * Math.sign(by) / far;
    item.turning = clamp(item.turning + by * clamp(1 - out, 0, 1), -Math.max(fast, Math.abs(item.turning)), Math.max(fast, Math.abs(item.turning)));
};

const knock = (item, down) => { item.knot.wasY = item.knot.y - down; };

/* The mouse and the page move the prints */

let before = scrollY;
addEventListener('scroll', () => {
    const by = clamp(scrollY - before, -70, 70);
    before = scrollY;
    if (shown || calm.matches || !by) return;
    for (const row of rows) {
        if (!inSight(row)) continue;
        for (const item of row.items) {
            push(item, by * .006 * item.side, row.room * .6, .4);
            if (Math.abs(item.knot.y - item.knot.wasY) < .7) item.knot.wasY -= by * .012;
        }
    }
    wake();
}, { passive: true });

board.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || held || shown || calm.matches) return;
    const item = items.find(i => i.slot === event.target.closest('.print'));
    if (!item || item.gone) return;
    const low = clamp((event.clientY - item.body.getBoundingClientRect().top) / item.height, .2, 1);
    push(item, -clamp(event.movementX, -40, 40) * .022 * low, item.row.room, 1.3);
    wake(item.row);
});

/* Pulling */

const place = event => {
    const box = board.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
};

// The string gives way less and less. The print turns towards the hand.
const pull = () => {
    const { item, start, hand, grip } = held;
    const x = hand.x - start.x, y = hand.y - start.y, give = 1 / (1 + Math.hypot(x, y) / 240);
    const knot = item.knot;
    knot.x = knot.wasX = held.knot.x + x * give;
    knot.y = knot.wasY = held.knot.y + Math.max(y, -60) * give;
    const reach = Math.hypot(grip.x, grip.y), to = Math.atan2(hand.x - knot.x - item.aside, Math.max(hand.y - knot.y, 30));
    held.angle = clamp((Math.atan2(grip.x, Math.max(grip.y, 30)) - to) * clamp(reach / 90, 0, 1), -.6, .6);
};

board.addEventListener('pointerdown', event => {
    const item = items.find(i => i.button === event.target.closest('.print-open'));
    if (!item) return;
    item.pulled = false;
    if (event.button || shown || calm.matches || item.gone) return;
    if (event.pointerType !== 'mouse' && !event.target.closest('.print-tab')) return; // a finger on the print scrolls the page
    const hand = place(event);
    held = { item, hand, start: hand, knot: { x: item.knot.x, y: item.knot.y }, grip: { x: hand.x - item.knot.x - item.aside, y: hand.y - item.knot.y }, angle: item.angle, id: event.pointerId };
    item.button.setPointerCapture(event.pointerId);
});

board.addEventListener('pointermove', event => {
    if (event.pointerId !== held?.id) return;
    const { item, start } = held, hand = held.hand = place(event), far = Math.hypot(hand.x - start.x, hand.y - start.y);
    if (!item.pulled && far < 6) return;
    if (!item.pulled) {
        item.pulled = true;
        item.keys = false;
        item.knot.ease = 0;
        item.slot.classList.add('is-held');
    }
    if (hand.y - start.y > 130 || far > 260) return letGo(true);
    wake(item.row);
});

const letGo = falls => {
    if (!held) return;
    const { item } = held;
    held = null;
    item.slot.classList.remove('is-held');
    if (!item.pulled) return;
    item.knot.ease = HEAVY;
    if (falls) release(item);
    else wake(item.row);
};

addEventListener('pointerup', event => { if (event.pointerId === held?.id) letGo(held.hand.y - held.start.y > 70); });
addEventListener('pointercancel', event => { if (event.pointerId === held?.id) letGo(false); });

board.addEventListener('click', event => {
    const item = items.find(i => i.button === event.target.closest('.print-open'));
    if (!item || shown || item.gone || (event.detail && item.pulled)) return;
    item.keys = !event.detail;
    if (calm.matches) return release(item);
    // A short tug first, then the peg lets go
    shown = item;
    knock(item, 5);
    wake(item.row);
    setTimeout(() => release(item), 130);
});

/* Falling, and the way back */

const picture = drop.querySelector('.drop-print');
const words = drop.querySelector('[data-drop-text]');
const actions = drop.querySelector('.drop-actions');
const close = actions.querySelector('[data-drop-close]');
let flight = 0, from = 0, back = null;

const pose = (x, y, size, angle) => { picture.style.transform = `translate(${x}px, ${y}px) scale(${size}) rotate(${angle}rad)`; };

const fly = step => {
    cancelAnimationFrame(flight);
    const began = performance.now();
    const next = now => { if (step(Math.max(now - began, 0) / 1000) !== false) flight = requestAnimationFrame(next); };
    flight = requestAnimationFrame(next);
    step(0);
};

// Where the print hangs, and where it will stand, both on the screen
const ends = item => {
    const box = board.getBoundingClientRect(), stage = picture.parentElement.getBoundingClientRect();
    return {
        hangX: box.left + item.knot.x + item.aside, hangY: box.top + item.knot.y,
        standX: stage.left + picture.offsetLeft + picture.offsetWidth / 2, standY: stage.top + picture.offsetTop,
        size: item.body.offsetWidth / picture.offsetWidth,
    };
};

const release = item => {
    shown = item;
    item.gone = true;

    const shot = item.body.querySelector('img').cloneNode();
    shot.loading = 'eager';
    picture.querySelector('.print-shot').replaceChildren(shot);
    picture.querySelector('.print-name').textContent = item.body.querySelector('.print-name').textContent;
    const parts = [...item.body.querySelector('.print-more').children].map(node => node.cloneNode(true)), foot = parts.findIndex(node => node.matches('.print-foot'));
    actions.replaceChildren(...(foot < 0 ? [] : parts.splice(foot, 1)[0].children), close);
    words.replaceChildren(...parts);

    item.button.focus({ preventScroll: true });
    drop.classList.add('is-moving');
    drop.showModal();
    drop.scrollTop = 0;
    item.slot.classList.add('is-gone');
    from = scrollY;

    if (calm.matches) {
        drop.classList.remove('is-moving');
        drop.classList.add('is-in', 'is-landed');
        if (item.keys) close.focus({ preventScroll: true });
        return;
    }

    // Without its print the string jumps up, and the peg stays on it
    item.knot.ease = LIGHT;
    knock(item, -3);
    item.peg.classList.add('is-open');
    setTimeout(() => item.peg.classList.remove('is-open'), 420);
    wake(item.row);

    const { hangX, hangY, standX, standY, size } = ends(item), angle = item.angle;
    const x = hangX - standX, y = hangY - standY;
    // It always falls at least half a screen. What is missing below it, the page makes up by moving with it.
    const fall = Math.max(-y, innerHeight * .5), follow = fall + y, pullDown = 4300, land = Math.sqrt(2 * fall / pullDown);
    const tip = (x > 0 ? 1 : -1) * .15, hops = [];
    for (let speed = pullDown * land * .33, at = land; speed > 90; speed *= .36) {
        hops.push({ at, speed });
        at += 2 * speed / pullDown;
    }
    requestAnimationFrame(() => drop.classList.add('is-in'));

    fly(t => {
        const way = Math.min(t / land, 1);
        scrollTo({ top: from + follow * ease(way), behavior: 'instant' });
        if (t < land) {
            pose(x * (1 - way), y + pullDown * t * t / 2 - follow * ease(way), mix(size, 1, way * way), mix(angle, tip, way));
            return true;
        }
        const after = t - land, hop = hops.findLast(h => t >= h.at), since = hop ? t - hop.at : 0;
        const up = hop ? Math.max(hop.speed * since - pullDown * since * since / 2, 0) : 0;
        pose(0, -up, 1, tip * Math.exp(-5.5 * after) * Math.cos(12 * after));
        if (after > .12 && !drop.classList.contains('is-landed')) {
            drop.classList.add('is-landed');
            if (item.keys) close.focus({ preventScroll: true });
        }
        if (after < 1.1) return true;
        picture.style.transform = '';
        drop.classList.remove('is-moving');
        return false;
    });
};

const home = () => {
    const item = shown;
    if (!item) return;
    shown = back = null;
    cancelAnimationFrame(flight);
    picture.style.transform = '';
    drop.classList.remove('is-in', 'is-landed', 'is-moving');
    if (drop.open) drop.close();
    item.gone = false;
    item.slot.classList.remove('is-gone');
    before = scrollY;
    item.button.focus({ preventScroll: true });
    if (calm.matches) return;
    // The string takes the weight again
    item.knot.ease = HEAVY;
    item.angle = 0;
    item.turning = 1.6 * item.side;
    knock(item, 4);
    item.peg.classList.remove('is-open');
    wake(item.row);
};

const hangBack = () => {
    if (!shown || back || !drop.open) return;
    if (calm.matches) return home();
    const item = back = shown, now = scrollY, start = new DOMMatrix(getComputedStyle(picture).transform);
    drop.classList.add('is-moving');
    drop.classList.remove('is-landed', 'is-in');
    setTimeout(() => item.peg.classList.add('is-open'), 330);
    fly(t => {
        const way = ease(Math.min(t / .62, 1));
        scrollTo({ top: mix(now, from, way), behavior: 'instant' });
        const { hangX, hangY, standX, standY, size } = ends(item);
        pose(mix(start.e, hangX - standX, way), mix(start.f, hangY - standY, way) - Math.sin(way * Math.PI) * 30, mix(1, size, way), Math.sin(way * Math.PI) * -.09 * item.side);
        if (t < .62) return true;
        home();
        return false;
    });
};

drop.addEventListener('click', event => { if (event.target.closest('[data-drop-close]')) hangBack(); });
drop.addEventListener('cancel', event => { event.preventDefault(); hangBack(); });
drop.addEventListener('close', home); // a browser may close it on its own

/* Start, and hang again when the page or the choice of projects changes */

document.querySelector('[data-filters]').addEventListener('filtered', () => {
    hang(!calm.matches);
    for (const item of items) item.turning = calm.matches ? 0 : .7 * item.side;
    size = measure();
    wake();
});

const measure = () => `${board.clientWidth} ${board.offsetHeight}`;
const wait = time => new Promise(done => setTimeout(done, time));
let size;

const start = async () => {
    // Pictures still on their way fade in when they arrive
    for (const item of items) {
        const shot = item.body.querySelector('img');
        if (shot.complete) continue;
        shot.classList.add('is-coming');
        for (const end of ['load', 'error']) shot.addEventListener(end, () => shot.classList.remove('is-coming'), { once: true });
    }
    // The first row is worth a short wait, a slow connection is not
    const first = items.filter(item => !item.slot.hidden).slice(0, 4).map(item => item.body.querySelector('img').decode().catch(() => {}));
    await Promise.race([Promise.all([document.fonts.ready, ...first]), wait(500)]);

    document.documentElement.classList.add('strung');
    hang(!calm.matches);
    if (!calm.matches) for (const item of items) item.turning = .55 * item.side;
    board.classList.add('is-hung');
    size = measure();
    wake();

    // A new width or a late font moves the rows
    new ResizeObserver(() => {
        if (measure() === size) return;
        size = measure();
        hang(false);
        wake();
    }).observe(board);
};

start();
