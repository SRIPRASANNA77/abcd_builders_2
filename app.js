/* ==========================================================================
   ABCD BUILDERS – Three.js Galaxy + Scroll Animations
   ========================================================================== */

// ── THREE.JS SETUP ──────────────────────────────────────────────────────────
const canvas = document.getElementById('webgl-canvas');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 800);
camera.position.set(0, 0, 30);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// ── GALAXY STARFIELD ────────────────────────────────────────────────────────
function createGalaxy() {
    const count = 40000;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const branches = 4;
    const radius = 22;
    const spin = 1.2;
    const randomness = 0.5;
    const power = 3.5;

    for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        const r = Math.random() * radius;
        const branchAngle = ((i % branches) / branches) * Math.PI * 2;
        const spinAngle = r * spin;

        const rx = Math.pow(Math.random(), power) * (Math.random() < 0.5 ? 1 : -1) * randomness * r;
        const ry = Math.pow(Math.random(), power) * (Math.random() < 0.5 ? 1 : -1) * randomness * r * 0.4;
        const rz = Math.pow(Math.random(), power) * (Math.random() < 0.5 ? 1 : -1) * randomness * r;

        positions[i3] = Math.cos(branchAngle + spinAngle) * r + rx;
        positions[i3 + 1] = ry;
        positions[i3 + 2] = Math.sin(branchAngle + spinAngle) * r + rz;

        // Deep blue-to-warm-white color gradient
        const coreColor = new THREE.Color('#f0e6d2');
        const midColor = new THREE.Color('#6e8cbe');
        const outerColor = new THREE.Color('#0d1b2a');

        let mixed = coreColor.clone();
        const t = r / radius;
        if (t < 0.3) {
            mixed.lerp(midColor, t / 0.3);
        } else {
            mixed = midColor.clone().lerp(outerColor, (t - 0.3) / 0.7);
        }

        colors[i3] = mixed.r;
        colors[i3 + 1] = mixed.g;
        colors[i3 + 2] = mixed.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Soft-glow star sprite
    const spriteCanvas = document.createElement('canvas');
    spriteCanvas.width = 32;
    spriteCanvas.height = 32;
    const ctx = spriteCanvas.getContext('2d');
    const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.25, 'rgba(200,200,220,0.7)');
    grad.addColorStop(0.6, 'rgba(100,130,180,0.15)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 32, 32);

    const mat = new THREE.PointsMaterial({
        size: 0.12,
        sizeAttenuation: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexColors: true,
        map: new THREE.CanvasTexture(spriteCanvas),
        transparent: true,
        opacity: 1.0
    });

    return { mesh: new THREE.Points(geo, mat), material: mat };
}

const galaxy = createGalaxy();
scene.add(galaxy.mesh);

// ── AMBIENT STARS (deep background) ─────────────────────────────────────────
function createAmbientStars() {
    const count = 1500;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 200;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 200;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 200;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    scene.add(new THREE.Points(geo, new THREE.PointsMaterial({
        size: 0.04,
        color: 0xffffff,
        transparent: true,
        opacity: 0.45,
        depthWrite: false
    })));
}
createAmbientStars();

// ── PROCEDURAL EARTH ────────────────────────────────────────────────────────
function createEarthTexture(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');

    // Ocean gradient
    const oceanGrad = ctx.createLinearGradient(0, 0, 0, h);
    oceanGrad.addColorStop(0, '#0a1628');
    oceanGrad.addColorStop(0.3, '#0e2a50');
    oceanGrad.addColorStop(0.5, '#0c2040');
    oceanGrad.addColorStop(0.7, '#0e2a50');
    oceanGrad.addColorStop(1, '#0a1628');
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(0, 0, w, h);

    // Helper: lat/lon to pixel
    function ll(lat, lon) {
        return [
            ((lon + 180) / 360) * w,
            ((90 - lat) / 180) * h
        ];
    }

    // Draw landmass shape
    function drawLand(points, fill) {
        ctx.beginPath();
        const [sx, sy] = ll(points[0][0], points[0][1]);
        ctx.moveTo(sx, sy);
        for (let i = 1; i < points.length; i++) {
            const [px, py] = ll(points[i][0], points[i][1]);
            ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
    }

    const land = '#1a3a2a';
    const landLight = '#1e4432';
    const landBright = '#244f3a';

    // ── INDIA (detailed shape) ──
    drawLand([
        [35, 74], [34, 72], [32, 72], [30, 70], [28, 68.5],
        [26.5, 70], [24, 69], [23.5, 68], [22, 69], [20, 72.5],
        [18, 73], [15, 73.5], [14, 74.5], [12, 75], [10, 76],
        [8, 77.5], [8, 78], [10, 79], [12, 80], [14, 80],
        [16, 80.5], [18, 84], [20, 86.5], [21, 88], [22, 88.5],
        [24, 89], [26, 90], [27, 88.5], [28, 88], [28, 92],
        [26, 92.5], [24, 93], [22, 93], [20, 93], [22, 97],
        [26, 97], [28, 96], [29, 94], [28.5, 91],
        [30, 82], [32, 78], [33, 76], [35, 74]
    ], landBright);

    // Sri Lanka
    drawLand([
        [9.5, 80], [7, 79.5], [6, 80.5], [7, 82], [9.5, 80]
    ], landLight);

    // ── AFRICA ──
    drawLand([
        [37, -10], [35, 0], [32, 10], [30, 32], [22, 36],
        [14, 42], [10, 42], [12, 50], [5, 42], [0, 42],
        [-5, 40], [-12, 38], [-20, 35], [-25, 33], [-30, 30],
        [-35, 20], [-35, 18], [-30, 28], [-22, 30],
        [-10, 15], [0, 10], [5, 0], [4, -5], [5, -10],
        [10, -15], [20, -18], [30, -10], [37, -10]
    ], land);

    // ── EUROPE ──
    drawLand([
        [45, -10], [48, -5], [50, 0], [51, 5], [54, 10],
        [56, 12], [60, 10], [65, 15], [70, 25], [70, 30],
        [65, 35], [60, 30], [55, 28], [50, 25], [48, 20],
        [46, 15], [44, 12], [42, 5], [43, 0], [45, -10]
    ], land);

    // ── MIDDLE EAST ──
    drawLand([
        [38, 35], [35, 36], [30, 34], [25, 38], [22, 36],
        [15, 44], [12, 45], [13, 50], [18, 56], [22, 58],
        [25, 60], [28, 58], [30, 52], [32, 48], [35, 44],
        [37, 40], [38, 35]
    ], land);

    // ── EAST ASIA ──
    drawLand([
        [55, 75], [50, 80], [45, 90], [40, 100], [35, 105],
        [30, 110], [25, 108], [22, 105], [20, 100],
        [25, 98], [30, 95], [35, 90], [40, 85],
        [45, 80], [50, 78], [55, 75]
    ], land);

    // ── AUSTRALIA ──
    drawLand([
        [-12, 130], [-18, 122], [-22, 114], [-28, 114],
        [-32, 116], [-35, 118], [-38, 146], [-35, 150],
        [-30, 153], [-25, 153], [-18, 147], [-14, 143],
        [-12, 136], [-12, 130]
    ], land);

    // ── AMERICAS (simplified) ──
    drawLand([
        [70, -165], [65, -168], [60, -155], [55, -130],
        [50, -125], [45, -125], [40, -120], [35, -118],
        [30, -115], [25, -110], [30, -100], [35, -95],
        [40, -90], [45, -85], [48, -80], [50, -75],
        [55, -70], [60, -65], [65, -65], [70, -70],
        [72, -90], [70, -120], [70, -140], [70, -165]
    ], land);
    drawLand([
        [25, -100], [20, -100], [15, -90], [10, -80],
        [8, -77], [5, -75], [0, -78], [-5, -80],
        [-15, -75], [-25, -68], [-30, -70], [-35, -72],
        [-40, -73], [-45, -74], [-50, -72], [-55, -68],
        [-55, -66], [-50, -70], [-45, -70], [-40, -65],
        [-30, -52], [-20, -45], [-10, -48], [-5, -50],
        [0, -55], [5, -60], [10, -68], [15, -80],
        [20, -88], [25, -100]
    ], land);

    // Glow dots for major Indian cities (brighter)
    const cities = [
        [12.97, 77.59], [19.08, 72.88], [28.61, 77.23],
        [13.08, 80.27], [22.57, 88.36], [17.38, 78.49],
        [23.02, 72.57], [26.85, 80.95]
    ];
    cities.forEach(([lat, lon]) => {
        const [cx, cy] = ll(lat, lon);
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 6);
        g.addColorStop(0, 'rgba(200,165,92,0.9)');
        g.addColorStop(0.4, 'rgba(200,165,92,0.25)');
        g.addColorStop(1, 'rgba(200,165,92,0)');
        ctx.fillStyle = g;
        ctx.fillRect(cx - 6, cy - 6, 12, 12);
    });

    return new THREE.CanvasTexture(c);
}

// Create Earth group
const earthGroup = new THREE.Group();
const earthRadius = 4;

// Main sphere with procedural texture
const earthGeo = new THREE.SphereGeometry(earthRadius, 64, 64);
const earthTex = createEarthTexture(2048, 1024);
const earthMat = new THREE.MeshPhongMaterial({
    map: earthTex,
    transparent: true,
    opacity: 0,
    shininess: 8
});
const earthMesh = new THREE.Mesh(earthGeo, earthMat);
earthGroup.add(earthMesh);

// Atmosphere glow shell
const atmosGeo = new THREE.SphereGeometry(earthRadius * 1.025, 64, 64);
const atmosMat = new THREE.MeshBasicMaterial({
    color: 0x4488ff,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    depthWrite: false
});
const atmosMesh = new THREE.Mesh(atmosGeo, atmosMat);
earthGroup.add(atmosMesh);

