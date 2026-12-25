const wishes = [
  "May your days be merry, your heart be light and your home be full of joy.",
  "Wishing you warm hugs, sweet treats and magical moments this Christmas!",
  "May the Christmas star guide you to peace, love and happiness.",
  "Hope Santa brings you everything you wished for, and a little extra! 🎅",
  "May this festive season fill your new year with health and success."
];

const $ = (id) => document.getElementById(id);
const random = (max) => Math.random() * max;

// String lights
const colors = ["#ff4d4d", "#ffd54a", "#4dd2ff", "#6dff6d", "#ff7ae0"];
for (let i = 0; i < 20; i++) {
  const bulb = document.createElement("span");
  bulb.style.setProperty("--c", colors[i % colors.length]);
  bulb.style.animationDelay = `${(i % 5) * 0.25}s`;
  $("lights").appendChild(bulb);
}

// Wishes with a typing effect
let wishIndex = 0;
let typing;
function showWish() {
  const text = wishes[wishIndex++ % wishes.length];
  let length = 0;
  clearInterval(typing);
  $("message").textContent = "";
  typing = setInterval(() => {
    $("message").textContent = text.slice(0, ++length);
    if (length >= text.length) clearInterval(typing);
  }, 35);
}

// Confetti burst
function burst(x = 50, y = 45, count = 50) {
  const icons = ["🎉", "⭐", "❄️", "💖", "🎁", "✨", "🔔"];
  for (let i = 0; i < count; i++) {
    const piece = document.createElement("span");
    piece.className = "confetti";
    piece.textContent = icons[i % icons.length];
    piece.style.left = `${x}%`;
    piece.style.top = `${y}%`;
    piece.style.setProperty("--x", `${random(100) - 50}vw`);
    piece.style.setProperty("--y", `${random(100) - 50}vh`);
    piece.addEventListener("animationend", () => piece.remove());
    document.body.appendChild(piece);
  }
}

// Short "Jingle Bells" tune made in the browser (no audio file needed)
function playTune() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  const audio = new Audio();
  const E = 659, G = 784, C = 523, D = 587;
  const notes = [[E, 1], [E, 1], [E, 2], [E, 1], [E, 1], [E, 2], [E, 1], [G, 1], [C, 1], [D, 1], [E, 4]];
  let time = audio.currentTime;
  for (const [freq, beats] of notes) {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    const length = beats * 0.22;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.15, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + length);
    osc.connect(gain).connect(audio.destination);
    osc.start(time);
    osc.stop(time + length);
    time += length;
  }
}

// Get the visitor's name, then show the gift
let userName = "";

$("nameForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const typed = $("nameInput").value.trim().toLowerCase().replace(/\s+/g, " ");
  userName = typed.replace(/(^| )\S/g, (c) => c.toUpperCase());
   $("nameForm").hidden = true;
  $("hint").hidden = false;
  $("gift").hidden = false;
});

// The surprise: three taps to open the gift
const teasers = ["Hmm… not yet! Tap again 😄", "Almost there… one more! 👀"];
let taps = 0;

$("gift").addEventListener("click", () => {
  if (taps < teasers.length) {
    $("hint").textContent = teasers[taps++];
    $("gift").style.scale = 1 + taps * 0.15;
    burst(50, 45, 8);
    return;
  }
  $("gift").classList.add("open");
  $("gift").disabled = true;
  $("hint").hidden = true;
  burst();
  playTune();
  setTimeout(reveal, 1100);
});

function reveal() {
  $("gift").hidden = true;
  $("title").textContent = "This surprise is for you…";
  $("name").hidden = false;
  $("name").setAttribute("aria-label", userName);
  $("greeting").textContent = `Merry Christmas, ${userName}!`;
  [...userName].forEach((letter, i) => {
    const span = document.createElement("span");
    span.textContent = letter;
    span.style.animationDelay = `${i * 0.25}s`;
    $("name").appendChild(span);
  });

  // Fireworks around the screen, then the wish
  [[20, 30], [80, 35], [50, 20], [30, 65], [70, 60]].forEach(([x, y], i) => {
    setTimeout(() => burst(x, y, 25), 1500 + i * 400);
  });
  setTimeout(() => {
    $("card").hidden = false;
    showWish();
    $("card").scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, 2500);
}

$("another").addEventListener("click", () => {
  burst();
  showWish();
});

// Falling snow
const canvas = $("snow");
const ctx = canvas.getContext("2d");
function resize() {
  canvas.width = innerWidth;
  canvas.height = innerHeight;
}
addEventListener("resize", resize);
resize();

const flakes = Array.from({ length: 150 }, () => ({
  x: random(innerWidth),
  y: random(innerHeight),
  r: random(3) + 1,
  speed: random(1) + 0.5,
  drift: random(Math.PI * 2)
}));

function snow() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
  for (const f of flakes) {
    f.y += f.speed;
    f.drift += 0.01;
    f.x += Math.sin(f.drift) * 0.5;
    if (f.y > canvas.height) {
      f.y = -5;
      f.x = random(canvas.width);
    }
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fill();
  }
  requestAnimationFrame(snow);
}
snow();