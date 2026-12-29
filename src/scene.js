// The 3D laptop and phone beside the portrait. Built to assets/js/scene.js with `npm run build`.
// site.js loads this only when the browser can show it; otherwise two flat screens stay in place.
import {
    CanvasTexture, CircleGeometry, Color, DirectionalLight, ExtrudeGeometry, Group, InstancedMesh, LinearFilter, LinearMipmapLinearFilter,
    MathUtils, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, NeutralToneMapping, PerspectiveCamera, PlaneGeometry, PMREMGenerator,
    Scene, ShaderMaterial, Shape, SRGBColorSpace, Vector2, Vector3, WebGLRenderer,
} from 'three';

const { damp, clamp, smoothstep } = MathUtils;
const TURN = Math.PI * 2;
const easeOut = t => 1 - (1 - clamp(t, 0, 1)) ** 3;

/* Shapes */

const roundedRect = (w, h, r) => {
    const s = new Shape(), x = w / 2, y = h / 2;
    s.moveTo(-x + r, -y);
    s.lineTo(x - r, -y).absarc(x - r, -y + r, r, -Math.PI / 2, 0);
    s.lineTo(x, y - r).absarc(x - r, y - r, r, 0, Math.PI / 2);
    s.lineTo(-x + r, y).absarc(-x + r, y - r, r, Math.PI / 2, Math.PI);
    s.lineTo(-x, -y + r).absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
    return s;
};

// A flat body with soft edges, centred, facing +z
const slab = (w, h, d, r, edge = d * .3, curve = 10) => {
    const g = new ExtrudeGeometry(roundedRect(w - edge * 2, h - edge * 2, Math.max(r - edge, .001)), {
        depth: d - edge * 2, bevelThickness: edge, bevelSize: edge, bevelSegments: 4, curveSegments: curve,
    });
    return g.translate(0, 0, -d / 2 + edge);
};

const metal = (color, roughness = .34) => new MeshStandardMaterial({ color, metalness: .82, roughness });
const plastic = (color, roughness = .5) => new MeshStandardMaterial({ color, metalness: 0, roughness });

/* Light: a bright studio with a few soft boxes, seen only in reflections */
const studio = renderer => {
    const room = new Scene();
    const box = (color, power, w, h, x, y, z) => {
        const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power), side: 2 }));
        m.position.set(x, y, z);
        m.lookAt(0, 0, 0);
        room.add(m);
    };
    room.background = new Color('#dde5f6');
    box('#ffffff', 5, 9, 5, 0, 9, 3);
    box('#ffffff', 3.2, 3, 9, -9, 2, 3);
    box('#dfe8ff', 2.6, 3, 8, 9, 1, 2);
    box('#ffffff', 1.5, 12, 3, 0, 1, 11);
    box('#7f9be8', .9, 16, 9, 0, -9, 0);
    const maker = new PMREMGenerator(renderer);
    const light = maker.fromScene(room, .035).texture;
    maker.dispose();
    return light;
};

/* Screens: a rounded pane that slides from one picture to the next */
const screenMaterial = (w, h, radius) => new ShaderMaterial({
    transparent: true,
    uniforms: { now: { value: null }, next: { value: null }, slide: { value: 0 }, on: { value: 0 }, size: { value: new Vector2(w, h) }, radius: { value: radius } },
    vertexShader: `
        varying vec2 at; varying vec3 facing; varying vec3 eye;
        void main() {
            at = uv;
            vec4 p = modelViewMatrix * vec4(position, 1.);
            facing = normalize(normalMatrix * normal);
            eye = -p.xyz;
            gl_Position = projectionMatrix * p;
        }`,
    fragmentShader: `
        uniform sampler2D now, next; uniform float slide, on, radius; uniform vec2 size;
        varying vec2 at; varying vec3 facing; varying vec3 eye;
        void main() {
            vec2 q = abs((at - .5) * size) - size * .5 + radius;
            float d = length(max(q, 0.)) - radius, soft = fwidth(d);
            float x = at.x + slide;
            vec3 a = texture2D(now, vec2(min(x, 1.), at.y)).rgb, b = texture2D(next, vec2(max(x - 1., 0.), at.y)).rgb;
            vec3 c = x < 1. ? a : b;
            c *= 1. - .35 * smoothstep(.12, 0., abs(x - 1.)) * step(.001, slide);
            // One soft streak of light that moves as the glass turns
            vec3 v = normalize(eye), r = reflect(-v, normalize(facing));
            float streak = smoothstep(.34, 0., abs(r.x * 1.3 + (at.x - .5) * .9 - (at.y - .5) * .6 - .55));
            c = mix(vec3(.008, .014, .03), c, on) + streak * .09;
            gl_FragColor = vec4(c, 1. - smoothstep(-soft, 0., d));
            #include <colorspace_fragment>
        }`,
});