// Bengaluru location pin (gold sphere on surface)
function latLonToVec3(lat, lon, r) {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lon + 180) * (Math.PI / 180);
    return new THREE.Vector3(
        -r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi),
        r * Math.sin(phi) * Math.sin(theta)
    );
}

const pinPos = latLonToVec3(12.97, 77.59, earthRadius * 1.03);
const pinGeo = new THREE.SphereGeometry(0.08, 16, 16);
const pinMat = new THREE.MeshBasicMaterial({
    color: 0xc8a55c,
    transparent: true,
    opacity: 0
});
const pinMesh = new THREE.Mesh(pinGeo, pinMat);
pinMesh.position.copy(pinPos);
earthGroup.add(pinMesh);

// Pin glow (larger, additive)
const pinGlowGeo = new THREE.SphereGeometry(0.22, 16, 16);
const pinGlowMat = new THREE.MeshBasicMaterial({
    color: 0xc8a55c,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
});
const pinGlowMesh = new THREE.Mesh(pinGlowGeo, pinGlowMat);
pinGlowMesh.position.copy(pinPos);
earthGroup.add(pinGlowMesh);

// Lights for the Earth
const sunLight = new THREE.DirectionalLight(0xffffff, 1.2);
sunLight.position.set(5, 3, 5);
scene.add(sunLight);
const ambientLight = new THREE.AmbientLight(0x222244, 0.5);
scene.add(ambientLight);

earthGroup.scale.set(0.01, 0.01, 0.01);
earthGroup.position.set(0, -8, 0); // starts below view
scene.add(earthGroup);

// Earth animation state (driven by scroll)
const earthState = {
    progress: 0,
    visible: false,
    targetRotY: 0,     // will be set during scroll
    baseRotY: 0,
    autoRotSpeed: 0.08
};

// ── MOUSE PARALLAX ──────────────────────────────────────────────────────────
const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
window.addEventListener('mousemove', e => {
    mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2;
    mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2;
});

// ── RENDER LOOP ─────────────────────────────────────────────────────────────
const clock = new THREE.Clock();

function animate() {
    const t = clock.getElapsedTime();

    // Slow galaxy rotation
    galaxy.mesh.rotation.y = t * 0.03;
    galaxy.mesh.rotation.x = 0.15; // slight tilt like reference

    // Smooth mouse lerp
    mouse.x += (mouse.tx - mouse.x) * 0.04;
    mouse.y += (mouse.ty - mouse.y) * 0.04;

    // Only apply mouse parallax to camera when Earth is NOT dominating
    if (earthState.progress < 0.1) {
        camera.position.x = mouse.x * 1.5;
        camera.position.y = -mouse.y * 1.0;
        camera.lookAt(0, 0, 0);
    }

    // Earth auto-rotation when visible but before the zoom-in phase
    if (earthState.visible) {
        earthMesh.rotation.y = earthState.baseRotY + t * earthState.autoRotSpeed;
        // Pulse the pin glow
        const pulse = 0.3 + Math.sin(t * 3) * 0.15;
        pinGlowMat.opacity = pinMat.opacity > 0 ? pulse : 0;
        pinGlowMesh.scale.setScalar(1 + Math.sin(t * 2.5) * 0.3);
    }

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
}
animate();

// ── RESIZE ──────────────────────────────────────────────────────────────────
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

// ==========================================================================
// GSAP + SCROLLTRIGGER ANIMATIONS
// ==========================================================================
gsap.registerPlugin(ScrollTrigger);

// ── Navbar scroll background ────────────────────────────────────────────────
ScrollTrigger.create({
    start: 'top -80',
    onUpdate: self => {
        document.getElementById('navbar').classList.toggle('scrolled', self.progress > 0);
    }
});

// ══════════════════════════════════════════════════════════════════════════════
// EARTH JOURNEY – 5-PHASE SCROLL ANIMATION
// ══════════════════════════════════════════════════════════════════════════════

const earthLabel = document.getElementById('earth-label');

// Bengaluru faces camera when Y rotation ≈ -1.35 rad (longitude 77.6°)
const bengaluruRotY = -1.35;

ScrollTrigger.create({
    trigger: '#earth-journey',
    start: 'top top',
    end: 'bottom bottom',
    scrub: 1,
    onUpdate: (self) => {
        const p = self.progress; // 0 → 1 over 300vh
        earthState.progress = p;

        // ── Phase 1: Galaxy dims + Earth rises (0 → 0.15) ────────────────
        if (p <= 0.15) {
            const t1 = p / 0.15; // 0 → 1
            galaxy.material.opacity = 1 - t1 * 0.85; // 1 → 0.15
            earthMat.opacity = t1;
            atmosMat.opacity = t1 * 0.25;
            earthState.visible = t1 > 0.05;
            const s = 0.01 + t1 * 0.99; // 0.01 → 1
            earthGroup.scale.set(s, s, s);
            earthGroup.position.y = -8 + t1 * 8; // -8 → 0
            earthState.autoRotSpeed = 0.08;
            camera.position.set(mouse.x * 1.5 * (1 - t1), -mouse.y * (1 - t1), 30);
            camera.lookAt(0, 0, 0);
            pinMat.opacity = 0;
            earthLabel.style.opacity = 0;
        }
        // ── Phase 2: Earth fills screen (0.15 → 0.40) ────────────────────
        else if (p <= 0.40) {
            const t2 = (p - 0.15) / 0.25; // 0 → 1
            galaxy.material.opacity = 0.15 - t2 * 0.15; // 0.15 → 0
            earthMat.opacity = 1;
            atmosMat.opacity = 0.25 + t2 * 0.1; // 0.25 → 0.35
            const s = 1 + t2 * 0.6; // 1 → 1.6
            earthGroup.scale.set(s, s, s);
            earthGroup.position.y = 0;
            earthState.autoRotSpeed = 0.08 - t2 * 0.04; // slow down rotation
            camera.position.set(0, 0, 30 - t2 * 8); // 30 → 22
            camera.lookAt(0, 0, 0);
            pinMat.opacity = 0;
            earthLabel.style.opacity = 0;
        }
        // ── Phase 3: Rotate to face Bengaluru (0.40 → 0.65) ─────────────
        else if (p <= 0.65) {
            const t3 = (p - 0.40) / 0.25; // 0 → 1
            const eased = t3 * t3 * (3 - 2 * t3); // smoothstep
            galaxy.material.opacity = 0;
            earthMat.opacity = 1;
            atmosMat.opacity = 0.35;
            const s = 1.6;
            earthGroup.scale.set(s, s, s);
            earthState.autoRotSpeed = 0; // stop auto-rotation during controlled rotate
            earthState.baseRotY = eased * bengaluruRotY;
            earthMesh.rotation.y = earthState.baseRotY;
            camera.position.set(0, 0, 22);
            camera.lookAt(0, 0, 0);
            pinMat.opacity = eased * 0.9;
            earthLabel.style.opacity = 0;
        }
        // ── Phase 4: Zoom into Bengaluru + label (0.65 → 0.82) ──────────
        else if (p <= 0.82) {
            const t4 = (p - 0.65) / 0.17; // 0 → 1
            const eased = t4 * t4 * (3 - 2 * t4);
            galaxy.material.opacity = 0;
            earthMat.opacity = 1;
            atmosMat.opacity = 0.35 + eased * 0.15;
            const s = 1.6 + eased * 1.2; // 1.6 → 2.8
            earthGroup.scale.set(s, s, s);
            earthState.autoRotSpeed = 0;
            earthMesh.rotation.y = bengaluruRotY;
            // Move camera slightly up and right toward India
            camera.position.set(eased * 1, eased * -1.5, 22 - eased * 6); // zoom in
            camera.lookAt(eased * 0.5, eased * -0.8, 0);
            pinMat.opacity = 0.9;
            // Label fades in
            earthLabel.style.opacity = eased;
        }
        // ── Phase 5: Transition out → presence section (0.82 → 1.0) ─────
        else {
            const t5 = (p - 0.82) / 0.18; // 0 → 1
            const eased = t5 * t5 * (3 - 2 * t5);
            galaxy.material.opacity = 0;
            earthMat.opacity = 1 - eased; // fade out
            atmosMat.opacity = (0.5) * (1 - eased);
            const s = (2.8) * (1 - eased * 0.7);
            earthGroup.scale.set(s, s, s);
            earthState.autoRotSpeed = 0;
            earthMesh.rotation.y = bengaluruRotY;
            camera.position.set(
                (1 - eased) * 1,
                (1 - eased) * -1.5,
                16 + eased * 14 // zoom back out
            );
            camera.lookAt(0, 0, 0);
            pinMat.opacity = 0.9 * (1 - eased);
            earthLabel.style.opacity = 1 - eased;
        }
    }
});

// ── Fade galaxy as user scrolls past hero (fallback for non-earth-journey) ──

// ── Scroll cue fade ─────────────────────────────────────────────────────────
gsap.to('.scroll-cue', {
    opacity: 0,
    y: -20,
    scrollTrigger: {
        trigger: '#hero',
        start: 'center center',
        end: 'bottom center',
        scrub: 1
    }
});

// ── Presence section elements ───────────────────────────────────────────────
gsap.from('.presence-left', {
    x: -60, opacity: 0, duration: 1.0, ease: 'power2.out',
    scrollTrigger: { trigger: '.presence-left', start: 'top 85%', toggleActions: 'play none none none' }
});
gsap.from('.presence-right', {
    x: 60, opacity: 0, duration: 1.0, ease: 'power2.out',
    scrollTrigger: { trigger: '.presence-right', start: 'top 85%', toggleActions: 'play none none none' }
});

