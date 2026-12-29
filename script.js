const screens = [...document.querySelectorAll(".screen")];

function showScreen(id) {
  screens.forEach((screen) => {
    screen.classList.toggle("active", screen.id === `${id}-screen`);
  });
  document.getElementById(`${id}-screen`)?.querySelector(".reveal")?.scrollTo?.(0, 0);
}

const lockForm = document.getElementById("lock-form");
const lockCode = document.getElementById("lock-code");
const lockError = document.getElementById("lock-error");

lockForm.addEventListener("submit", (event) => {
  event.preventEventDefault?.();
  event.preventDefault();
  if (lockCode.value === "2027") {
    lockError.textContent = "";
    launchCelebration();
    showScreen("welcome");
  } else {
    lockError.textContent = "رمز غير صحيح؛ العام القادم ينتظر السؤال الصحيح";
    lockCode.select();
  }
});

document.getElementById("start-button").addEventListener("click", () => showScreen("countdown"));
document.getElementById("continue-button").addEventListener("click", () => showScreen("memories"));

document.querySelectorAll(".next-screen").forEach((button) => {
  button.addEventListener("click", () => showScreen(button.dataset.next));
});

document.getElementById("restart-button").addEventListener("click", () => {
  showScreen("welcome");
});

const personName = document.getElementById("person-name");
const personalTitle = document.getElementById("personal-title");

personName.addEventListener("input", () => {
  const name = personName.value.trim();
  personalTitle.textContent = name ? `إلى ${name}، أجمل وجود عرفته` : "إلى أجمل وجود عرفته";
});

const target = new Date("2027-01-01T00:00:00+02:00").getTime();
let countdownFinished = false;

function updateCountdown() {
  const remaining = Math.max(0, target - Date.now());
  const days = Math.floor(remaining / 86400000);
  const hours = Math.floor((remaining % 86400000) / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);

  document.getElementById("days").textContent = String(days).padStart(3, "0");
  document.getElementById("hours").textContent = String(hours).padStart(2, "0");
  document.getElementById("minutes").textContent = String(minutes).padStart(2, "0");
  document.getElementById("seconds").textContent = String(seconds).padStart(2, "0");

  if (remaining === 0 && !countdownFinished) {
    countdownFinished = true;
    launchCelebration();
  }
}

updateCountdown();
setInterval(updateCountdown, 1000);

const video = document.getElementById("story-video");
const videoFile = document.getElementById("video-file");
const videoShell = document.querySelector(".video-shell");

function setVideo(file) {
  if (!file || !file.type.startsWith("video/")) return;
  if (video._objectUrl) URL.revokeObjectURL(video._objectUrl);
  video._objectUrl = URL.createObjectURL(file);
  video.src = video._objectUrl;
  video.load();
}

videoFile.addEventListener("change", () => setVideo(videoFile.files[0]));
videoShell.addEventListener("dragover", (event) => {
  event.preventDefault();
  videoShell.classList.add("dragging");
});
videoShell.addEventListener("dragleave", () => videoShell.classList.remove("dragging"));
videoShell.addEventListener("drop", (event) => {
  event.preventDefault();
  videoShell.classList.remove("dragging");
  setVideo(event.dataTransfer.files[0]);
});

const soundToggle = document.getElementById("sound-toggle");
const soundIcon = document.getElementById("sound-icon");
let audioContext;
let ambientGain;
let ambientTimer;
let musicPlaying = false;

function playNote(frequency, duration = 1.8, delay = 0) {
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = "sine";
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0, audioContext.currentTime + delay);
  gain.gain.linearRampToValueAtTime(0.035, audioContext.currentTime + delay + 0.35);
  gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + delay + duration);
  oscillator.connect(gain).connect(ambientGain);
  oscillator.start(audioContext.currentTime + delay);
  oscillator.stop(audioContext.currentTime + delay + duration);
}

function startMusic() {
  audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
  ambientGain ||= audioContext.createGain();
  ambientGain.gain.value = 0.7;
  ambientGain.connect(audioContext.destination);

  const melody = [261.63, 329.63, 392, 329.63, 293.66, 349.23, 440, 349.23];
  function phrase() {
    if (!musicPlaying) return;
    melody.forEach((note, index) => playNote(note, 2.4, index * 0.82));
  }

  phrase();
  ambientTimer = setInterval(phrase, 6600);
  musicPlaying = true;
  soundToggle.classList.add("playing");
  soundIcon.textContent = "Ⅱ";
  soundToggle.setAttribute("aria-label", "إيقاف الموسيقى");
}

