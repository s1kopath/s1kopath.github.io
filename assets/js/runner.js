// "How a project starts": Asad runs in from the left with his laptop, stops on each of the three steps and turns to the visitor,
// leaves on the right, then leans back in from the edge of the screen and waves. The line between the steps fills as he goes. He does
// this once each time a visitor comes to the scene; the mouse has no say in it.
// The drawing is assets/images/asad-running.svg: r-all is Asad from the side, r-front faces the visitor. 200 units are its width and
// the ground is at 240. src/runner.css has the poses and the city; --fill there and in src/site.css is how full the line is.

const run = document.querySelector('[data-run]');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const across = matchMedia('(width >= 48rem)'); // the steps stand side by side, so the line is his track and he stops on the icons

// One stride of a leg: the moment in it, then how far the thigh and the shin are turned. The other leg is half a stride behind.
const STRIDE = [[0, -30, 14], [.15, -8, 30], [.35, 28, 16], [.5, 32, 62], [.65, 2, 102], [.8, -46, 88], [.92, -46, 36], [1, -30, 14]];
const STAND = { near: [-10, 7], far: [12, 5] };
const JUMP = { near: [-78, 70], far: [38, 60] };
const REACH = 183;   // units he covers in one stride, so his feet do not slide
const PACE = 2.35;   // strides in a second
const STAY = 1.2;    // seconds on each step
const AWAY = .7;     // seconds out of sight before he looks back in
const HOP = 92;      // pixels before and after the middle of an icon at which he leaves and meets the ground
const HIGH = 27;     // pixels from the line to the top of an icon
const HEIGHT = 34;   // pixels that a jump rises above the straight way up to the icon
const OUT = 130;     // pixels outside the screen where he starts and disappears

const mix = (a, b, k) => a + (b - a) * k;
const clamp = (v, low, high) => Math.min(Math.max(v, low), high);
const leg = at => {
    const t = at % 1, i = STRIDE.findIndex(each => each[0] >= t) || 1, [a, b] = [STRIDE[i - 1], STRIDE[i]], k = (t - a[0]) / (b[0] - a[0]);
    return [mix(a[1], b[1], k), mix(a[2], b[2], k)];
};