const picture = async src => {
    const img = new Image();
    img.src = src;
    await img.decode();
    return img;
};

// Draws a picture to the exact shape of a screen
const fit = (img, w, h, paint, renderer) => {
    const c = document.createElement('canvas');
    [c.width, c.height] = [w, h];
    const ink = c.getContext('2d');
    ink.imageSmoothingQuality = 'high';
    paint(ink, img, w, h);
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    t.minFilter = LinearMipmapLinearFilter;
    t.magFilter = LinearFilter;
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    return t;
};

// Laptop pictures fill the screen from the top
const cover = (ink, img, w, h) => {
    const k = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    ink.drawImage(img, (w - img.naturalWidth * k) / 2, 0, img.naturalWidth * k, img.naturalHeight * k);
};

// Phone pictures keep their width. The colour of their top edge runs on behind the camera.
const mobile = (ink, img, w, h) => {
    const top = Math.round(h * .062), tall = w / img.naturalWidth * img.naturalHeight;
    ink.fillStyle = '#fff';
    ink.fillRect(0, 0, w, h);
    ink.drawImage(img, 0, 2, img.naturalWidth, 1, 0, 0, w, top + 1);
    ink.drawImage(img, 0, top, w, tall);
    ink.fillRect(0, h - 72, w, 72);
    ink.fillStyle = '#10203a';
    ink.beginPath();
    ink.roundRect(w * .34, h - 26, w * .32, 8, 4);
    ink.fill();
};

const softShadow = (w, h, blur) => {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const ink = c.getContext('2d'), k = 256 / Math.max(w, h);
    ink.shadowColor = '#12265c';
    ink.shadowBlur = blur * k;
    ink.shadowOffsetX = 1000;
    ink.fillRect(128 - w * k * .32 - 1000, 128 - h * k * .32, w * k * .64, h * k * .64);
    const m = new Mesh(new PlaneGeometry(Math.max(w, h) * 1.5, Math.max(w, h) * 1.5), new MeshBasicMaterial({ map: new CanvasTexture(c), transparent: true, depthWrite: false, opacity: 0, toneMapped: false }));
    m.renderOrder = -1;
    return m;
};