// ── Welcome section ─────────────────────────────────────────────────────────
gsap.from('.tower-image-wrapper', {
    x: -80, opacity: 0, duration: 1.2, ease: 'power2.out',
    scrollTrigger: { trigger: '.welcome-section', start: 'top 80%', toggleActions: 'play none none none' }
});
gsap.from('.welcome-text-col', {
    x: 80, opacity: 0, duration: 1.2, ease: 'power2.out',
    scrollTrigger: { trigger: '.welcome-section', start: 'top 80%', toggleActions: 'play none none none' }
});

// ── Investment cards ────────────────────────────────────────────────────────
gsap.from('.investment-card', {
    y: 50, opacity: 0, duration: 1.0, ease: 'power2.out',
    scrollTrigger: { trigger: '.investment-section', start: 'top 80%', toggleActions: 'play none none none' }
});
gsap.from('.highlights-card', {
    y: 50, opacity: 0, duration: 1.0, ease: 'power2.out',
    scrollTrigger: { trigger: '.investment-section', start: 'top 80%', toggleActions: 'play none none none' }
});

// ── Stats counter ───────────────────────────────────────────────────────────
const statNumbers = document.querySelectorAll('.stat-number');
const statsAnimated = new Set();

ScrollTrigger.create({
    trigger: '.stats-bar',
    start: 'top 85%',
    onEnter: () => {
        statNumbers.forEach(el => {
            if (statsAnimated.has(el)) return;
            statsAnimated.add(el);
            const target = parseInt(el.dataset.target);
            gsap.to({ val: 0 }, {
                val: target,
                duration: 2,
                ease: 'power2.out',
                onUpdate: function () {
                    el.textContent = Math.round(this.targets()[0].val);
                }
            });
        });
    }
});

// ── Plan cards stagger ──────────────────────────────────────────────────────
gsap.from('.plan-card', {
    y: 60, opacity: 0, duration: 1.0, ease: 'power2.out', stagger: 0.15,
    scrollTrigger: { trigger: '.plans-section', start: 'top 85%', toggleActions: 'play none none none' }
});

// ── Contact section ─────────────────────────────────────────────────────────
gsap.from('.contact-left', {
    x: -60, opacity: 0, duration: 1.0, ease: 'power2.out',
    scrollTrigger: { trigger: '.contact-section', start: 'top 80%', toggleActions: 'play none none none' }
});
gsap.from('.appointment-card', {
    x: 60, opacity: 0, duration: 1.0, ease: 'power2.out',
    scrollTrigger: { trigger: '.contact-section', start: 'top 80%', toggleActions: 'play none none none' }
});

// ── Scroll to top button ────────────────────────────────────────────────────
const scrollTopBtn = document.getElementById('scroll-top-btn');
ScrollTrigger.create({
    start: 'top -600',
    onUpdate: self => {
        scrollTopBtn.classList.toggle('visible', self.progress > 0);
    }
});
scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ── Scroll cue click ────────────────────────────────────────────────────────
document.querySelector('.scroll-cue').addEventListener('click', () => {
    document.getElementById('earth-journey').scrollIntoView({ behavior: 'smooth' });
});

// ==========================================================================
// PLAN DETAIL, BOOKING & CLIENT STORAGE SYSTEM
// ==========================================================================

// ── PLAN DATA ───────────────────────────────────────────────────────────────
const PLANS = {
    'sky-penthouse': {
        id: 'sky-penthouse',
        name: 'Sky Penthouse',
        badge: 'LEVEL 40–50',
        config: '4 BHK + Private Pool • 6,500 Sq. Ft.',
        price: '₹8.5 Cr',
        heroImage: 'living_room.png',
        description: 'The Sky Penthouse is the crown jewel of ABCD Altura — a sprawling 6,500 sq. ft. sanctuary perched between floors 40 and 50. Every inch of this residence exudes opulence, from the double-height living room with 360° panoramic skyline views to the private infinity pool that stretches out into the clouds. Designed for those who settle for nothing less than extraordinary, this 4 BHK masterpiece features imported Italian marble flooring, smart home automation by Crestron, a dedicated home theatre room, and a gourmet chef\'s kitchen with Miele appliances. The master suite offers a walk-in wardrobe and a spa-inspired bathroom with a freestanding marble bathtub.',
        specs: [
            { value: '6,500', label: 'Sq. Ft.' },
            { value: '4 BHK', label: 'Bedrooms' },
            { value: '5', label: 'Bathrooms' },
            { value: '2', label: 'Balconies' },
            { value: '2', label: 'Parking' },
            { value: '40–50', label: 'Floor' }
        ],
        rooms: [
            { name: 'Grand Living Room', image: 'living_room.png', desc: 'Double-height ceiling, 360° panoramic views' },
            { name: 'Master Bedroom', image: 'master_bedroom.png', desc: 'En-suite with walk-in wardrobe & city views' },
            { name: 'Gourmet Kitchen', image: 'kitchen.png', desc: 'Miele appliances, island counter, wine cellar' },
            { name: 'Spa Bathroom', image: 'bathroom.png', desc: 'Freestanding marble tub, rain shower, heated floor' },
            { name: 'Private Terrace', image: 'balcony.png', desc: 'Wrap-around terrace with outdoor dining' },
            { name: 'Infinity Pool', image: 'pool.png', desc: 'Private rooftop infinity pool with skyline view' }
        ],
        amenities: [
            { icon: 'fa-solid fa-person-swimming', name: 'Private Infinity Pool' },
            { icon: 'fa-solid fa-film', name: 'Home Theatre Room' },
            { icon: 'fa-solid fa-wine-glass', name: 'Wine Cellar' },
            { icon: 'fa-solid fa-house-signal', name: 'Smart Home Automation' },
            { icon: 'fa-solid fa-elevator', name: 'Private Elevator' },
            { icon: 'fa-solid fa-fan', name: 'Central AC (VRV)' },
            { icon: 'fa-solid fa-dumbbell', name: 'Private Gym Space' },
            { icon: 'fa-solid fa-shield-halved', name: '24/7 Security' },
            { icon: 'fa-solid fa-car', name: '2 Premium Parking' },
            { icon: 'fa-solid fa-bolt', name: 'Power Backup 100%' },
            { icon: 'fa-solid fa-spa', name: 'Spa-Style Bathrooms' },
            { icon: 'fa-solid fa-concierge-bell', name: 'Concierge Service' }
        ]
    },
    'apex-duplex': {
        id: 'apex-duplex',
        name: 'Apex Duplex',
        badge: 'LEVEL 20–39',
        config: '3 BHK + Smart Automation • 4,800 Sq. Ft.',
        price: '₹5.2 Cr',
        heroImage: 'master_bedroom.png',
        description: 'The Apex Duplex redefines modern luxury living across two expansive floors spanning 4,800 sq. ft. Located on levels 20–39, this 3 BHK duplex features a dramatic double-height living area that floods with natural light, a smart home ecosystem powered by KNX automation, and an open-plan kitchen designed for culinary enthusiasts. The upper level houses three generously sized bedrooms, each with en-suite bathrooms and private balconies offering stunning views. The master suite includes a dressing room, study nook, and a bathroom with both rain shower and soaking tub. Italian porcelain tiles, engineered wood flooring, and floor-to-ceiling glazing come standard.',
        specs: [
            { value: '4,800', label: 'Sq. Ft.' },
            { value: '3 BHK', label: 'Bedrooms' },
            { value: '4', label: 'Bathrooms' },
            { value: '3', label: 'Balconies' },
            { value: '2', label: 'Parking' },
            { value: '20–39', label: 'Floor' }
        ],
        rooms: [
            { name: 'Living & Dining', image: 'living_room.png', desc: 'Double-height open-plan living space' },
            { name: 'Master Suite', image: 'master_bedroom.png', desc: 'King bed, dressing room & study nook' },
            { name: 'Modular Kitchen', image: 'kitchen.png', desc: 'Bosch appliances, breakfast counter, pantry' },
            { name: 'Premium Bathroom', image: 'bathroom.png', desc: 'Rain shower, soaking tub & heated mirror' },
            { name: 'Sky Balcony', image: 'balcony.png', desc: 'Large open balcony with seating area' }
        ],
        amenities: [
            { icon: 'fa-solid fa-house-signal', name: 'KNX Smart Automation' },
            { icon: 'fa-solid fa-stairs', name: 'Duplex Layout' },
            { icon: 'fa-solid fa-fan', name: 'Central AC (VRV)' },
            { icon: 'fa-solid fa-elevator', name: 'High-Speed Elevators' },
            { icon: 'fa-solid fa-dumbbell', name: 'Clubhouse & Gym' },
            { icon: 'fa-solid fa-shield-halved', name: '24/7 Security' },
            { icon: 'fa-solid fa-car', name: '2 Covered Parking' },
            { icon: 'fa-solid fa-bolt', name: 'Power Backup 100%' },
            { icon: 'fa-solid fa-tree', name: 'Landscaped Gardens' },
            { icon: 'fa-solid fa-person-swimming', name: 'Community Pool' }
        ]
    },
    'grand-residence': {
        id: 'grand-residence',
        name: 'Grand Residence',
        badge: 'LEVEL 5–19',
        config: '2.5 BHK + Study • 2,400 Sq. Ft.',
        price: '₹2.45 Cr',
        heroImage: 'kitchen.png',
        description: 'The Grand Residence offers the perfect blend of luxury and practicality in a thoughtfully designed 2,400 sq. ft. layout on floors 5–19. This 2.5 BHK home features a spacious living room that opens onto a large balcony with garden and clubhouse views, a well-equipped modular kitchen with Hafele fittings, and two generous bedrooms with en-suite bathrooms plus a versatile study room that can serve as a home office or nursery. Vitrified tile flooring, premium CP fittings by Grohe, and video door phone come standard. Residents enjoy full access to the clubhouse, swimming pool, gymnasium, children\'s play area, and beautifully landscaped gardens — a lifestyle that\'s truly elevated.',
        specs: [
            { value: '2,400', label: 'Sq. Ft.' },
            { value: '2.5 BHK', label: 'Bedrooms' },
            { value: '3', label: 'Bathrooms' },
            { value: '1', label: 'Balcony' },
            { value: '1', label: 'Parking' },
            { value: '5–19', label: 'Floor' }
        ],
        rooms: [
            { name: 'Living Room', image: 'living_room.png', desc: 'Open-plan living with garden views' },
            { name: 'Master Bedroom', image: 'master_bedroom.png', desc: 'Spacious bedroom with attached bath' },
            { name: 'Kitchen', image: 'kitchen.png', desc: 'Modular kitchen with Hafele fittings' },
            { name: 'Bathroom', image: 'bathroom.png', desc: 'Grohe CP fittings, premium tiles' },
            { name: 'Garden Balcony', image: 'balcony.png', desc: 'Lush garden and clubhouse views' }
        ],
        amenities: [
            { icon: 'fa-solid fa-person-swimming', name: 'Swimming Pool' },
            { icon: 'fa-solid fa-dumbbell', name: 'Fully Equipped Gym' },
            { icon: 'fa-solid fa-child', name: 'Children\'s Play Area' },
            { icon: 'fa-solid fa-tree', name: 'Landscaped Gardens' },
            { icon: 'fa-solid fa-shield-halved', name: '24/7 Security' },
            { icon: 'fa-solid fa-car', name: '1 Covered Parking' },
            { icon: 'fa-solid fa-bolt', name: 'Power Backup' },
            { icon: 'fa-solid fa-gamepad', name: 'Indoor Games Room' },
            { icon: 'fa-solid fa-person-walking', name: 'Jogging Track' },
            { icon: 'fa-solid fa-building', name: 'Club House' }
        ]
    }
};

