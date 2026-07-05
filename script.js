const rotatingContainer = document.getElementById('rotatingContainer');
const galaxy = document.getElementById('galaxy');

const messages = [
    "Em à",
    "Em là người đặc biệt 💖",
    "Anh yêu em",
    "Mãi yêu"
];
const textColor = "#ff7487";

const imageURLs = [
    "pic1.jpg",
    "pic2.jpg",
    "pic3.jpg"
]; // --- SỬA Ở ĐÂY: Thêm URL ảnh vào mảng, nhớ đặt tên file chính xác, tuỳ số lượng ---

const icons = ["❤️", "❤", "💗"];

const maxParticles = 150;
const activeParticles = new Set();

function createTextParticle() {
    if (activeParticles.size >= maxParticles) return;
    const el = document.createElement('div');
    const isIcon = Math.random() < 0.3;
    el.className = 'text-particle';
    el.textContent = isIcon
        ? icons[Math.floor(Math.random() * icons.length)]
        : messages[Math.floor(Math.random() * messages.length)];
    el.style.fontSize = (isIcon ? 20 : 18) + Math.random() * 10 + 'px';
    el.style.color = textColor;
    el.style.opacity = 0;

    rotatingContainer.appendChild(el);

    const w = el.offsetWidth || 50;
    el.style.left = Math.random() * (window.innerWidth - w) + 'px';
    const translateZ = -Math.random() * 300;
    const startY = -30, endY = window.innerHeight + 30;
    const duration = 8000 + Math.random() * 4000;
    const t0 = performance.now();

    function anim(t) {
        const dt = t - t0;
        if (dt < duration) {
            const p = dt / duration;
            el.style.transform = `translateY(${startY + p * (endY - startY)}px) translateZ(${translateZ}px)`;
            el.style.opacity = p < 0.1 ? p * 10 : (p > 0.9 ? (1 - p) * 10 : 1);
            requestAnimationFrame(anim);
        } else {
            el.remove();
            activeParticles.delete(el);
        }
    }

    activeParticles.add(el);
    requestAnimationFrame(anim);
}

function createImageParticle() {
    if (activeParticles.size >= maxParticles) return;
    const el = document.createElement('img');

    // --- SỬA Ở ĐÂY: Lấy ngẫu nhiên một ảnh từ mảng ---
    const randomImageURL = imageURLs[Math.floor(Math.random() * imageURLs.length)];
    el.src = randomImageURL;
    // --------------------------------------------------

    el.className = 'image-particle';
    el.style.opacity = 0;

    rotatingContainer.appendChild(el);

    const w = el.offsetWidth || 40;
    el.style.left = Math.random() * (window.innerWidth - w) + 'px';

    const translateZ = -Math.random() * 300;
    const startY = -50, endY = window.innerHeight + 50;
    const duration = 8000 + Math.random() * 4000;
    const t0 = performance.now();

    function anim(t) {
        const dt = t - t0;
        if (dt < duration) {
            const p = dt / duration;
            el.style.transform = `translateY(${startY + p * (endY - startY)}px) translateZ(${translateZ}px)`;
            el.style.opacity = p < 0.1 ? p * 10 : (p > 0.9 ? (1 - p) * 10 : 1);
            requestAnimationFrame(anim);
        } else {
            el.remove();
            activeParticles.delete(el);
        }
    }

    activeParticles.add(el);
    requestAnimationFrame(anim);
}

// Thiết lập Three.js cho hiệu ứng Galaxy
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 150;
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0x000000, 0);
galaxy.appendChild(renderer.domElement);

const starsCount = 500;
const geometry = new THREE.BufferGeometry();
const positions = new Float32Array(starsCount * 3);
for (let i = 0; i < starsCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 400;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 400;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 400;
}
geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

const textureLoader = new THREE.TextureLoader();
const starTexture = textureLoader.load('https://threejs.org/examples/textures/sprites/disc.png');

const material = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.5,
    map: starTexture,
    transparent: true,
    alphaTest: 0.2,
    depthWrite: false
});

const stars = new THREE.Points(geometry, material);
scene.add(stars);

function animateStars() {
    requestAnimationFrame(animateStars);
    renderer.render(scene, camera);
}
animateStars();

// Khởi chạy vòng lặp tạo hiệu ứng khi load xong trang
window.addEventListener('DOMContentLoaded', () => {
    setInterval(() => {
        for (let i = 0; i < 4; i++) {
            createTextParticle();
            if (Math.random() < 0.5) createImageParticle();
        }
    }, 300);
});

// Xử lý phát nhạc khi click vào màn hình
let audioStarted = false;
document.body.addEventListener('click', () => {
    if (audioStarted) return;
    const audio = new Audio('./music.mp3');
    audio.loop = true;
    audio.play().catch(() => {
        console.log("Không thể phát nhạc tự động.");
    });
    audioStarted = true;
});

document.addEventListener('mousemove', (e) => {
    const cx = window.innerWidth / 2, cy = window.innerHeight / 2;
    const rotY = ((e.clientX - cx) / cx) * 10;
    const rotX = (-(e.clientY - cy) / cy) * 10;
    rotatingContainer.style.transform =
        `translate(-50%, -50%) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
});

// Xử lý khi resize kích thước trình duyệt
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});