/* The laptop: 3.2 wide. The hinge is the origin of the lid. */
const makeLaptop = () => {
    const body = metal('#eef1f8', .3), W = 3.2, D = 2.16;
    const all = new Group(), turn = new Group(), lid = new Group();
    turn.position.set(0, 0, 0);
    all.add(turn);

    const base = new Mesh(slab(W, D, .12, .16), body);
    base.rotation.x = -Math.PI / 2;
    base.position.set(0, -.06, D / 2);

    const flat = (w, h, r, material, x, z, lift = .002) => {
        const m = new Mesh(slab(w, h, .006, r, .001), material);
        m.rotation.x = -Math.PI / 2;
        m.position.set(x, lift, z);
        return m;
    };
    const well = flat(2.84, 1.06, .06, metal('#d3daea', .5), 0, .78, 0);
    const pad = flat(1.12, .68, .06, metal('#e3e8f3', .24), 0, 1.72);

    // Keys: five rows, then a row with the long space key
    const place = new Matrix4(), rows = 5, step = .1985, key = .168;
    const keys = new InstancedMesh(slab(key, key, .036, .028, .01, 3), plastic('#17284d', .55), rows * 14);
    const lie = new Matrix4().makeRotationX(-Math.PI / 2);
    for (let r = 0, n = 0; r < rows; r++) {
        for (let i = 0; i < 14; i++) {
            place.makeTranslation((i - 6.5) * step, .012, .345 + r * .182).multiply(lie);
            if (r === rows - 1 && i > 3 && i < 10) place.makeScale(0, 0, 0);
            keys.setMatrixAt(n++, place);
        }
    }
    const space = new Mesh(slab(step * 6 - .03, key, .036, .028, .01, 3), keys.material);
    space.rotation.x = -Math.PI / 2;
    space.position.set(0, .012, .345 + 4 * .182);

    const shell = new Mesh(slab(W, 2.06, .07, .16), body);
    shell.position.set(0, 1.05, -.035);
    const bezel = new Mesh(slab(W - .05, 2.01, .008, .14, .002), plastic('#0b1326', .25));
    bezel.position.set(0, 1.05, .002);
    const glass = screenMaterial(3.02, 1.8, .05);
    const pane = new Mesh(new PlaneGeometry(3.02, 1.8), glass);
    pane.position.set(0, 1.075, .0085);
    const mark = new Mesh(new CircleGeometry(.13, 40), metal('#9fb2dd', .15));
    mark.position.set(0, 1.08, -.0712);
    mark.rotation.y = Math.PI;
    lid.add(shell, bezel, pane, mark);

    const hinge = new Mesh(slab(2.3, .09, .09, .04, .02), metal('#8e9cc0', .4));
    hinge.position.set(0, -.012, -.01);

    const shadow = softShadow(W * 1.05, D * 1.05, .42);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(0, -.55, D / 2);

    // Turns around the middle of the machine, not around the hinge
    const inner = new Group();
    inner.position.set(0, -.55, -D / 2 + .25);
    inner.add(base, well, pad, keys, space, hinge, lid, shadow);
    turn.add(inner);
    return { all, turn, lid, glass, shadow };
};

/* The phone: 1 wide */
const makePhone = () => {
    const all = new Group(), turn = new Group(), W = 1, H = 1.9, D = .105;
    const frame = new Mesh(slab(W, H, D, .17, .03, 14), metal('#e6ebf7', .2));
    const front = new Mesh(slab(W - .035, H - .035, .01, .155, .003, 14), plastic('#080f20', .15));
    front.position.z = D / 2 - .002;
    const back = new Mesh(slab(W - .05, H - .05, .01, .15, .003, 14), new MeshStandardMaterial({ color: '#2b5be6', metalness: .25, roughness: .28 }));
    back.position.z = -D / 2 + .002;
    const glass = screenMaterial(.9, 1.8, .115);
    const pane = new Mesh(new PlaneGeometry(.9, 1.8), glass);
    pane.position.z = D / 2 + .0045;
    const island = new Mesh(slab(.24, .06, .004, .03, .001), plastic('#04070f', .2));
    island.position.set(0, .83, D / 2 + .006);

    const bump = new Mesh(slab(.4, .4, .03, .11, .01), new MeshStandardMaterial({ color: '#2450cf', metalness: .3, roughness: .25 }));
    bump.position.set(.24, .69, -D / 2 - .012);
    turn.add(frame, front, back, pane, island, bump);
    for (const [x, y] of [[.32, .77], [.16, .77], [.32, .61]]) {
        const lens = new Mesh(new CircleGeometry(.062, 28), plastic('#060b18', .08));
        const ring = new Mesh(new CircleGeometry(.074, 28), metal('#dfe8ff', .2));
        ring.position.set(x, y, -D / 2 - .0285);
        lens.position.set(x, y, -D / 2 - .0295);
        ring.rotation.y = lens.rotation.y = Math.PI;
        turn.add(ring, lens);
    }
    const shadow = softShadow(W * 1.15, H * 1.15, .36);
    shadow.position.set(.05, -.24, -.9);
    all.add(shadow, turn);
    return { all, turn, glass, shadow };
};

// Steps through the pictures of one screen
const player = (glass, pictures, hold, first) => {
    let index = 0, wait = first;
    glass.uniforms.now.value = glass.uniforms.next.value = pictures[0];
    return dt => {
        const u = glass.uniforms;
        if (pictures.length < 2 || u.on.value < .98) return;
        if (wait > 0) {
            wait -= dt;
            if (wait <= 0) u.next.value = pictures[(index + 1) % pictures.length];
            return;
        }
        glass.clock = Math.min((glass.clock || 0) + dt / .9, 1);
        u.slide.value = smoothstep(glass.clock, 0, 1);
        if (glass.clock === 1) {
            index = (index + 1) % pictures.length;
            u.now.value = pictures[index];
            u.slide.value = glass.clock = 0;
            wait = hold;
        }
    };
};