let currentPlanId = null;
let currentDuplexFloor = 'lower';

// ── BLUEPRINT DATA & SVG LAYOUT GENERATOR ────────────────────────────────────
const BLUEPRINT_ROOMS_META = {
    'sky-penthouse': {
        'living-room': {
            name: 'Grand Living Room',
            dims: "36' x 24'",
            desc: "A breathtaking double-height sanctuary featuring 360° floor-to-ceiling skyline views, premium Greek Thassos marble floors, and bespoke designer chandeliers.",
            tags: ['Double-Height', 'Panoramic Views', 'Greek Marble', 'Climatized VRV'],
            image: 'living_room.png'
        },
        'master-suite': {
            name: 'Master Suite',
            dims: "24' x 20'",
            desc: "An ultra-luxurious private wing featuring engineering walnut hardwood flooring, a bespoke leather-padded king headboard, a spacious walk-in dressing room, and automated morning curtains.",
            tags: ['King Layout', 'Walk-in Wardrobe', 'Walnut Floor', 'Skyline Balcony'],
            image: 'master_bedroom.png'
        },
        'kitchen': {
            name: 'Gourmet Chef\'s Kitchen',
            dims: "18' x 16'",
            desc: "A high-tech culinary space fitted with professional Miele smart appliances, a central white quartz dining island, a dedicated walk-in wine cellar, and integrated touch cabinets.",
            tags: ['Miele Appliances', 'White Quartz Island', 'Walk-in Wine Cellar', 'Pantry Room'],
            image: 'kitchen.png'
        },
        'spa-bathroom': {
            name: 'Spa Bath Oasis',
            dims: "16' x 12'",
            desc: "A sanctuary of relaxation clad in book-matched Italian Statuario marble, featuring a freestanding circular soaking tub, an multi-jet walk-in steam shower, and heated floors.",
            tags: ['Statuario Marble', 'Freestanding Tub', 'Steam Shower', 'Heated Flooring'],
            image: 'bathroom.png'
        },
        'terrace': {
            name: 'Wrap-around Sky Terrace',
            dims: "60' x 12'",
            desc: "An incredible outdoor entertainment space offering lounge seating, glass balustrades for unobstructed views, an outdoor dining bar, and custom ambient lighting.",
            tags: ['Skyscraper Deck', 'Lounge Bar', 'Unobstructed Views', 'Glass Railings'],
            image: 'balcony.png'
        },
        'infinity-pool': {
            name: 'Rooftop Infinity Pool',
            dims: "28' x 10'",
            desc: "A stunning private suspended infinity pool that merges seamlessly with the skyline. Includes automated temperature control and custom mosaic glass tiling.",
            tags: ['Private Pool', 'Heated Water', 'Glass-Edge Suspension', 'Lounge Deck'],
            image: 'pool.png'
        }
    },
    'apex-duplex': {
        lower: {
            'living-room': {
                name: 'Double-Height Living & Dining',
                dims: "28' x 20'",
                desc: "The spectacular double-height lower foyer featuring massive windows, direct entry to the sky balcony, open-plan structural stairs, and smart ambient lighting zones.",
                tags: ['18ft Ceiling', 'Lounge & Dining', 'Sky Balcony Access', 'KNX Automation'],
                image: 'living_room.png'
            },
            'kitchen': {
                name: 'Modular Kitchen & Pantry',
                dims: "14' x 12'",
                desc: "An elegant kitchen featuring integrated Bosch cooking appliances, custom matte-finish storage cabinets, and a convenient breakfast bar counter.",
                tags: ['Bosch Fitted', 'Matte Cabinetry', 'Breakfast Bar', 'Utility Area'],
                image: 'kitchen.png'
            },
            'bedroom-3': {
                name: 'Guest Residence (Bed 3)',
                dims: "16' x 14'",
                desc: "A luxurious and quiet lower-level bedroom with warm wood floors, a built-in wardrobe, and large glass windows offering city-scape views.",
                tags: ['Attached Bathroom', 'Laminate Flooring', 'City Views', 'Double Glazing'],
                image: 'master_bedroom.png'
            },
            'balcony': {
                name: 'Sky Balcony',
                dims: "24' x 8'",
                desc: "A spacious open-air balcony extending from the main living area, perfect for morning coffee, evening tea, or casual reading.",
                tags: ['Deck Seating', 'Planter Box', 'Safety Glass', 'Wind Barrier'],
                image: 'balcony.png'
            }
        },
        upper: {
            'master-suite': {
                name: 'Master Sanctuary Suite',
                dims: "22' x 18'",
                desc: "The primary suite on the upper level, offering absolute privacy, an attached dressing room, a cozy study nook, and a private upper balcony.",
                tags: ['King Bed', 'Attached Dressing', 'Study Nook', 'Sanctuary Balcony'],
                image: 'master_bedroom.png'
            },
            'bedroom-2': {
                name: 'Duplex Bedroom 2',
                dims: "16' x 14'",
                desc: "A beautiful upper-level suite featuring extensive fitted wardrobes, en-suite Grohe bath fittings, and automated temperature sensors.",
                tags: ['En-suite Grohe Bath', 'Wood Decking', 'Fitted Wardrobes', 'City Skyline'],
                image: 'living_room.png'
            },
            'study-room': {
                name: 'Home Office / Study',
                dims: "12' x 10'",
                desc: "A quiet, professional workspace looking down onto the living room through glass panels. Equipped with high-speed fiber lines and soundproofing.",
                tags: ['Soundproof Glass', 'Fiber-Optic Ready', 'Lounge View Void', 'Quiet Area'],
                image: 'kitchen.png'
            },
            'bathroom': {
                name: 'Master Bath Suite',
                dims: "14' x 10'",
                desc: "The luxurious primary bathroom on the upper level, boasting a deep-soaking bathtub, dual vanity sinks, and a rain shower panel.",
                tags: ['Soaking Tub', 'Dual Vanity', 'Rain Shower', 'Anti-Fog Mirrors'],
                image: 'bathroom.png'
            }
        }
    },
    'grand-residence': {
        'living-room': {
            name: 'Open Family Living & Dining',
            dims: "22' x 18'",
            desc: "A beautifully proportioned open family living room that transitions smoothly to the dining alcove and the spacious garden balcony.",
            tags: ['Open Concept', 'Dining Alcove', 'Large Glazed Windows', 'Video Door Phone'],
            image: 'living_room.png'
        },
        'master-bedroom': {
            name: 'Master Bedroom',
            dims: "18' x 14'",
            desc: "A spacious master suite with warm laminate wood flooring, generous floor-to-ceiling closets, and an en-suite bathroom with Grohe CP fixtures.",
            tags: ['Grohe Fixtures', 'Wood Floor', 'Full-Height Closet', 'High Ventilation'],
            image: 'master_bedroom.png'
        },
        'bedroom-2': {
            name: 'Grand Bedroom 2',
            dims: "14' x 12'",
            desc: "A comfortable secondary bedroom featuring large windows, beautiful vitrified tile flooring, and attached storage wardrobes.",
            tags: ['Vitrified Tiles', 'Large Windows', 'Fitted Closets', 'Quiet Facing'],
            image: 'living_room.png'
        },
        'kitchen': {
            name: 'Modular Kitchen',
            dims: "12' x 10'",
            desc: "A highly efficient modular kitchen fitted with premium Hafele storage cabinets, double sink, and a quartz prep counter.",
            tags: ['Hafele Fittings', 'Quartz Counter', 'Double Sink', 'Utility Foyer'],
            image: 'kitchen.png'
        },
        'study': {
            name: 'Study / Home Office',
            dims: "10' x 8'",
            desc: "A cozy and versatile space that can easily serve as a quiet workspace, a creative home office, a library, or a toddler\'s playroom.",
            tags: ['Work Foyer', 'Vastu Friendly', 'Multiple Sockets', 'Compact Layout'],
            image: 'master_bedroom.png'
        },
        'balcony': {
            name: 'Garden & Club Balcony',
            dims: "18' x 6'",
            desc: "A wide outdoor balcony offering direct, elevated views of the landscaped central gardens, walking tracks, and the clubhouse.",
            tags: ['Garden Facing', 'Wide Decking', 'Clubhouse View', 'Glass Railings'],
            image: 'balcony.png'
        }
    }
};