function stopMusic() {
  musicPlaying = false;
  clearInterval(ambientTimer);
  if (ambientGain) ambientGain.gain.setTargetAtTime(0, audioContext.currentTime, 0.04);
  soundToggle.classList.remove("playing");
  soundIcon.textContent = "♪";
  soundToggle.setAttribute("aria-label", "تشغيل الموسيقى");
}

soundToggle.addEventListener("click", () => {
  if (musicPlaying) stopMusic();
  else startMusic();
});

const shareButton = document.getElementById("share-button");
const shareToast = document.getElementById("share-toast");

async function shareExperience() {
  const title = "رحلة 2027";
  const text = "مفاجأة تخصنا… افتحي الرحلة";
  try {
    if (navigator.share) {
      await navigator.share({ title, text, url: window.location.href });
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(window.location.href);
      showShareToast("تم نسخ الرابط");
    } else {
      showShareToast("انسخي رابط الصفحة من شريط العنوان");
    }
  } catch (error) {
    if (error.name !== "AbortError") showShareToast("تعذر مشاركة الرابط");
  }
}

function showShareToast(message) {
  shareToast.textContent = message;
  shareToast.classList.add("show");
  setTimeout(() => shareToast.classList.remove("show"), 2400);
}

shareButton.addEventListener("click", shareExperience);

const sky = document.getElementById("sky");
const skyContext = sky.getContext("2d");
let stars = [];

function sizeCanvas(canvas, context) {
  const scale = window.devicePixelRatio || 1;
  canvas.width = innerWidth * scale;
  canvas.height = innerHeight * scale;
  canvas.style.width = `${innerWidth}px`;
  canvas.style.height = `${innerHeight}px`;
  context.setTransform(scale, 0, 0, scale, 0, 0);
}

function createStars() {
  sizeCanvas(sky, skyContext);
  stars = Array.from({ length: Math.min(180, Math.floor(innerWidth / 7)) }, () => ({
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    radius: Math.random() * 1.4 + 0.2,
    alpha: Math.random() * 0.65 + 0.15,
    speed: Math.random() * 0.012 + 0.004
  }));
}

function animateSky(time = 0) {
  skyContext.clearRect(0, 0, innerWidth, innerHeight);
  stars.forEach((star) => {
    const pulse = star.alpha + Math.sin(time * star.speed) * 0.18;
    skyContext.globalAlpha = Math.max(0.08, pulse);
    skyContext.fillStyle = Math.random() > 0.965 ? "#dfc48a" : "#fffdf7";
    skyContext.beginPath();
    skyContext.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    skyContext.fill();
  });
  skyContext.globalAlpha = 1;
  requestAnimationFrame(animateSky);
}

createStars();
animateSky();
window.addEventListener("resize", createStars);

const celebration = document.getElementById("celebration");
const celebrationContext = celebration.getContext("2d");
let particles = [];

function launchCelebration() {
  sizeCanvas(celebration, celebrationContext);
  for (let burst = 0; burst < 7; burst++) {
    setTimeout(() => {
      const x = innerWidth * (0.12 + Math.random() * 0.76);
      const y = innerHeight * (0.12 + Math.random() * 0.48);
      for (let i = 0; i < 42; i++) {
        const angle = (Math.PI * 2 * i) / 42;
        const speed = 1.8 + Math.random() * 4.2;
        particles.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 75,
          color: ["#fffdf7", "#dfc48a", "#b79cc8", "#8f6bb2"][i % 4]
        });
      }
    }, burst * 170);
  }
  requestAnimationFrame(animateCelebration);
}

function animateCelebration() {
  celebrationContext.clearRect(0, 0, innerWidth, innerHeight);
  particles.forEach((particle) => {
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.vy += 0.026;
    particle.vx *= 0.992;
    particle.life -= 1;
    celebrationContext.globalAlpha = Math.max(0, particle.life / 75);
    celebrationContext.fillStyle = particle.color;
    celebrationContext.beginPath();
    celebrationContext.arc(particle.x, particle.y, 1.8, 0, Math.PI * 2);
    celebrationContext.fill();
  });
  particles = particles.filter((particle) => particle.life > 0);
  if (particles.length) requestAnimationFrame(animateCelebration);
  else celebrationContext.clearRect(0, 0, innerWidth, innerHeight);
}
