// The opening: two notes on a string. The string trembles when the mouse crosses it, the notes swing under the mouse,
// and a mouse or a finger can pull a note: the string stretches with it and shoots back when it is let go.
// Distances are in units of the string's drawing, which is 1080 wide, so everything moves the same at every size.

const picture = document.querySelector('.hero-pic');

if (picture && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const FROM = [12, 270], BEND = 262, TO = [1068, 14]; // the curve as drawn in the page
    const WIDE = TO[0] - FROM[0], DIP = BEND - (FROM[1] + TO[1]) / 2;

    const STEP = 1 / 240;  // seconds in one step of the movement
    const STIFF = 400;     // how hard the string pulls a note back
    const SHARE = .2;      // how much of a pull reaches the other note
    const REACH = 1100;    // the string gives way less and less, and never further than this
    const SWING = 46;      // pull of the earth on a note that swings
    const LONG = 150;      // from the peg to the weight of a note

    const clamp = (v, low, high) => Math.min(Math.max(v, low), high);

    const string = picture.querySelector('.hero-string');
    const lines = [...string.querySelectorAll('path')], drawn = lines[0].getAttribute('d');
    const notes = [...picture.querySelectorAll('.tag')].map(tag => ({ tag, x: 0, y: 0, fastX: 0, fastY: 0, angle: 0, turning: 0, hand: null }));
    let unit = 1, bow = 0, hum = 0, side = 0, frame = 0, last = 0, spare = 0;

    /* Where things are */

    const curve = t => ({ x: FROM[0] + WIDE * t, y: FROM[1] * (1 - t) ** 2 + 2 * BEND * t * (1 - t) + TO[1] * t * t });

    const measure = () => {
        const left = string.getBoundingClientRect().left - picture.getBoundingClientRect().left;
        unit = string.getBoundingClientRect().width / 1080;
        for (const note of notes) note.at = clamp(((note.tag.offsetLeft - left) / unit - FROM[0]) / WIDE, 0, 1);
    };

    // From the peg of a note to the hand that holds it, in pixels
    const toHand = (note, hand) => {
        const box = picture.getBoundingClientRect();
        return { x: hand.x - box.left - note.tag.offsetLeft - note.x * unit, y: hand.y - box.top - note.tag.offsetTop - note.y * unit };
    };

    /* Movement */

    const follow = note => {
        const { hand } = note, x = (hand.x - hand.fromX) / unit, y = (hand.y - hand.fromY) / unit, give = 1 / (1 + Math.hypot(x, y) / REACH);
        hand.toX = x * give;
        hand.toY = y * give;
        // The note turns so that the spot that was taken points to the hand. Above the peg a hand has nothing to turn.
        const far = toHand(note, hand), low = clamp(far.y / 45, 0, 1);
        hand.angle = clamp((hand.aim - Math.atan2(far.x, Math.max(far.y, 20))) * low, -.9, .9);
    };

    const move = () => {
        hum += (-bow * 3400 - hum * 5) * STEP;
        bow += hum * STEP;
        notes.forEach((note, index) => {
            const other = notes[1 - index], { hand, fastX } = note;
            if (hand) {
                note.fastX = (hand.toX - note.x) * 50;
                note.fastY = (hand.toY - note.y) * 50;
                note.turning += ((hand.angle - note.angle) * 260 - note.turning * 22) * STEP;
            } else {
                // Air slows a fast note much more than a slow one: no wild jump at first, but a long bounce after it
                const air = 2.6 + Math.hypot(note.fastX, note.fastY) * .0035;
                note.fastX += ((other.x * SHARE - note.x) * STIFF - note.fastX * air) * STEP;
                note.fastY += ((other.y * SHARE - note.y) * STIFF - note.fastY * air) * STEP;
                const shove = clamp((note.fastX - fastX) / STEP, -9000, 9000) / LONG * .45;
                note.turning += (-Math.sin(note.angle) * SWING + shove * Math.cos(note.angle) - note.turning * 1.7) * STEP;
            }
            note.x += note.fastX * STEP;
            note.y += note.fastY * STEP;
            note.turning = clamp(note.turning, -9, 9);
            note.angle += note.turning * STEP;
        });
    };

    /* Drawing */

    // The string goes from its end to a peg, to the next peg, to its other end. Each piece keeps its length:
    // pulled apart it is a straight line, pushed together it hangs down.
    const path = () => {
        const stops = [{ at: 0, x: 0, y: 0 }, ...notes, { at: 1, x: 0, y: 0 }].map(({ at, x, y }) => {
            const rest = curve(at);
            return { at, rest, x: rest.x + x, y: rest.y + y };
        });
        let d = '';
        stops.forEach((b, index) => {
            const a = stops[index - 1], shake = 2 * b.at * (1 - b.at) * bow, end = `${b.x.toFixed(1)} ${(b.y + shake).toFixed(1)}`;
            if (!a) return d = `M${end}`;
            const dip = DIP / 2 * (b.at - a.at) ** 2, was = Math.hypot(b.rest.x - a.rest.x, b.rest.y - a.rest.y), long = was + 8 * dip * dip / (3 * was);
            const now = Math.hypot(b.x - a.x, b.y - a.y), hangs = Math.min(Math.sqrt(Math.max(3 * now * (long - now) / 8, 0)), long / 2);
            d += `Q${((a.x + b.x) / 2).toFixed(1)} ${((a.y + b.y) / 2 + hangs * 2 + (a.at + b.at - 2 * a.at * b.at) * bow).toFixed(1)} ${end}`;
        });
        return d;
    };

    const draw = () => {
        const d = path();
        for (const line of lines) line.setAttribute('d', d);
        for (const { tag, at, x, y, angle } of notes) {
            // The note turns about its peg, which is half its width to the left of the point CSS turns it about
            const half = tag.offsetWidth / 2, shake = 2 * at * (1 - at) * bow;
            tag.style.rotate = `${angle.toFixed(4)}rad`;
            tag.style.translate = `${(half * (Math.cos(angle) - 1) + x * unit).toFixed(2)}px ${(half * Math.sin(angle) + (y + shake) * unit).toFixed(2)}px`;
        }
    };

    const rest = () => {
        bow = hum = 0;
        for (const line of lines) line.setAttribute('d', drawn);
        for (const note of notes) {
            Object.assign(note, { x: 0, y: 0, fastX: 0, fastY: 0, angle: 0, turning: 0 });
            note.tag.style.rotate = note.tag.style.translate = '';
        }
    };

    const run = now => {
        spare = Math.min(spare + (now - last) / 1000, 1 / 20);
        last = now;
        for (const note of notes) if (note.hand) follow(note);
        for (; spare >= STEP; spare -= STEP) move();
        const busy = Math.abs(bow) + Math.abs(hum) / 60 > .3 || notes.some(note => note.hand
            || Math.hypot(note.x, note.y) + Math.hypot(note.fastX, note.fastY) / 20 > .4
            || Math.abs(note.angle) * 60 + Math.abs(note.turning) * 12 > .15);
        if (busy) draw(); else rest();
        frame = busy ? requestAnimationFrame(run) : 0;
    };

    const wake = () => {
        if (frame) return;
        measure();
        last = performance.now();
        spare = 0;
        frame = requestAnimationFrame(run);
    };

    addEventListener('resize', measure);

    /* Pulling */

    for (const note of notes) {
        const { tag } = note;

        tag.addEventListener('pointerdown', event => {
            if (event.button || note.hand) return;
            wake();
            tag.style.animation = 'none'; // it may still be swinging in
            const hand = note.hand = { id: event.pointerId, x: event.clientX, y: event.clientY }, grip = toHand(note, hand);
            // A note that is caught on its way back is already somewhere on the stretched string
            const out = Math.min(Math.hypot(note.x, note.y) / REACH, .9), stretch = unit / (1 - out);
            hand.fromX = hand.x - note.x * stretch;
            hand.fromY = hand.y - note.y * stretch;
            hand.aim = Math.atan2(grip.x, Math.max(grip.y, 20)) + note.angle;
            tag.setPointerCapture(event.pointerId);
            tag.classList.add('is-held');
        });

        tag.addEventListener('pointermove', event => {
            if (event.pointerId !== note.hand?.id) return;
            note.hand.x = event.clientX;
            note.hand.y = event.clientY;
        });

        // Comes after every end of a pull: the button or finger is up, or the browser took the finger to scroll
        tag.addEventListener('lostpointercapture', event => {
            if (event.pointerId !== note.hand?.id) return;
            note.hand = null;
            tag.classList.remove('is-held');
            hum -= clamp(note.y * 5, -1400, 1400);
            wake();
        });

        // A finger that starts upwards scrolls the page. Down or sideways it pulls the note, and the page stays where it is.
        let start = null, pulls = false;
        tag.addEventListener('touchstart', event => {
            start = event.targetTouches[0];
            pulls = false;
        }, { passive: true });
        tag.addEventListener('touchmove', event => {
            const now = event.targetTouches[0], up = start.clientY - now.clientY;
            pulls ||= up <= Math.abs(now.clientX - start.clientX);
            if (pulls && event.cancelable) event.preventDefault();
        }, { passive: false });
    }

    picture.classList.add('can-pull');

    /* The mouse passing by */

    picture.addEventListener('pointermove', event => {
        if (event.pointerType === 'touch' || notes.some(note => note.hand)) return;
        const box = string.getBoundingClientRect(), t = ((event.clientX - box.left) / box.width * 1080 - FROM[0]) / WIDE;
        const now = t > 0 && t < 1 ? Math.sign((event.clientY - box.top) / box.width * 1080 - curve(t).y) : 0;
        const hit = notes.find(note => note.tag.contains(event.target));
        if (hit) {
            hit.turning = clamp(hit.turning - clamp(event.movementX, -40, 40) * .05, -2.6, 2.6);
            wake();
        } else if (now && side && now !== side) {
            hum += clamp(event.movementY || now * 6, -26, 26) * 52;
            notes.forEach((note, index) => { note.turning += (index ? -.7 : .7) * clamp(Math.abs(event.movementY) / 14, .4, 1.4); });
            wake();
        }
        side = now;
    }, { passive: true });
    picture.addEventListener('pointerleave', () => { side = 0; });
}