const BLUEPRINT_SVGS = {
    'sky-penthouse': `
        <svg viewBox="0 0 540 380" xmlns="http://www.w3.org/2000/svg">
            <!-- Background Compass & Architectural scale -->
            <g class="blueprint-compass" transform="translate(50, 60)">
                <circle cx="0" cy="0" r="22" stroke-dasharray="2,2"/>
                <line x1="0" y1="-28" x2="0" y2="28" />
                <line x1="-28" y1="0" x2="28" y2="0" />
                <polygon points="0,-28 -5,-12 5,-12" fill="var(--gold-dark)"/>
                <text x="0" y="-32">N</text>
            </g>
            <g transform="translate(20, 365)">
                <line x1="0" y1="0" x2="100" y2="0" class="blueprint-scale-bar" />
                <line x1="0" y1="-3" x2="0" y2="3" class="blueprint-scale-bar" />
                <line x1="50" y1="-3" x2="50" y2="3" class="blueprint-scale-bar" />
                <line x1="100" y1="-3" x2="100" y2="3" class="blueprint-scale-bar" />
                <text x="0" y="-8" class="blueprint-scale-text">SCALE: 1:100</text>
                <text x="90" y="-8" class="blueprint-scale-text">10m</text>
            </g>

            <!-- Outer and Inner architectural wall outlines -->
            <polygon class="blueprint-wall-outer" points="20,20 400,20 400,100 520,100 520,350 20,350" />
            <line x1="160" y1="20" x2="160" y2="350" class="blueprint-wall-inner" />
            <line x1="20" y1="150" x2="160" y2="150" class="blueprint-wall-inner" />
            <line x1="20" y1="250" x2="160" y2="250" class="blueprint-wall-inner" />
            <line x1="290" y1="20" x2="290" y2="150" class="blueprint-wall-inner" />
            <line x1="160" y1="150" x2="400" y2="150" class="blueprint-wall-inner" />
            <line x1="400" y1="100" x2="400" y2="350" class="blueprint-wall-inner" />
            <line x1="290" y1="230" x2="400" y2="230" class="blueprint-wall-inner" />
            <line x1="400" y1="220" x2="520" y2="220" class="blueprint-wall-inner" />
            <line x1="400" y1="100" x2="520" y2="100" class="blueprint-wall-dashed" />
            <line x1="520" y1="220" x2="520" y2="350" class="blueprint-wall-dashed" />
            <line x1="400" y1="350" x2="520" y2="350" class="blueprint-wall-dashed" />

            <!-- Interactive spaces -->
            <!-- Master Suite -->
            <g class="blueprint-room" data-room-id="master-suite">
                <rect class="blueprint-room-shape" x="22" y="22" width="136" height="126" />
                <text x="90" y="80" class="blueprint-room-label">MASTER SUITE</text>
                <text x="90" y="96" class="blueprint-room-label-sub">24' x 20'</text>
            </g>
            <!-- Spa Bathroom -->
            <g class="blueprint-room" data-room-id="spa-bathroom">
                <rect class="blueprint-room-shape" x="22" y="152" width="136" height="96" />
                <text x="90" y="196" class="blueprint-room-label">SPA BATH OASIS</text>
                <text x="90" y="210" class="blueprint-room-label-sub">16' x 12'</text>
            </g>
            <!-- Gourmet Kitchen -->
            <g class="blueprint-room" data-room-id="kitchen">
                <rect class="blueprint-room-shape" x="22" y="252" width="136" height="96" />
                <text x="90" y="296" class="blueprint-room-label">CHEF KITCHEN</text>
                <text x="90" y="310" class="blueprint-room-label-sub">18' x 16'</text>
            </g>
            <!-- Private Elevator / Foyer -->
            <g class="blueprint-room" data-room-id="sky-penthouse" style="pointer-events: none;">
                <rect class="blueprint-room-shape" x="162" y="22" width="126" height="126" fill="rgba(0,0,0,0.2)"/>
                <text x="225" y="80" class="blueprint-room-label" fill="var(--text-muted)">PRIVATE ELEVATOR</text>
                <text x="225" y="96" class="blueprint-room-label-sub">Lobby Area</text>
                <!-- Elevator shaft symbol -->
                <rect x="210" y="105" width="30" height="30" fill="none" stroke="rgba(200,165,92,0.2)" stroke-width="1"/>
                <line x1="210" y1="105" x2="240" y2="135" stroke="rgba(200,165,92,0.2)" stroke-width="1"/>
                <line x1="240" y1="105" x2="210" y2="135" stroke="rgba(200,165,92,0.2)" stroke-width="1"/>
            </g>
            <!-- Bedroom 2 / Guest -->
            <g class="blueprint-room" data-room-id="master-suite">
                <rect class="blueprint-room-shape" x="292" y="22" width="106" height="126" />
                <text x="345" y="80" class="blueprint-room-label">BEDROOM 2</text>
                <text x="345" y="96" class="blueprint-room-label-sub">16' x 14'</text>
            </g>
            <!-- Grand Living Room -->
            <g class="blueprint-room" data-room-id="living-room">
                <rect class="blueprint-room-shape" x="162" y="152" width="236" height="196" />
                <text x="280" y="240" class="blueprint-room-label">GRAND LIVING ROOM</text>
                <text x="280" y="256" class="blueprint-room-label-sub">36' x 24'</text>
            </g>
            <!-- Infinity Pool -->
            <g class="blueprint-room" data-room-id="infinity-pool">
                <rect class="blueprint-room-shape" x="402" y="102" width="116" height="116" fill="rgba(6,130,180,0.03)" stroke="rgba(6,130,180,0.2)" />
                <text x="460" y="156" class="blueprint-room-label" fill="#6e8cbe">INFINITY POOL</text>
                <text x="460" y="170" class="blueprint-room-label-sub" fill="#6e8cbe">28' x 10'</text>
                <!-- Water wave lines -->
                <path d="M410,195 Q420,190 430,195 T450,195 T470,195 T490,195 T510,195" fill="none" stroke="rgba(6,130,180,0.15)" stroke-width="1" />
                <path d="M415,202 Q425,197 435,202 T455,202 T475,202 T495,202 T505,202" fill="none" stroke="rgba(6,130,180,0.1)" stroke-width="1" />
            </g>
            <!-- Sky Terrace -->
            <g class="blueprint-room" data-room-id="terrace">
                <rect class="blueprint-room-shape" x="402" y="222" width="116" height="126" />
                <text x="460" y="280" class="blueprint-room-label">SKY TERRACE</text>
                <text x="460" y="294" class="blueprint-room-label-sub">60' x 12'</text>
            </g>
        </svg>
    `,
    'apex-duplex': {
        lower: `
            <svg viewBox="0 0 540 380" xmlns="http://www.w3.org/2000/svg">
                <!-- Compass & scale -->
                <g class="blueprint-compass" transform="translate(50, 60)">
                    <circle cx="0" cy="0" r="22" stroke-dasharray="2,2"/>
                    <line x1="0" y1="-28" x2="0" y2="28" />
                    <line x1="-28" y1="0" x2="28" y2="0" />
                    <polygon points="0,-28 -5,-12 5,-12" fill="var(--gold-dark)"/>
                    <text x="0" y="-32">N</text>
                </g>
                <g transform="translate(20, 365)">
                    <line x1="0" y1="0" x2="100" y2="0" class="blueprint-scale-bar" />
                    <line x1="0" y1="-3" x2="0" y2="3" class="blueprint-scale-bar" />
                    <line x1="50" y1="-3" x2="50" y2="3" class="blueprint-scale-bar" />
                    <line x1="100" y1="-3" x2="100" y2="3" class="blueprint-scale-bar" />
                    <text x="0" y="-8" class="blueprint-scale-text">SCALE: 1:100</text>
                    <text x="90" y="-8" class="blueprint-scale-text">10m</text>
                </g>

                <!-- Outer & inner walls -->
                <polygon class="blueprint-wall-outer" points="20,40 520,40 520,340 20,340" />
                <line x1="160" y1="40" x2="160" y2="340" class="blueprint-wall-inner" />
                <line x1="20" y1="190" x2="160" y2="190" class="blueprint-wall-inner" />
                <line x1="160" y1="210" x2="340" y2="210" class="blueprint-wall-inner" />
                <line x1="340" y1="40" x2="340" y2="340" class="blueprint-wall-inner" />
                <line x1="340" y1="210" x2="520" y2="210" class="blueprint-wall-dashed" />
                <line x1="520" y1="210" x2="520" y2="340" class="blueprint-wall-dashed" />
                <line x1="340" y1="340" x2="520" y2="340" class="blueprint-wall-dashed" />

                <!-- Rooms Lower level -->
                <!-- Guest Bedroom 3 -->
                <g class="blueprint-room" data-room-id="bedroom-3">
                    <rect class="blueprint-room-shape" x="22" y="42" width="136" height="146" />
                    <text x="90" y="110" class="blueprint-room-label">GUEST RESIDENCE</text>
                    <text x="90" y="124" class="blueprint-room-label-sub">16' x 14'</text>
                </g>
                <!-- Modular Kitchen -->
                <g class="blueprint-room" data-room-id="kitchen">
                    <rect class="blueprint-room-shape" x="22" y="192" width="136" height="146" />
                    <text x="90" y="260" class="blueprint-room-label">MODULAR KITCHEN</text>
                    <text x="90" y="274" class="blueprint-room-label-sub">14' x 12'</text>
                </g>
                <!-- Double-Height Living -->
                <g class="blueprint-room" data-room-id="living-room">
                    <rect class="blueprint-room-shape" x="162" y="42" width="176" height="296" />
                    <text x="250" y="170" class="blueprint-room-label">DOUBLE LIVING & DINING</text>
                    <text x="250" y="184" class="blueprint-room-label-sub">28' x 20'</text>
                    <!-- Staircase icon -->
                    <g stroke="rgba(200,165,92,0.3)" stroke-width="1">
                        <rect x="170" y="55" width="45" height="10" fill="none"/>
                        <line x1="175" y1="55" x2="175" y2="65" />
                        <line x1="180" y1="55" x2="180" y2="65" />
                        <line x1="185" y1="55" x2="185" y2="65" />
                        <line x1="190" y1="55" x2="190" y2="65" />
                        <line x1="195" y1="55" x2="195" y2="65" />
                        <line x1="200" y1="55" x2="200" y2="65" />
                        <line x1="205" y1="55" x2="205" y2="65" />
                        <path d="M211,60 L214,60 L214,90 L170,90" fill="none" stroke-dasharray="2,2"/>
                        <text x="180" y="78" font-size="6" fill="var(--text-muted)">STAIRS UP</text>
                    </g>
                </g>
                <!-- Sky Balcony -->
                <g class="blueprint-room" data-room-id="balcony">
                    <rect class="blueprint-room-shape" x="342" y="212" width="176" height="126" />
                    <text x="430" y="270" class="blueprint-room-label">SKY BALCONY</text>
                    <text x="430" y="284" class="blueprint-room-label-sub">24' x 8'</text>
                </g>
                <!-- Void space block label -->
                <g style="pointer-events: none;">
                    <rect class="blueprint-room-shape" x="342" y="42" width="176" height="166" fill="none" stroke="rgba(200,165,92,0.06)" />
                    <text x="430" y="120" class="blueprint-room-label" fill="var(--text-muted)">GARDEN ALCOVE</text>
                    <text x="430" y="134" class="blueprint-room-label-sub" fill="var(--text-muted)">Lower Level Deck</text>
                </g>
            </svg>
        `,
        upper: `
            <svg viewBox="0 0 540 380" xmlns="http://www.w3.org/2000/svg">
                <!-- Compass & scale -->
                <g class="blueprint-compass" transform="translate(50, 60)">
                    <circle cx="0" cy="0" r="22" stroke-dasharray="2,2"/>
                    <line x1="0" y1="-28" x2="0" y2="28" />
                    <line x1="-28" y1="0" x2="28" y2="0" />
                    <polygon points="0,-28 -5,-12 5,-12" fill="var(--gold-dark)"/>
                    <text x="0" y="-32">N</text>
                </g>
                <g transform="translate(20, 365)">
                    <line x1="0" y1="0" x2="100" y2="0" class="blueprint-scale-bar" />
                    <line x1="0" y1="-3" x2="0" y2="3" class="blueprint-scale-bar" />
                    <line x1="50" y1="-3" x2="50" y2="3" class="blueprint-scale-bar" />
                    <line x1="100" y1="-3" x2="100" y2="3" class="blueprint-scale-bar" />
                    <text x="0" y="-8" class="blueprint-scale-text">SCALE: 1:100</text>
                    <text x="90" y="-8" class="blueprint-scale-text">10m</text>
                </g>

                <!-- Outer & inner walls -->
                <polygon class="blueprint-wall-outer" points="20,40 520,40 520,340 20,340" />
                <line x1="180" y1="40" x2="180" y2="340" class="blueprint-wall-inner" />
                <line x1="20" y1="210" x2="180" y2="210" class="blueprint-wall-inner" />
                <line x1="180" y1="180" x2="340" y2="180" class="blueprint-wall-inner" />
                <line x1="340" y1="40" x2="340" y2="340" class="blueprint-wall-inner" />
                <line x1="340" y1="180" x2="520" y2="180" class="blueprint-wall-inner" />

                <!-- Rooms Upper level -->
                <!-- Master Sanctuary -->
                <g class="blueprint-room" data-room-id="master-suite">
                    <rect class="blueprint-room-shape" x="22" y="42" width="156" height="166" />
                    <text x="100" y="120" class="blueprint-room-label">MASTER SANCTUARY</text>
                    <text x="100" y="134" class="blueprint-room-label-sub">22' x 18'</text>
                </g>
                <!-- Master Bath -->
                <g class="blueprint-room" data-room-id="bathroom">
                    <rect class="blueprint-room-shape" x="22" y="212" width="156" height="126" />
                    <text x="100" y="270" class="blueprint-room-label">MASTER BATH SUITE</text>
                    <text x="100" y="284" class="blueprint-room-label-sub">14' x 10'</text>
                </g>
                <!-- Bedroom 2 -->
                <g class="blueprint-room" data-room-id="bedroom-2">
                    <rect class="blueprint-room-shape" x="182" y="182" width="156" height="156" />
                    <text x="260" y="255" class="blueprint-room-label">BEDROOM 2</text>
                    <text x="260" y="269" class="blueprint-room-label-sub">16' x 14'</text>
                </g>
                <!-- Study Room -->
                <g class="blueprint-room" data-room-id="study-room">
                    <rect class="blueprint-room-shape" x="342" y="182" width="176" height="156" />
                    <text x="430" y="255" class="blueprint-room-label">STUDY / OFFICE</text>
                    <text x="430" y="269" class="blueprint-room-label-sub">12' x 10'</text>
                </g>
                <!-- Open Void Area looking down into Living -->
                <g style="pointer-events: none;">
                    <rect class="blueprint-room-shape" x="182" y="42" width="336" height="136" fill="rgba(0,0,0,0.3)" stroke="rgba(200,165,92,0.1)" stroke-dasharray="4,4" />
                    <text x="350" y="105" class="blueprint-room-label" fill="var(--gold-dark)">VOID LOOKING DOWN</text>
                    <text x="350" y="119" class="blueprint-room-label-sub" fill="var(--text-muted)">Double-Height Foyer Sky-View</text>
                </g>
            </svg>
        `
    },
    'grand-residence': `
        <svg viewBox="0 0 540 380" xmlns="http://www.w3.org/2000/svg">
            <!-- Compass & scale -->
            <g class="blueprint-compass" transform="translate(50, 60)">
                <circle cx="0" cy="0" r="22" stroke-dasharray="2,2"/>
                <line x1="0" y1="-28" x2="0" y2="28" />
                <line x1="-28" y1="0" x2="28" y2="0" />
                <polygon points="0,-28 -5,-12 5,-12" fill="var(--gold-dark)"/>
                <text x="0" y="-32">N</text>
            </g>
            <g transform="translate(20, 365)">
                <line x1="0" y1="0" x2="100" y2="0" class="blueprint-scale-bar" />
                <line x1="0" y1="-3" x2="0" y2="3" class="blueprint-scale-bar" />
                <line x1="50" y1="-3" x2="50" y2="3" class="blueprint-scale-bar" />
                <line x1="100" y1="-3" x2="100" y2="3" class="blueprint-scale-bar" />
                <text x="0" y="-8" class="blueprint-scale-text">SCALE: 1:100</text>
                <text x="90" y="-8" class="blueprint-scale-text">10m</text>
            </g>

            <!-- Outer & inner walls -->
            <polygon class="blueprint-wall-outer" points="20,30 520,30 520,350 20,350" />
            <line x1="160" y1="30" x2="160" y2="350" class="blueprint-wall-inner" />
            <line x1="20" y1="190" x2="160" y2="190" class="blueprint-wall-inner" />
            <line x1="160" y1="210" x2="340" y2="210" class="blueprint-wall-inner" />
            <line x1="340" y1="30" x2="340" y2="350" class="blueprint-wall-inner" />
            <line x1="340" y1="230" x2="520" y2="230" class="blueprint-wall-inner" />
            <line x1="340" y1="350" x2="520" y2="350" class="blueprint-wall-dashed" />

            <!-- Rooms -->
            <!-- Master Bedroom -->
            <g class="blueprint-room" data-room-id="master-bedroom">
                <rect class="blueprint-room-shape" x="22" y="32" width="138" height="156" />
                <text x="91" y="105" class="blueprint-room-label">MASTER BEDROOM</text>
                <text x="91" y="119" class="blueprint-room-label-sub">18' x 14'</text>
            </g>
            <!-- Grand Bedroom 2 -->
            <g class="blueprint-room" data-room-id="bedroom-2">
                <rect class="blueprint-room-shape" x="22" y="192" width="138" height="156" />
                <text x="91" y="265" class="blueprint-room-label">BEDROOM 2</text>
                <text x="91" y="279" class="blueprint-room-label-sub">14' x 12'</text>
            </g>
            <!-- Family Living & Dining -->
            <g class="blueprint-room" data-room-id="living-room">
                <rect class="blueprint-room-shape" x="162" y="32" width="176" height="316" />
                <text x="250" y="180" class="blueprint-room-label">LIVING & DINING</text>
                <text x="250" y="194" class="blueprint-room-label-sub">22' x 18'</text>
            </g>
            <!-- Modular Kitchen -->
            <g class="blueprint-room" data-room-id="kitchen">
                <rect class="blueprint-room-shape" x="342" y="32" width="176" height="96" />
                <text x="430" y="75" class="blueprint-room-label">MODULAR KITCHEN</text>
                <text x="430" y="89" class="blueprint-room-label-sub">12' x 10'</text>
            </g>
            <!-- Study Room -->
            <g class="blueprint-room" data-room-id="study">
                <rect class="blueprint-room-shape" x="342" y="130" width="176" height="98" />
                <text x="430" y="175" class="blueprint-room-label">STUDY / OFFICE</text>
                <text x="430" y="189" class="blueprint-room-label-sub">10' x 8'</text>
            </g>
            <!-- Garden Balcony -->
            <g class="blueprint-room" data-room-id="balcony">
                <rect class="blueprint-room-shape" x="342" y="232" width="176" height="116" />
                <text x="430" y="285" class="blueprint-room-label">GARDEN BALCONY</text>
                <text x="430" y="299" class="blueprint-room-label-sub">18' x 6'</text>
            </g>
        </svg>
    `
};

