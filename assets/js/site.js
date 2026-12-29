// Everything on the site works without this file; it only adds conveniences.

const calm = matchMedia('(prefers-reduced-motion: reduce)');

// Copy email address. If the clipboard is unavailable, select the address instead.
document.querySelectorAll('[data-copy]').forEach(button => {
    const label = button.querySelector('[data-copy-label]');
    const original = label.textContent;
    let timer;

    button.hidden = false;
    button.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(button.dataset.copy);
            label.textContent = 'Copied';
            button.classList.add('is-copied');
        } catch {
            window.getSelection().selectAllChildren(document.querySelector('[data-email]'));
            label.textContent = 'Selected, press copy';
        }
        clearTimeout(timer);
        timer = setTimeout(() => {
            label.textContent = original;
            button.classList.remove('is-copied');
        }, 2500);
    });
});

// Project filter. The choice is kept in the address, so /projects#erp can be shared.
const filters = document.querySelector('[data-filters]');

if (filters) {
    const buttons = [...filters.querySelectorAll('button')];
    const cards = [...document.querySelectorAll('[data-type]')];
    const status = document.querySelector('[data-filter-status]');

    const show = type => {
        const active = buttons.some(button => button.value === type) ? type : 'all';
        let count = 0;
        cards.forEach(card => {
            card.hidden = active !== 'all' && card.dataset.type !== active;
            if (!card.hidden) count++;
        });
        buttons.forEach(button => button.setAttribute('aria-pressed', String(button.value === active)));
        status.textContent = `Showing ${count} ${count === 1 ? 'project' : 'projects'}`;
        filters.dispatchEvent(new CustomEvent('filtered'));
    };

    // Where the browser can, the cards glide to their new places. Names are set only while they move.
    let latest;
    const glide = type => {
        if (calm.matches || !document.startViewTransition || filters.dataset.filters === 'still') return show(type);
        const name = on => cards.forEach(card => { card.style.viewTransitionName = on ? `card-${card.id}` : ''; });
        name(true);
        const move = latest = document.startViewTransition(() => show(type));
        // A quick second choice or leaving the page cuts the movement short, which is fine.
        move.ready.catch(() => {});
        move.finished.catch(() => {}).then(() => { if (move === latest) name(false); });
    };

    filters.hidden = false;
    filters.addEventListener('click', event => {
        const button = event.target.closest('button');
        if (!button) return;
        const hash = button.value === 'all' ? '' : `#${button.value}`;
        history.replaceState(null, '', location.pathname + hash);
        glide(button.value);
    });
    window.addEventListener('hashchange', () => show(location.hash.slice(1)));
    show(location.hash.slice(1));
}

// Sliders of logos and tools: they stop under the mouse. A tap stops or restarts them, and so does a button that the keyboard reaches.
if (!calm.matches) {
    for (const slider of document.querySelectorAll('[data-slider]')) {
        const toggle = slider.querySelector('.slider-toggle');
        const flip = () => toggle.setAttribute('aria-pressed', String(slider.classList.toggle('is-paused')));
        toggle.hidden = false;
        toggle.addEventListener('click', flip);
        slider.querySelector('[data-slider-view]').addEventListener('click', event => {
            if (event.pointerType === 'touch') flip();
        });
    }
}

// Opening picture: a 3D laptop and phone with real projects on their screens. A browser that cannot draw them,
// or a visitor who saves data, sees two flat screens instead, which shift a little with the mouse.
const picture = document.querySelector('[data-tilt]');

const canDraw = () => {
    if (navigator.connection?.saveData) return false;
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(gl);
};

if (picture && !calm.matches && canDraw()) {
    const flat = () => picture.removeAttribute('data-3d');
    const slow = setTimeout(flat, 5000);
    const toggle = picture.querySelector('.scene-toggle');
    picture.dataset['3d'] = 'wait';

    // The portrait comes first
    picture.querySelector('.hero-panel img').decode().catch(() => {}).then(() => import('./scene.js')).then(scene => scene.start(picture, {
        laptopScreens: ['assets/images/projects/hireme.webp', 'assets/images/home/store-1000.webp'],
        phoneScreens: [1, 2, 3].map(n => `assets/images/home/cattle-${n}-small.webp`),
        onReady() {
            clearTimeout(slow);
            picture.dataset['3d'] = 'on';
        },
    })).then(devices => {
        const pause = stop => {
            toggle.setAttribute('aria-pressed', String(stop));
            devices.pause(stop);
        };
        toggle.hidden = false;
        toggle.addEventListener('click', () => pause(toggle.getAttribute('aria-pressed') !== 'true'));
        calm.addEventListener('change', () => pause(calm.matches));
    }).catch(() => {
        clearTimeout(slow);
        flat();
    });
}

if (picture && !calm.matches && matchMedia('(hover: hover)').matches) {
    picture.closest('section').addEventListener('pointermove', event => {
        picture.style.setProperty('--x', (event.clientX / innerWidth * 2 - 1).toFixed(3));
        picture.style.setProperty('--y', (event.clientY / innerHeight * 2 - 1).toFixed(3));
    });
}

// Selected work: a project can sit under the next one. When the keyboard reaches a link in it, scroll back to it.
const cases = document.querySelector('[data-cases]');

if (cases) {
    cases.addEventListener('focusin', event => {
        const item = event.target.closest('.case');
        if (!event.target.matches(':focus-visible') || getComputedStyle(item).position !== 'sticky') return;
        const gap = parseFloat(getComputedStyle(cases).rowGap);
        let top = cases.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(item).top);
        for (let before = item.previousElementSibling; before; before = before.previousElementSibling) top += before.offsetHeight + gap;
        scrollTo({ top, behavior: 'instant' });
    });
}

// Times that keep up with the clock: where I work, and in two cities many clients work in
const times = [...document.querySelectorAll('[data-zone]')].map(time => {
    const words = new Intl.DateTimeFormat('en-US', { timeZone: time.dataset.zone, hour: 'numeric', minute: '2-digit' });
    return () => { time.textContent = words.format(); };
});

if (times.length) {
    const tell = () => {
        times.forEach(show => show());
        setTimeout(tell, 60000 - Date.now() % 60000);
    };
    tell();

    // Dhaka is always 6 hours ahead of UTC. A zone that is not on the hour is told in hours and minutes.
    const gap = 360 + new Date().getTimezoneOffset();
    const [hours, minutes] = [Math.floor(Math.abs(gap) / 60), Math.abs(gap) % 60];
    const difference = [hours && `${hours} hour${hours > 1 ? 's' : ''}`, minutes && `${minutes} minutes`].filter(Boolean).join(' ');
    document.querySelector('[data-ahead]').textContent = gap ? `, ${difference} ${gap > 0 ? 'ahead of' : 'behind'} you` : ', the same time as yours';
    document.querySelectorAll('[data-clock], [data-zones]').forEach(place => { place.hidden = false; });
}
