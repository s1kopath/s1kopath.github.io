// What needs to know where the mouse is. The looks are in src/hover.css, and the site works without this file.

if (matchMedia('(hover: hover)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const clamp = (v, low, high) => Math.min(Math.max(v, low), high);
    const all = (selector, from = document) => [...from.querySelectorAll(selector)];

    // Runs once in every picture for as long as step() asks for more
    const loop = step => {
        let frame = 0, last = 0;
        const next = now => {
            const seconds = Math.min((now - last) / 1000, 1 / 30);
            last = now;
            frame = step(seconds) ? requestAnimationFrame(next) : 0;
        };
        return () => {
            if (frame) return;
            last = performance.now();
            frame = requestAnimationFrame(next);
        };
    };

    /* Coming and going: where the colour pours in, and acts that end even when the mouse has left */

    const POURS = '.btn, .filter, .cue';
    const ACTS = '.btn, .link, .cue, .filter, .contact-link, .chip, .tag, .role, .service, .card.flex-row, .step, .month, .job, .tool-row, .zones li, .talk, .site-end :is(a, p)';
    const acting = new WeakMap();

    const pour = (thing, event) => {
        const box = thing.getBoundingClientRect();
        thing.style.setProperty('--mx', `${event.clientX - box.left}px`);
        thing.style.setProperty('--my', `${event.clientY - box.top}px`);
    };

    const cross = coming => event => {
        if (event.pointerType === 'touch') return;
        for (let thing = event.target; thing && thing !== document; thing = thing.parentElement) {
            if (thing.contains(event.relatedTarget)) break; // it was already inside this one
            if (thing.matches(POURS)) pour(thing, event);
            if (thing.matches('.contact-link')) {
                const box = thing.getBoundingClientRect();
                thing.style.setProperty('--from', event.clientY < box.top + box.height / 2 ? '-101%' : '101%');
                if (coming) thing.offsetWidth; // the sheet first moves to that side, then slides in
            }
            if (coming && thing.matches(ACTS)) {
                clearTimeout(acting.get(thing));
                thing.classList.add('is-acting');
                acting.set(thing, setTimeout(() => thing.classList.remove('is-acting'), 1200));
            }
        }
        if (coming) track(event);
    };
    document.addEventListener('pointerover', cross(true));
    document.addEventListener('pointerout', cross(false));

    // The days of a calendar page come back one after another
    for (const days of all('.days')) all('i', days).forEach((day, index) => day.style.setProperty('--i', index));

    /* Following: light, tilt, pull and growing logos */

    const LIT = '.job, .panel, .contact, .city';
    const TILTS = '.card, .drop-print, .print';
    const PULLED = '.btn:not(.slider-toggle), .cue';
    let mouse = null, grown = [];

    const follow = loop(() => {
        const { target, clientX: x, clientY: y } = mouse;

        const lit = target.closest(LIT);
        if (lit) pour(lit, mouse);

        const turned = target.closest(TILTS);
        if (turned) {
            const box = turned.getBoundingClientRect();
            turned.style.setProperty('--tx', clamp((x - box.left) / box.width * 2 - 1, -1, 1).toFixed(3));
            turned.style.setProperty('--ty', clamp((y - box.top) / box.height * 2 - 1, -1, 1).toFixed(3));
        }

        // The light on the edge of a card also reaches the cards around it
        const card = target.closest('.card');
        const group = card?.parentElement ?? target.closest('.services, .strip, ul.grid');
        if (group) for (const each of group.children) if (each.matches('.card')) pour(each, mouse);

        const pulled = target.closest(PULLED);
        if (pulled) {
            const box = pulled.getBoundingClientRect();
            pulled.style.setProperty('--pull-x', `${clamp((x - box.left - box.width / 2) * .06, -5, 5).toFixed(1)}px`);
            pulled.style.setProperty('--pull-y', `${clamp((y - box.top - box.height / 2) * .2, -4, 4).toFixed(1)}px`);
        }

        const row = target.closest('.tool-view, .slider-view');
        const near = row ? all('li', row) : [];
        for (const item of grown) if (!near.includes(item)) item.style.removeProperty('--near');
        const boxes = near.map(item => item.firstElementChild.getBoundingClientRect());
        near.forEach((item, index) => {
            const far = Math.abs(boxes[index].left + boxes[index].width / 2 - x);
            item.style.setProperty('--near', (Math.max(0, 1 - far / 170) ** 1.6).toFixed(3));
        });
        grown = near;
        return false;
    });

    function track(event) {
        if (event.pointerType === 'touch' || !event.target.closest) return;
        mouse = event;
        follow();
    }
    document.addEventListener('pointermove', track, { passive: true });

    document.documentElement.addEventListener('pointerleave', () => {
        for (const item of grown) item.style.removeProperty('--near');
        grown = [];
    });

    /* Headlines: the letters under the mouse lift and fall back like a string that is stroked.
       The real text stays where it is and only turns see-through while drawn letters move on top of it. */

    for (const title of all('.hero-title, .title-1, .title-2, .title-case, .contact-title, [data-letters]')) {
        let letters = null, layer = null, size = 0, at = null;

        const lift = () => {
            const box = title.getBoundingClientRect(), range = document.createRange(), walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
            size = parseFloat(getComputedStyle(title).fontSize);
            letters = [];
            layer = document.createElement('span');
            layer.className = 'letters';
            layer.ariaHidden = 'true';
            while (walker.nextNode()) {
                const node = walker.currentNode, style = getComputedStyle(node.parentElement);
                const color = style.color, tint = style.getPropertyValue('--tint') || 'var(--color-brand)';
                for (let i = 0; i < node.length; i++) {
                    if (!node.data[i].trim()) continue;
                    range.setStart(node, i);
                    range.setEnd(node, i + 1);
                    const place = range.getBoundingClientRect(), letter = document.createElement('i');
                    if (!place.width) continue;
                    letter.textContent = node.data[i];
                    letter.style.cssText = `left:${place.left - box.left}px;top:${place.top - box.top}px;color:${color}`;
                    layer.append(letter);
                    letters.push({ letter, color, tint, top: place.top, x: place.left - box.left + place.width / 2, y: place.top - box.top + place.height / 2, up: 0, speed: 0, lean: 0, turning: 0, glow: 0 });
                }
            }
            if (!letters.length) return letters = null;
            title.append(layer);
            title.classList.add('has-letters');
            // The first letter tells how far a letter on its own sits from its place in the text
            range.selectNodeContents(letters[0].letter);
            layer.style.marginTop = `${letters[0].top - range.getBoundingClientRect().top}px`;
        };

        const rest = () => {
            title.classList.remove('has-letters');
            layer?.remove();
            letters = layer = null;
        };

        const play = loop(seconds => {
            if (!letters) return false;
            const box = title.getBoundingClientRect(), reach = size * .95;
            let most = 0;
            for (const one of letters) {
                const dx = at ? at.x - box.left - one.x : 1e4, dy = at ? (at.y - box.top - one.y) * .8 : 1e4;
                const near = Math.exp(-(dx * dx + dy * dy) / (2 * reach * reach));
                // Letters part to both sides of the mouse
                const up = near * size * .17, lean = near * clamp(-dx / reach, -1, 1) * 11;
                for (let i = 0; i < 2; i++) {
                    const step = seconds / 2;
                    one.speed += ((up - one.up) * 300 - one.speed * 13) * step;
                    one.up += one.speed * step;
                    one.turning += ((lean - one.lean) * 260 - one.turning * 13) * step;
                    one.lean += one.turning * step;
                }
                one.glow += (near - one.glow) * Math.min(seconds * 11, 1);
                one.letter.style.transform = `translateY(${(-one.up).toFixed(2)}px) rotate(${one.lean.toFixed(2)}deg)`;
                one.letter.style.color = one.glow > .01 ? `color-mix(in srgb, ${one.tint} ${(one.glow * 100).toFixed(1)}%, ${one.color})` : one.color;
                most = Math.max(most, Math.abs(one.up), Math.abs(one.speed) / 12, Math.abs(one.lean), one.glow * 10);
            }
            if (at || most > .12) return true;
            rest();
            return false;
        });

        title.addEventListener('pointerenter', event => {
            if (event.pointerType === 'touch') return;
            at = { x: event.clientX, y: event.clientY };
            if (!letters) lift();
            play();
        });
        title.addEventListener('pointermove', event => { if (at) at = { x: event.clientX, y: event.clientY }; }, { passive: true });
        title.addEventListener('pointerleave', () => { at = null; });
        addEventListener('resize', () => { if (letters) { at = null; rest(); } });
    }

    /* The opening: the string trembles when the mouse crosses it, and the two notes swing on it */

    const picture = document.querySelector('.hero-pic');

    if (picture) {
        const string = picture.querySelector('.hero-string'), lines = all('path', string);
        const FROM = [12, 270], BEND = 262, TO = [1068, 14]; // the curve as drawn in the page
        const height = t => FROM[1] * (1 - t) ** 2 + 2 * BEND * t * (1 - t) + TO[1] * t * t;
        const tags = all('.tag', picture).map(tag => ({ tag, angle: 0, turning: 0 }));
        let pull = 0, speed = 0, side = 0;

        const swing = loop(seconds => {
            const one = string.getBoundingClientRect().width / 1080; // a unit of the drawing in pixels
            for (let i = 0; i < 4; i++) {
                const step = seconds / 4;
                speed += (-pull * 3400 - speed * 5) * step;
                pull += speed * step;
                for (const each of tags) {
                    each.turning += (-each.angle * 46 - each.turning * 1.7) * step;
                    each.angle += each.turning * step;
                }
            }
            for (const line of lines) line.setAttribute('d', `M${FROM[0]} ${FROM[1]}Q540 ${(BEND + pull).toFixed(2)} ${TO[0]} ${TO[1]}`);
            let most = Math.abs(pull) + Math.abs(speed) / 60;
            for (const { tag, angle, turning } of tags) {
                const t = clamp((tag.offsetLeft - string.getBoundingClientRect().left + picture.getBoundingClientRect().left) / one / 1056, 0, 1), half = tag.offsetWidth / 2;
                // The note turns about its peg, which is half its width to the left of the point CSS turns it about
                tag.style.rotate = `${angle.toFixed(4)}rad`;
                tag.style.translate = `${(half * (Math.cos(angle) - 1)).toFixed(2)}px ${(half * Math.sin(angle) + 2 * t * (1 - t) * pull * one).toFixed(2)}px`;
                most = Math.max(most, Math.abs(angle) * 60, Math.abs(turning) * 12);
            }
            if (most > .15) return true;
            pull = speed = 0;
            for (const each of tags) {
                each.angle = each.turning = 0;
                each.tag.style.rotate = each.tag.style.translate = '';
            }
            return false;
        });

        picture.addEventListener('pointermove', event => {
            if (event.pointerType === 'touch') return;
            const box = string.getBoundingClientRect(), t = ((event.clientX - box.left) / box.width * 1080 - FROM[0]) / 1056;
            const now = t > 0 && t < 1 ? Math.sign((event.clientY - box.top) / box.width * 1080 - height(t)) : 0;
            const hit = tags.find(each => each.tag.contains(event.target));
            if (hit) {
                hit.turning = clamp(hit.turning - clamp(event.movementX, -40, 40) * .05, -2.6, 2.6);
                swing();
            } else if (now && side && now !== side) {
                speed += clamp(event.movementY || now * 6, -26, 26) * 52;
                for (const each of tags) each.turning += (each === tags[0] ? .7 : -.7) * clamp(Math.abs(event.movementY) / 14, .4, 1.4);
                swing();
            }
            side = now;
        }, { passive: true });
        picture.addEventListener('pointerleave', () => { side = 0; });
    }

    /* A lens for the wide screenshots, so visitors can read the screens */

    for (const shot of all('.case-wide')) {
        const lens = document.createElement('span');
        lens.className = 'lens';
        lens.ariaHidden = 'true';
        shot.after(lens);

        const look = loop(() => {
            const box = shot.getBoundingClientRect(), frame = shot.offsetParent.getBoundingClientRect();
            const x = mouse.clientX - box.left, y = mouse.clientY - box.top, half = lens.clientWidth / 2;
            // How the browser fitted the picture: it fills the box, centred, from the top
            const [wide, high] = [+shot.getAttribute('width'), +shot.getAttribute('height')], fit = Math.max(box.width / wide, box.height / high);
            const zoom = clamp(wide / box.width * 1.15, 1.6, 2.4), hidden = (wide * fit - box.width) / 2;
            lens.style.left = `${mouse.clientX - frame.left}px`;
            lens.style.top = `${mouse.clientY - frame.top}px`;
            lens.style.backgroundSize = `${wide * fit * zoom}px auto`;
            lens.style.backgroundPosition = `${half - (x + hidden) * zoom}px ${half - y * zoom}px`;
            return false;
        });

        shot.addEventListener('pointerenter', event => {
            if (event.pointerType === 'touch') return;
            mouse = event;
            // The largest file comes only when somebody wants to look; until it is there, the one on the page is used
            const largest = shot.srcset.split(',').at(-1).trim().split(' ')[0] || shot.currentSrc;
            lens.style.backgroundImage = `url("${new URL(largest, document.baseURI)}"), url("${shot.currentSrc}")`;
            shot.classList.add('has-lens');
            look();
            lens.classList.add('is-on');
        });
        shot.addEventListener('pointermove', event => { mouse = event; look(); }, { passive: true });
        shot.addEventListener('pointerleave', () => {
            lens.classList.remove('is-on');
            shot.classList.remove('has-lens');
        });
    }

    /* The city at the end: a second copy with every lamp on, that is only seen around the mouse */

    for (const layer of all('.layer-mid, .layer-front')) {
        const lights = document.createElement('div');
        lights.className = 'lights';
        lights.append(layer.firstElementChild.cloneNode(true));
        layer.firstElementChild.after(lights); // the train and the river stay in front of it
    }
}