// ── TAB SWITCHER (Blueprint vs Gallery) ──────────────────────────────────────
function switchPlanView(view) {
    const blueprintBtn = document.getElementById('tab-btn-blueprint');
    const galleryBtn = document.getElementById('tab-btn-gallery');
    const blueprintPane = document.getElementById('plan-blueprint-view');
    const galleryPane = document.getElementById('plan-gallery-view');

    if (!blueprintBtn || !galleryBtn || !blueprintPane || !galleryPane) return;

    if (view === 'blueprint') {
        blueprintBtn.classList.add('active');
        galleryBtn.classList.remove('active');
        blueprintPane.style.display = 'block';
        galleryPane.style.display = 'none';
    } else {
        blueprintBtn.classList.remove('active');
        galleryBtn.classList.add('active');
        blueprintPane.style.display = 'none';
        galleryPane.style.display = 'block';
    }
}

// ── DUPLEX FLOOR SWITCHER ────────────────────────────────────────────────────
function switchDuplexFloor(floor) {
    if (currentPlanId !== 'apex-duplex') return;
    currentDuplexFloor = floor;

    const lowerBtn = document.getElementById('floor-btn-lower');
    const upperBtn = document.getElementById('floor-btn-upper');

    if (lowerBtn && upperBtn) {
        if (floor === 'lower') {
            lowerBtn.classList.add('active');
            upperBtn.classList.remove('active');
        } else {
            lowerBtn.classList.remove('active');
            upperBtn.classList.add('active');
        }
    }

    renderCurrentBlueprint();
    resetBlueprintSidebar();
}

