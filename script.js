const panels = [...document.querySelectorAll(".panel")];

function showPanel(id) {
  panels.forEach((panel) => panel.classList.toggle("active", panel.id === id));
  document.getElementById(id)?.scrollTo?.(0, 0);
}

const lockForm = document.getElementById("lock-form");
const accessCode = document.getElementById("access-code");
const accessError = document.getElementById("access-error");

lockForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (accessCode.value === "2027") {
    accessError.textContent = "";
    launchFireworks();
    showPanel("hero");
  } else {
    accessError.textContent = "الرمز غير صحيح — حاولي تاني";
    accessCode.select();
  }
});

document.getElementById("start-button").addEventListener("click", () => showPanel("countdown"));
document.getElementById("story-button").addEventListener("click", () => showPanel("story"));
document.querySelectorAll("[data-go]").forEach((button) => {
  button.addEventListener("click", () => showPanel(button.dataset.go));
});
document.getElementById("restart-button").addEventListener("click", () => showPanel("hero"));

const egyptTarget = new Date("2027-01-01T00:00:00+02:00").getTime();
let celebrationPlayed = false;

function updateCountdown() {
  const remaining = Math.max(0, egyptTarget - Date.now());
  document.getElementById("days").textContent = String(Math.floor(remaining / 86400000)).padStart(3, "0");
  document.getElementById("hours").textContent = String(Math.floor((remaining % 86400000) / 3600000)).padStart(2, "0");
  document.getElementById("minutes").textContent = String(Math.floor((remaining % 3600000) / 60000)).padStart(2, "0");
  document.getElementById("seconds").textContent = String(Math.floor((remaining % 60000) / 1000)).padStart(2, "0");
  if (remaining === 0 && !celebrationPlayed) {
    celebrationPlayed = true;
    launchFireworks();
  }
}

updateCountdown();
setInterval(updateCountdown, 1000);

const letterCards = [...document.querySelectorAll(".letter-card")];
let letterIndex = 0;

function showLetter(index) {
  letterIndex = (index + letterCards.length) % letterCards.length;
  letterCards.forEach((card, i) => card.classList.toggle("active", i === letterIndex));
  document.getElementById("letter-index").textContent =
    `${String(letterIndex + 1).padStart(2, "0")} / ${String(letterCards.length).padStart(2, "0")}`;
}

document.getElementById("letter-prev").addEventListener("click", () => showLetter(letterIndex - 1));
document.getElementById("letter-next").addEventListener("click", () => showLetter(letterIndex + 1));

let letterTouchStart = 0;
document.querySelector(".letter-slider").addEventListener("touchstart", (event) => {
  letterTouchStart = event.changedTouches[0].clientX;
}, { passive: true });
document.querySelector(".letter-slider").addEventListener("touchend", (event) => {
  const distance = event.changedTouches[0].clientX - letterTouchStart;
  if (Math.abs(distance) > 45) showLetter(letterIndex + (distance < 0 ? 1 : -1));
}, { passive: true });

const video = document.getElementById("story-video");
const videoFile = document.getElementById("video-file");

function loadVideo(file) {
  if (!file || !file.type.startsWith("video/")) return;
  if (video._url) URL.revokeObjectURL(video._url);
  video._url = URL.createObjectURL(file);
  video.src = video._url;
  video.load();
}

videoFile.addEventListener("change", () => loadVideo(videoFile.files[0]));

const soundButton = document.getElementById("sound-button");
let audioContext;
let masterGain;
let musicTimer;
let musicPlaying = false;

function scheduleNote(frequency, delay, duration = 2.2) {
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = "sine";
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0, audioContext.currentTime + delay);
  gain.gain.linearRampToValueAtTime(.018, audioContext.currentTime + delay + .3);
  gain.gain.exponentialRampToValueAtTime(.001, audioContext.currentTime + delay + duration);
  oscillator.connect(gain).connect(masterGain);
  oscillator.start(audioContext.currentTime + delay);
  oscillator.stop(audioContext.currentTime + delay + duration);
}

function playPhrase() {
  if (!musicPlaying) return;
  [261.63, 329.63, 392, 523.25, 440, 392, 329.63, 293.66].forEach((note, i) => {
    scheduleNote(note, i * .7, 2.5);
  });
}