export async function start(host, { laptopScreens, phoneScreens, onReady }) {
    const canvas = document.createElement('canvas');
    canvas.className = 'hero-3d';
    canvas.setAttribute('aria-hidden', 'true');
    const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
    renderer.toneMapping = NeutralToneMapping;
    renderer.toneMappingExposure = 1.02;

    const scene = new Scene(), camera = new PerspectiveCamera(24, 1, 1, 100);
    scene.environment = studio(renderer);
    scene.environmentIntensity = .92;
    const sun = new DirectionalLight('#ffffff', 1.5);
    sun.position.set(-3, 6, 7);
    scene.add(sun);

    const laptop = makeLaptop(), phone = makePhone();
    scene.add(laptop.all, phone.all);

    const load = (list, w, h, paint) => Promise.all(list.map(async src => fit(await picture(src), w, h, paint, renderer)));
    const [wide, tall] = await Promise.all([load(laptopScreens, 1280, 763, cover), load(phoneScreens, 480, 960, mobile)]);
    const play = [player(laptop.glass, wide, 4.2, 3.4), player(phone.glass, tall, 3.6, 5.4)];

    // Ten units are as wide as the portrait panel, whatever the size of the page
    let unit = 1, side = -3.28, rest = 0;
    const measure = () => {
        const box = canvas.getBoundingClientRect(), w = canvas.clientWidth, h = canvas.clientHeight;
        if (!box.width) return;
        unit = host.clientWidth / 10;
        side = Math.max(-3.28, -2.2 - host.getBoundingClientRect().left / unit); // stay on the screen where there is little room beside the panel
        // The scroll position where the devices stand still: the top of the page, or the picture in the middle of the screen
        const top = host.getBoundingClientRect().top + scrollY;
        rest = Math.max(0, top - (innerHeight - host.offsetHeight) / 2);
        renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.position.z = h / unit / 2 / Math.tan(MathUtils.degToRad(camera.fov / 2));
        camera.updateProjectionMatrix();
    };

    host.append(canvas);
    measure();
    await renderer.compileAsync(scene, camera);

    const mouse = { x: 0, y: 0 }, look = { x: 0, y: 0 };
    const spin = { laptop: { at: 0, speed: 0 }, phone: { at: 0, speed: 0 } };
    let age = 0, sway = 0, scrolled = 0, held = null, seen = false, begun = false, paused = false, frame = 0, last = 0;

    const scrollGoal = () => clamp((scrollY - rest) / Math.max(host.offsetHeight, 1), 0, 1.4);
    const pose = dt => {
        if (begun) age += dt;
        laptop.all.visible = phone.all.visible = begun;
        if (!paused) sway += dt;
        look.x = damp(look.x, mouse.x, 4, dt);
        look.y = damp(look.y, mouse.y, 4, dt);
        scrolled = damp(scrolled, scrollGoal(), 9, dt);
        for (const s of Object.values(spin)) {
            if (s === held?.spin) continue;
            // Let go: it keeps turning for a moment, then swings back to face the visitor
            s.speed = damp(s.speed, 0, 2.2, dt);
            s.at += s.speed * dt;
            const home = Math.round(s.at / TURN) * TURN;
            s.at = damp(s.at, home, Math.abs(s.speed) < 2.5 ? 3 : 0, dt);
        }

        canvas.style.opacity = easeOut(age / .7);
        const come = easeOut(age / 1.5), open = easeOut((age - .55) / 1.5), arrive = easeOut((age - .25) / 1.7);
        laptop.all.scale.setScalar(1.36 * (.7 + .3 * come));
        laptop.all.position.set(side - (1 - come) * .5, -4.42 - (1 - come) * .5 + Math.sin(sway * .9) * .07 + scrolled * .9, 1.2);
        laptop.turn.rotation.set(.27 + look.y * .1 + scrolled * .35, .34 + look.x * .26 + (1 - come) * 1.5 + Math.sin(sway * .5) * .07 - scrolled * .8 + spin.laptop.at, 0);
        laptop.lid.rotation.x = MathUtils.lerp(Math.PI / 2 - .01, -.3, open);
        laptop.glass.uniforms.on.value = smoothstep(age, 1.35, 2.1);
        laptop.shadow.material.opacity = .4 * come;

        phone.all.scale.setScalar(2.12);
        phone.all.position.set(4.05 + (1 - arrive) * .9, 2.3 + (1 - arrive) * .9 + Math.sin(sway * .8 + 2) * .1 + scrolled * 1.5, .6);
        phone.turn.rotation.set(.06 + look.y * .16, -.42 + look.x * .34 - (1 - arrive) * TURN * 1.15 + Math.sin(sway * .6 + 1) * .1 + scrolled * 2.2 + spin.phone.at, .07);
        phone.glass.uniforms.on.value = smoothstep(age, .9, 1.7);
        phone.shadow.material.opacity = .38 * arrive;
        if (!paused) for (const go of play) go(dt);
    };

    const draw = now => {
        const dt = Math.min((now - last) / 1000 || 0, .05);
        last = now;
        pose(dt);
        renderer.render(scene, camera);
        // Paused and at rest: nothing left to draw until the visitor moves something
        const goal = scrollGoal();
        const rests = paused && age > 3 && !held && Math.abs(mouse.x - look.x) + Math.abs(mouse.y - look.y) + Math.abs(goal - scrolled) < .002
            && Object.values(spin).every(s => Math.abs(s.speed) + Math.abs(s.at - Math.round(s.at / TURN) * TURN) < .002);
        frame = seen && !document.hidden && !rests ? requestAnimationFrame(draw) : 0;
    };
    const wake = () => {
        if (frame || !seen || document.hidden) return;
        last = performance.now();
        frame = requestAnimationFrame(draw);
    };

    new ResizeObserver(() => { measure(); wake(); }).observe(host);
    new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; wake(); }).observe(canvas);
    // They come in once a good part of the picture is on the screen
    const first = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        begun = true;
        first.disconnect();
    }, { threshold: .4, rootMargin: '0px 0px -25% 0px' });
    first.observe(host);
    document.addEventListener('visibilitychange', wake);
    addEventListener('scroll', wake, { passive: true });
    canvas.addEventListener('webglcontextlost', () => host.removeAttribute('data-3d'));

    // The mouse turns both a little. Dragging one spins it.
    const spot = new Vector3();
    const near = event => {
        if (event.target.closest('button')) return null;
        const box = canvas.getBoundingClientRect();
        let best = null;
        for (const [name, thing, w, h] of [['phone', phone, 1.25, 2.4], ['laptop', laptop, 2.9, 2.2]]) {
            thing.all.getWorldPosition(spot).project(camera);
            const dx = (event.clientX - box.left - (spot.x + 1) / 2 * box.width) / unit, dy = (event.clientY - box.top - (1 - spot.y) / 2 * box.height) / unit;
            if (Math.abs(dx) < w && Math.abs(dy) < h) best ??= name;
        }
        return best;
    };
    if (matchMedia('(hover: hover)').matches) {
        addEventListener('pointermove', event => {
            mouse.x = event.clientX / innerWidth * 2 - 1;
            mouse.y = event.clientY / innerHeight * 2 - 1;
            wake();
        }, { passive: true });
        host.addEventListener('pointermove', event => { if (!held) host.style.cursor = near(event) ? 'grab' : ''; });
    }
    host.addEventListener('dragstart', event => event.preventDefault());
    host.addEventListener('pointerdown', event => {
        const name = near(event);
        if (!name || event.button) return;
        held = { spin: spin[name], x: event.clientX, time: event.timeStamp };
        held.spin.speed = 0;
        wake();
        host.setPointerCapture(event.pointerId);
        host.style.cursor = 'grabbing';
    });
    host.addEventListener('pointermove', event => {
        if (!held) return;
        const move = (event.clientX - held.x) * .011, time = Math.max(event.timeStamp - held.time, 1) / 1000;
        held.spin.at += move;
        held.spin.speed = clamp(held.spin.speed * .6 + move / time * .4, -16, 16);
        [held.x, held.time] = [event.clientX, event.timeStamp];
    });
    const drop = () => { held = null; host.style.cursor = ''; };
    host.addEventListener('pointerup', drop);
    host.addEventListener('pointercancel', drop);

    onReady();
    wake();
    return { pause(value) { paused = value; wake(); } };
}