// ── RENDER DYNAMIC SVG BLUEPRINT & BIND EVENT HANDLERS ──────────────────────
function renderCurrentBlueprint() {
    const wrap = document.getElementById('blueprint-interactive-wrap');
    if (!wrap || !currentPlanId) return;

    let svgContent = '';
    if (currentPlanId === 'apex-duplex') {
        svgContent = BLUEPRINT_SVGS['apex-duplex'][currentDuplexFloor];
    } else {
        svgContent = BLUEPRINT_SVGS[currentPlanId] || '';
    }

    wrap.innerHTML = svgContent;

    // Bind event listeners to new SVG nodes
    const rooms = wrap.querySelectorAll('.blueprint-room');
    rooms.forEach(r => {
        const roomId = r.getAttribute('data-room-id');
        let meta = null;
        
        if (currentPlanId === 'apex-duplex') {
            meta = BLUEPRINT_ROOMS_META['apex-duplex'][currentDuplexFloor][roomId];
        } else {
            meta = BLUEPRINT_ROOMS_META[currentPlanId]?.[roomId];
        }

        if (!meta) return;

        // Hover effect to inspect room details
        r.addEventListener('mouseenter', () => {
            // Remove active classes on other rooms
            rooms.forEach(o => o.classList.remove('active'));
            r.classList.add('active');
            updateBlueprintSidebar(meta);
        });

        // Click to open high-res lightbox photo of that room
        r.addEventListener('click', () => {
            openLightbox(meta.image, meta.name);
        });
    });
}

// ── SIDEBAR INSPECTOR HELPERS ────────────────────────────────────────────────
function updateBlueprintSidebar(meta) {
    const sidebarName = document.getElementById('blueprint-sidebar-room-name');
    const sidebarDims = document.getElementById('blueprint-sidebar-room-dims');
    const sidebarDesc = document.getElementById('blueprint-sidebar-room-desc');
    const sidebarTags = document.getElementById('blueprint-sidebar-room-tags');

    if (!sidebarName || !sidebarDims || !sidebarDesc || !sidebarTags) return;

    sidebarName.textContent = meta.name;
    sidebarDims.textContent = meta.dims;
    sidebarDesc.textContent = meta.desc;

    if (meta.tags && meta.tags.length > 0) {
        sidebarTags.innerHTML = meta.tags.map((t, idx) => `
            <span class="${idx === 0 ? 'gold-tag' : ''}">${t}</span>
        `).join('');
    } else {
        sidebarTags.innerHTML = '<span class="blueprint-tag-placeholder">—</span>';
    }
}

function resetBlueprintSidebar() {
    const sidebarName = document.getElementById('blueprint-sidebar-room-name');
    const sidebarDims = document.getElementById('blueprint-sidebar-room-dims');
    const sidebarDesc = document.getElementById('blueprint-sidebar-room-desc');
    const sidebarTags = document.getElementById('blueprint-sidebar-room-tags');

    if (!sidebarName || !sidebarDims || !sidebarDesc || !sidebarTags) return;

    sidebarName.textContent = 'Hover over room';
    sidebarDims.textContent = 'Select area';
    sidebarDesc.textContent = 'Move your cursor over the technical layout on the left to inspect architectural details, dimensions, and highlights of each space. Click any room area to view its photo representation.';
    sidebarTags.innerHTML = '<span class="blueprint-tag-placeholder">—</span>';
}

// ── OPEN PLAN DETAIL ────────────────────────────────────────────────────────
function openPlanDetail(planId) {
    const plan = PLANS[planId];
    if (!plan) return;
    currentPlanId = planId;
    currentDuplexFloor = 'lower';

    // Hero
    const hero = document.getElementById('plan-detail-hero');
    hero.style.backgroundImage = `url('${plan.heroImage}')`;
    document.getElementById('plan-detail-badge').textContent = plan.badge;
    document.getElementById('plan-detail-title').textContent = plan.name;
    document.getElementById('plan-detail-config').textContent = plan.config;
    document.getElementById('plan-detail-desc').textContent = plan.description;
    document.getElementById('plan-detail-price').textContent = plan.price;

    // Specs bar
    const specsBar = document.getElementById('plan-detail-specs-bar');
    specsBar.innerHTML = plan.specs.map(s => `
        <div class="plan-detail-spec">
            <span class="plan-detail-spec-value">${s.value}</span>
            <span class="plan-detail-spec-label">${s.label}</span>
        </div>
    `).join('');

    // Room gallery
    const roomGrid = document.getElementById('room-gallery-grid');
    roomGrid.innerHTML = plan.rooms.map(r => `
        <div class="room-card" onclick="openLightbox('${r.image}', '${r.name}')">
            <div class="room-card-zoom"><i class="fa-solid fa-expand"></i></div>
            <img class="room-card-img" src="${r.image}" alt="${r.name}" loading="lazy">
            <div class="room-card-info">
                <div class="room-card-name">${r.name}</div>
                <div class="room-card-desc">${r.desc}</div>
            </div>
        </div>
    `).join('');

    // Amenities
    const amenGrid = document.getElementById('amenities-grid');
    amenGrid.innerHTML = plan.amenities.map(a => `
        <div class="amenity-item">
            <i class="${a.icon}"></i>
            <span>${a.name}</span>
        </div>
    `).join('');

    // Configure Duplex level switchers
    const floorSwitcher = document.getElementById('blueprint-floor-switcher');
    if (floorSwitcher) {
        if (planId === 'apex-duplex') {
            floorSwitcher.style.display = 'flex';
            const lowerBtn = document.getElementById('floor-btn-lower');
            const upperBtn = document.getElementById('floor-btn-upper');
            if (lowerBtn && upperBtn) {
                lowerBtn.classList.add('active');
                upperBtn.classList.remove('active');
            }
        } else {
            floorSwitcher.style.display = 'none';
        }
    }

    // Default back to Blueprint 2D view
    switchPlanView('blueprint');
    
    // Render dynamic floor plan SVG
    renderCurrentBlueprint();
    resetBlueprintSidebar();

    // Show modal
    const modal = document.getElementById('plan-detail-modal');
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';

    // Reset scroll position
    document.querySelector('.plan-detail-scroll').scrollTop = 0;
}

function closePlanDetail() {
    document.getElementById('plan-detail-modal').style.display = 'none';
    document.body.style.overflow = '';
}

// ── IMAGE LIGHTBOX ──────────────────────────────────────────────────────────
function openLightbox(imgSrc, caption) {
    document.getElementById('lightbox-img').src = imgSrc;
    document.getElementById('lightbox-caption').textContent = caption;
    document.getElementById('image-lightbox').style.display = 'flex';
}

function closeLightbox() {
    document.getElementById('image-lightbox').style.display = 'none';
}

// ── BOOKING MODAL ───────────────────────────────────────────────────────────
function openBookingModal() {
    const plan = PLANS[currentPlanId];
    if (plan) {
        document.getElementById('booking-selected-plan').innerHTML =
            `<i class="fa-solid fa-building"></i> ${plan.name} — ${plan.config}`;
    }
    document.getElementById('booking-modal').style.display = 'flex';
    document.querySelector('.booking-scroll').scrollTop = 0;
}