const start = async () => {
    const answer = await fetch('/assets/images/asad-running.svg');
    if (!answer.ok) return;

    const list = document.querySelector('.steps'), steps = [...list.children];
    const asad = document.createElement('div');
    asad.className = 'runner';
    asad.setAttribute('aria-hidden', 'true');
    asad.innerHTML = await answer.text();
    run.append(asad);

    const drawing = asad.firstElementChild, all = drawing.querySelector('.r-all'), front = drawing.querySelector('.r-front'), tops = drawing.querySelectorAll('.r-top'), arms = drawing.querySelector('.r-arm');
    const legs = ['far', 'near'].map(side => {
        const thigh = drawing.querySelector(`[data-leg="${side}"]`);
        return { side, thigh, shin: thigh.querySelector('.r-shin'), hip: side === 'far' ? 88 : 90 };
    });

    /* Where things are, in pixels from the left side of the scene */

    let unit, left, right, stops, marks, top;

    const measure = () => {
        const box = run.getBoundingClientRect(), width = document.documentElement.clientWidth;
        unit = asad.offsetWidth / 200;
        [left, right] = [-box.left, width - box.left];
        stops = across.matches ? steps.map(step => step.offsetLeft + step.querySelector('.badge').offsetWidth / 2) : [.2, .5, .8].map(part => box.width * part);
        // How full the line is when he stands on each step. On phones it runs down, from icon to icon.
        marks = steps.map((step, i) => across.matches ? clamp(stops[i] / steps[2].offsetLeft, 0, 1) : (step.offsetTop + step.querySelector('.badge').offsetHeight / 2) / list.offsetHeight);
        top = Math.max(REACH * unit * PACE, width / 6); // on a wide screen he runs faster
    };

    /* How he looks */

    let x, stride = 0, effort = 1; // effort: 0 when he stands, 1 when he runs

    const draw = () => {
        const near = across.matches ? Math.min(...stops.map(stop => Math.abs(x - stop))) : HOP;
        const way = Math.max(0, 1 - near / HOP), air = 4 * way * (1 - way); // way: from the ground to the icon. air: highest in the middle of a jump
        for (const { side, thigh, shin, hip } of legs) {
            const running = leg(stride + (side === 'far' ? .5 : 0));
            const [a, b] = running.map((turn, i) => mix(mix(STAND[side][i], turn, effort), JUMP[side][i], air).toFixed(1));
            thigh.setAttribute('transform', `rotate(${a} ${hip} 162)`);
            shin.setAttribute('transform', `rotate(${b} ${hip} 194)`);
        }
        const beat = Math.cos((stride - .15) * 4 * Math.PI);
        tops.forEach(part => part.setAttribute('transform', `rotate(${(8 * effort).toFixed(1)} 88 162)`));
        arms.setAttribute('transform', `rotate(${(beat * 3 * effort).toFixed(1)} 92 118)`);
        all.setAttribute('transform', `translate(0 ${((beat * 4 - 1) * effort * (1 - air) - (way * HIGH + air * HEIGHT) / unit).toFixed(1)})`);
        front.setAttribute('transform', `translate(0 ${(-(way * HIGH + air * HEIGHT) / unit).toFixed(1)})`);
        asad.style.transform = `translateX(${(x - 88 * unit).toFixed(1)}px)`;

        // The line is full up to him
        const from = stops.findLastIndex(stop => stop <= x), before = from < 0 ? [left, 0] : [stops[from], marks[from]], after = stops[from + 1] ?? right;
        const full = across.matches ? x / steps[2].offsetLeft : from === 2 ? 1 : mix(before[1], marks[from + 1], (x - before[0]) / (after - before[0]));
        list.style.setProperty('--fill', clamp(full, 0, 1).toFixed(4));
        run.style.setProperty('--fill', clamp((x - left) / (right - left), 0, 1).toFixed(4));
    };

    // He leans in from the right side of the screen and waves, with his feet at the edge
    const peek = () => {
        asad.classList.add('is-peeking');
        front.removeAttribute('transform');
        asad.style.transform = `translateX(${(right - 92 * unit).toFixed(1)}px)`;
    };

    measure();

    // Without movement he stands on the last step, and the line is full
    if (calm) {
        asad.classList.add('is-there');
        const stand = () => { measure(); [x, effort] = [stops[2], 0]; draw(); };
        stand();
        return addEventListener('resize', stand);
    }

    const puff = () => {
        const dust = document.createElement('i');
        dust.className = 'puff';
        dust.style.left = `${x - 26 * unit}px`;
        dust.addEventListener('animationend', () => dust.remove());
        run.append(dust);
    };

    const act = step => {
        step.classList.add('is-acting'); // the icon moves the way it does under the mouse (src/hover.css)
        setTimeout(() => step.classList.remove('is-acting'), 900);
    };

    /* What he does */

    let frame = 0, last = 0, next, rest, ready, seen = false, paused = false;

    const move = now => {
        const seconds = Math.min((now - last) / 1000, .05), goal = stops[next] ?? right + OUT;
        last = now;
        frame = requestAnimationFrame(move);

        if (rest > 0) {
            rest -= seconds;
            if (rest <= 0) {
                if (next > 3) { cancelAnimationFrame(frame); frame = 0; return peek(); }
                asad.classList.remove('is-there');
            }
        } else {
            // On the icons he lands and stands; on the plain ground of a phone he slows down first
            const speed = across.matches || next === 3 ? top : clamp(Math.sqrt(4 * top * (goal - x)), top * .15, top), step = stride;
            x = Math.min(goal, x + speed * seconds);
            stride += speed * seconds / (REACH * unit);
            const grounded = !across.matches || stops.every(stop => Math.abs(x - stop) > HOP);
            if (grounded && speed > top * .5 && Math.floor(stride * 2 + .7) > Math.floor(step * 2 + .7)) puff();
            if (x === goal) {
                rest = next < 3 ? STAY : AWAY;
                if (next < 3) { asad.classList.add('is-there'); act(steps[next]); }
                next++;
            }
        }
        effort += ((rest > 0 ? 0 : 1) - effort) * Math.min(1, seconds * 14);
        draw();
    };

    const go = () => { ready = false; last = performance.now(); frame = requestAnimationFrame(move); };

    // Once the scene has left the screen he goes back to the start, ready for the next visit
    const reset = () => {
        cancelAnimationFrame(frame);
        asad.classList.remove('is-there', 'is-peeking');
        measure();
        [x, effort, frame, next, rest, ready] = [left - OUT, 1, 0, 0, 0, true];
        draw();
    };

    // For people who want him to stand still. It shows when the keyboard reaches it.
    const pause = document.createElement('button');
    pause.type = 'button';
    pause.className = 'btn btn-soft slider-toggle';
    pause.setAttribute('aria-pressed', 'false');
    pause.innerHTML = '<svg class="icon icon-pause" aria-hidden="true"><use href="/assets/icons/ui.svg#pause"/></svg>Pause the running cartoon';
    pause.addEventListener('click', () => {
        paused = !paused;
        pause.setAttribute('aria-pressed', String(paused));
        if (paused) cancelAnimationFrame(frame); else if (frame || (ready && seen)) go();
    });
    run.append(pause);

    reset();
    new IntersectionObserver(entries => {
        const { isIntersecting, intersectionRatio } = entries.at(-1);
        seen = intersectionRatio >= .6;
        if (!isIntersecting) return reset();
        if (!ready || paused || !seen) return;
        measure();
        go();
    }, { threshold: [0, .6] }).observe(run);

    addEventListener('resize', () => {
        measure();
        if (asad.classList.contains('is-peeking')) return peek();
        if (rest > 0 && next <= 3) x = stops[next - 1];
        draw();
    });
};

if (run) start().catch(() => {}); // without him the city and the steps are complete as they are