function startMusic() {
  audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
  if (!masterGain) {
    masterGain = audioContext.createGain();
    masterGain.gain.value = .8;
    masterGain.connect(audioContext.destination);
  }
  masterGain.gain.setTargetAtTime(.8, audioContext.currentTime, .04);
  musicPlaying = true;
  playPhrase();
  musicTimer = setInterval(playPhrase, 5600);
  soundButton.classList.add("playing");
  soundButton.setAttribute("aria-label", "إيقاف الموسيقى");
}

function stopMusic() {
  musicPlaying = false;
  clearInterval(musicTimer);
  if (masterGain) masterGain.gain.setTargetAtTime(0, audioContext.currentTime, .04);
  soundButton.classList.remove("playing");
  soundButton.setAttribute("aria-label", "تشغيل الموسيقى");
}

soundButton.addEventListener("click", () => musicPlaying ? stopMusic() : startMusic());

const shareButton = document.getElementById("share-button");
const toast = document.getElementById("toast");

async function shareStory() {
  const data = { title: "2027 — من القلب إليكِ", text: "حكاية خاصة تنتظر قلبًا واحدًا", url: location.href };
  try {
    if (navigator.share) await navigator.share(data);
    else if (navigator.clipboard) {
      await navigator.clipboard.writeText(location.href);
      showToast("تم نسخ رابط الحكاية");
    } else showToast("انسخي الرابط من شريط العنوان");
  } catch (error) {
    if (error.name !== "AbortError") showToast("تعذر مشاركة الرابط");
  }
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2400);
}

shareButton.addEventListener("click", shareStory);

const starsCanvas = document.getElementById("stars");
const starsContext = starsCanvas.getContext("2d");
let stars = [];

function sizeCanvas(canvas, context) {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = innerWidth * ratio;
  canvas.height = innerHeight * ratio;
  canvas.style.width = `${innerWidth}px`;
  canvas.style.height = `${innerHeight}px`;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function createStars() {
  sizeCanvas(starsCanvas, starsContext);
  stars = Array.from({ length: Math.min(220, Math.floor(innerWidth / 6)) }, () => ({
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    r: Math.random() * 1.3 + .2,
    alpha: Math.random() * .7 + .18,
    speed: Math.random() * .012 + .003
  }));
}

function animateStars(time = 0) {
  starsContext.clearRect(0, 0, innerWidth, innerHeight);
  stars.forEach((star) => {
    starsContext.globalAlpha = Math.max(.08, star.alpha + Math.sin(time * star.speed) * .16);
    starsContext.fillStyle = Math.random() > .97 ? "#d4b77d" : "#fffaf3";
    starsContext.beginPath();
    starsContext.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    starsContext.fill();
  });
  starsContext.globalAlpha = 1;
  requestAnimationFrame(animateStars);
}

createStars();
animateStars();
window.addEventListener("resize", createStars);

const fireCanvas = document.getElementById("fireworks");
const fireContext = fireCanvas.getContext("2d");
let particles = [];

function launchFireworks() {
  sizeCanvas(fireCanvas, fireContext);
  for (let burst = 0; burst < 8; burst++) {
    setTimeout(() => {
      const x = innerWidth * (.12 + Math.random() * .76);
      const y = innerHeight * (.12 + Math.random() * .48);
      for (let i = 0; i < 48; i++) {
        const angle = Math.PI * 2 * i / 48;
        const speed = 2 + Math.random() * 4.5;
        particles.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 82,
          color: ["#fffaf3", "#d4b77d", "#c77d8d", "#b49bc8"][i % 4]
        });
      }
    }, burst * 160);
  }
  requestAnimationFrame(animateFireworks);
}

function animateFireworks() {
  fireContext.clearRect(0, 0, innerWidth, innerHeight);
  particles.forEach((particle) => {
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.vy += .025;
    particle.vx *= .992;
    particle.life--;
    fireContext.globalAlpha = Math.max(0, particle.life / 82);
    fireContext.fillStyle = particle.color;
    fireContext.beginPath();
    fireContext.arc(particle.x, particle.y, 1.8, 0, Math.PI * 2);
    fireContext.fill();
  });
  particles = particles.filter((particle) => particle.life > 0);
  if (particles.length) requestAnimationFrame(animateFireworks);
  else fireContext.clearRect(0, 0, innerWidth, innerHeight);
}