function closeBookingModal() {
    document.getElementById('booking-modal').style.display = 'none';
}

// ── GENERATE BOOKING ID ─────────────────────────────────────────────────────
function generateBookingId() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let id = 'BK-';
    for (let i = 0; i < 6; i++) {
        id += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return id;
}

// ── HANDLE BOOKING SUBMIT ───────────────────────────────────────────────────
function handleBookingSubmit(event) {
    event.preventDefault();

    const plan = PLANS[currentPlanId];
    const bookingId = generateBookingId();
    const now = new Date();

    const booking = {
        id: bookingId,
        timestamp: now.toISOString(),
        timestampReadable: now.toLocaleString('en-IN', {
            dateStyle: 'medium',
            timeStyle: 'short'
        }),
        plan: plan ? plan.name : 'Not specified',
        planConfig: plan ? plan.config : '',
        planPrice: plan ? plan.price : '',
        client: {
            fullName: document.getElementById('b-fullname').value.trim(),
            email: document.getElementById('b-email').value.trim(),
            phone: document.getElementById('b-phone').value.trim(),
            altPhone: document.getElementById('b-altphone').value.trim(),
            address: document.getElementById('b-address').value.trim(),
            city: document.getElementById('b-city').value.trim(),
            state: document.getElementById('b-state').value.trim(),
            pinCode: document.getElementById('b-pin').value.trim()
        },
        preferences: {
            paymentPlan: document.getElementById('b-payment-plan').value,
            budgetRange: document.getElementById('b-budget').value,
            specialRequirements: document.getElementById('b-requirements').value.trim()
        }
    };

    // Save to localStorage
    saveBooking(booking);

    // Reset form
    document.getElementById('booking-form').reset();

    // Close booking modal
    closeBookingModal();

    // Show success toast
    showSuccessToast(bookingId);

    return false;
}

// ── LOCAL STORAGE ───────────────────────────────────────────────────────────
function saveBooking(booking) {
    let bookings = getBookings();
    bookings.unshift(booking); // newest first
    localStorage.setItem('abcd_bookings', JSON.stringify(bookings));
}

function getBookings() {
    const data = localStorage.getItem('abcd_bookings');
    if (!data) return [];
    try {
        return JSON.parse(data);
    } catch (e) {
        return [];
    }
}

// ── SUCCESS TOAST ───────────────────────────────────────────────────────────
function showSuccessToast(bookingId) {
    document.getElementById('success-booking-id').textContent = `Booking ID: ${bookingId}`;
    document.getElementById('booking-success-toast').style.display = 'flex';
}

function closeSuccessToast() {
    document.getElementById('booking-success-toast').style.display = 'none';
    // Also close plan detail if open
    closePlanDetail();
}

// ── BOOKINGS ADMIN PANEL ────────────────────────────────────────────────────
function openBookingsPanel() {
    const bookings = getBookings();
    const wrap = document.getElementById('bookings-table-wrap');
    const empty = document.getElementById('bookings-empty');
    const count = document.getElementById('bookings-count');

    count.textContent = `${bookings.length} booking${bookings.length !== 1 ? 's' : ''}`;

    if (bookings.length === 0) {
        empty.style.display = 'block';
        // Remove any existing entries
        wrap.querySelectorAll('.booking-entry').forEach(e => e.remove());
    } else {
        empty.style.display = 'none';
        // Build entries
        let html = '';
        bookings.forEach(b => {
            html += `
                <div class="booking-entry">
                    <div class="booking-entry-header">
                        <span class="booking-entry-id">${b.id}</span>
                        <span class="booking-entry-plan"><i class="fa-solid fa-building"></i> ${b.plan}</span>
                        <span class="booking-entry-time">${b.timestampReadable}</span>
                    </div>
                    <div class="booking-entry-grid">
                        <div class="booking-entry-field">
                            <span class="booking-entry-field-label">Full Name</span>
                            <span class="booking-entry-field-value">${b.client.fullName}</span>
                        </div>
                        <div class="booking-entry-field">
                            <span class="booking-entry-field-label">Email</span>
                            <span class="booking-entry-field-value">${b.client.email}</span>
                        </div>
                        <div class="booking-entry-field">
                            <span class="booking-entry-field-label">Phone</span>
                            <span class="booking-entry-field-value">${b.client.phone}</span>
                        </div>
                        <div class="booking-entry-field">
                            <span class="booking-entry-field-label">Alt. Phone</span>
                            <span class="booking-entry-field-value">${b.client.altPhone || '—'}</span>
                        </div>
                        <div class="booking-entry-field">
                            <span class="booking-entry-field-label">Address</span>
                            <span class="booking-entry-field-value">${b.client.address}</span>
                        </div>
                        <div class="booking-entry-field">
                            <span class="booking-entry-field-label">City</span>
                            <span class="booking-entry-field-value">${b.client.city}</span>
                        </div>
                        <div class="booking-entry-field">
                            <span class="booking-entry-field-label">State</span>
                            <span class="booking-entry-field-value">${b.client.state}</span>
                        </div>
                        <div class="booking-entry-field">
                            <span class="booking-entry-field-label">PIN Code</span>
                            <span class="booking-entry-field-value">${b.client.pinCode}</span>
                        </div>
                        <div class="booking-entry-field">
                            <span class="booking-entry-field-label">Plan</span>
                            <span class="booking-entry-field-value">${b.planConfig || b.plan}</span>
                        </div>
                        <div class="booking-entry-field">
                            <span class="booking-entry-field-label">Price</span>
                            <span class="booking-entry-field-value">${b.planPrice || '—'}</span>
                        </div>
                        <div class="booking-entry-field">
                            <span class="booking-entry-field-label">Payment Plan</span>
                            <span class="booking-entry-field-value">${formatPaymentPlan(b.preferences.paymentPlan)}</span>
                        </div>
                        <div class="booking-entry-field">
                            <span class="booking-entry-field-label">Budget Range</span>
                            <span class="booking-entry-field-value">${formatBudget(b.preferences.budgetRange)}</span>
                        </div>
                        ${b.preferences.specialRequirements ? `
                        <div class="booking-entry-field" style="grid-column: 1 / -1;">
                            <span class="booking-entry-field-label">Special Requirements</span>
                            <span class="booking-entry-field-value">${b.preferences.specialRequirements}</span>
                        </div>` : ''}
                    </div>
                </div>
            `;
        });
        wrap.innerHTML = html;
    }

    document.getElementById('bookings-panel').style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

function closeBookingsPanel() {
    document.getElementById('bookings-panel').style.display = 'none';
    document.body.style.overflow = '';
}

// ── FORMATTERS ──────────────────────────────────────────────────────────────
function formatPaymentPlan(val) {
    const map = {
        'full-payment': 'Full Payment (5% Discount)',
        'construction-linked': 'Construction-Linked Plan',
        'flexi-plan': 'Flexi Payment Plan',
        'bank-loan': 'Bank Loan / EMI',
        'down-payment-emi': 'Down Payment + EMI'
    };
    return map[val] || val || '—';
}

function formatBudget(val) {
    const map = {
        '2-3cr': '₹2 – 3 Crore',
        '3-5cr': '₹3 – 5 Crore',
        '5-8cr': '₹5 – 8 Crore',
        '8-10cr': '₹8 – 10 Crore',
        '10cr+': '₹10 Crore+'
    };
    return map[val] || val || '—';
}

// ── KEYBOARD SHORTCUT (ESC to close modals) ─────────────────────────────────
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        // Close in order of z-index priority
        if (document.getElementById('image-lightbox').style.display !== 'none') {
            closeLightbox();
        } else if (document.getElementById('booking-success-toast').style.display !== 'none') {
            closeSuccessToast();
        } else if (document.getElementById('booking-modal').style.display !== 'none') {
            closeBookingModal();
        } else if (document.getElementById('bookings-panel').style.display !== 'none') {
            closeBookingsPanel();
        } else if (document.getElementById('plan-detail-modal').style.display !== 'none') {
            closePlanDetail();
        }
    }
});

// ── CLICK OUTSIDE MODAL TO CLOSE ────────────────────────────────────────────
document.getElementById('plan-detail-modal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closePlanDetail();
});
document.getElementById('booking-modal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeBookingModal();
});
document.getElementById('bookings-panel').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeBookingsPanel();
});// ── MOBILE NAV DRAWER ─────────────────────────────────────────────────────────
function toggleMobileNav() {
    const drawer = document.getElementById('mobile-nav-drawer');
    const overlay = document.getElementById('mobile-nav-overlay');
    const btn = document.getElementById('hamburger-btn');
    const isOpen = drawer.classList.contains('open');
    if (isOpen) {
        closeMobileNav();
    } else {
        drawer.classList.add('open');
        overlay.classList.add('open');
        btn.classList.add('open');
        document.body.style.overflow = 'hidden';
    }
}

function closeMobileNav() {
    const drawer = document.getElementById('mobile-nav-drawer');
    const overlay = document.getElementById('mobile-nav-overlay');
    const btn = document.getElementById('hamburger-btn');
    drawer.classList.remove('open');
    overlay.classList.remove('open');
    btn.classList.remove('open');
    document.body.style.overflow = '';
}

// ── APPOINTMENT FORM ────────────────────────────────────────────────────────────
function handleAppointmentSubmit(e) {
    e.preventDefault();
    // Set min date on date field to today
    const form = e.target;
    form.reset();
    const toast = document.getElementById('apt-success-toast');
    toast.style.display = 'flex';
    setTimeout(() => { toast.style.display = 'none'; }, 5000);
}

// Set min date for appointment date picker to today
(function() {
    const dateInput = document.getElementById('apt-date');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.min = today;
    }
})();
