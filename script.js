/* ====== НАСТРОЙКИ — меняй здесь ====== */
const CONFIG = {
  herName: "",          // например "Аня". Оставь пустым — будет «тебя»
  songFile: "capsize.mp3"
};

/* ====== ВОПРОСЫ ======
   correct — номер правильного ответа (с нуля) */
const QUESTIONS = [
  {
    q: "Где мы с тобой познакомились?",
    a: ["Instagram", "TikTok", "Discord", "В очереди за кофе"],
    correct: 1,
    ok: "Да, всё началось в TikTok.",
    bad: "Нет, это был TikTok."
  },
  {
    q: "Какого числа это случилось?",
    a: ["14 ноября", "3 декабря", "28 ноября", "21 ноября"],
    correct: 2,
    ok: "28 ноября. Хорошая дата.",
    bad: "Это было 28 ноября."
  },
  {
    q: "Кто написал первым?",
    a: ["Ты", "Я", "Мы одновременно", "Алгоритм всё устроил"],
    correct: 1,
    ok: "Да, я решился первым.",
    bad: "Первым написал я."
  },
  {
    q: "Что я тебе написал?",
    a: ["«Привет, как дела?»", "«Привет, ты кто?»", "«Привет не против познакомится?»", "«Эй, красивая»"],
    correct: 2,
    ok: "Просто и по делу.",
    bad: "Я написал: «Привет, давай познакомимся»."
  },
  {
    q: "Что ты ответила?",
    a: ["Не ответила", "Спросила «а ты кто?»", "Поставила лайк и ушла", "давай"],
    correct: 3,
    ok: "Согласилась, и это было лучшее решение.",
    bad: "Ты согласилась. Спасибо тебе за это."
  },
  {
    q: "Где мы общаемся сейчас?",
    a: ["Telegram", "WhatsApp", "По почте", "Голубиной почтой"],
    correct: 0,
    ok: "Да, мы перебрались в Telegram.",
    bad: "Мы общаемся в Telegram."
  },
  {
    q: "Как называется песня, которая ждёт тебя в финале? (моя любимая)",
    a: ["«Ты любишь молчать»", "«Ты любишь убегать»", "«Ты любишь танцевать»", "«Ты любишь тьму»"],
    correct: 2,
    ok: "Верно. Скоро услышишь.",
    bad: "Это «Ты любишь танцевать». Скоро услышишь."
  }
];

/* ====== ЭЛЕМЕНТЫ ====== */
const $ = id => document.getElementById(id);
const screens = document.querySelectorAll(".screen");
const song = $("song");
let index = 0, score = 0, locked = false;

if (CONFIG.herName) $("herName").textContent = CONFIG.herName;
song.src = CONFIG.songFile;

function show(id){
  screens.forEach(s => s.classList.remove("active"));
  $(id).classList.add("active");
  window.scrollTo({top:0, behavior:"smooth"});
}

/* ====== КВЕСТ ====== */
function renderQuestion(){
  const item = QUESTIONS[index];
  locked = false;
  $("counter").textContent = `Вопрос ${index + 1} из ${QUESTIONS.length}`;
  $("bar").style.width = `${(index / QUESTIONS.length) * 100}%`;
  $("question").textContent = item.q;
  $("feedback").textContent = "";
  $("nextBtn").hidden = true;
  $("nextBtn").textContent = index === QUESTIONS.length - 1 ? "Узнать результат" : "Дальше";

  const box = $("answers");
  box.innerHTML = "";
  item.a.forEach((text, i) => {
    const b = document.createElement("button");
    b.className = "answer";
    b.textContent = text;
    b.addEventListener("click", () => choose(i, b));
    box.appendChild(b);
  });
}

function choose(i, btn){
  if (locked) return;
  locked = true;
  const item = QUESTIONS[index];
  const buttons = [...document.querySelectorAll(".answer")];
  buttons.forEach(b => b.disabled = true);

  if (i === item.correct){
    score++;
    btn.classList.add("right");
    $("feedback").textContent = item.ok;
    burst();
  } else {
    btn.classList.add("wrong");
    buttons[item.correct].classList.add("right");
    $("feedback").textContent = item.bad;
  }
  buttons.forEach((b, k) => { if (k !== i && k !== item.correct) b.classList.add("dim"); });
  $("nextBtn").hidden = false;
}

function showResult(){
  const total = QUESTIONS.length;
  $("bar").style.width = "100%";
  $("scoreNum").textContent = score;
  $("scoreTotal").textContent = total;

  let title, text;
  if (score === total){
    title = "Идеально";
    text = "Ты помнишь всё до последней детали. Это приятно.";
  } else if (score >= total - 2){
    title = "Почти идеально";
    text = "Совсем чуть-чуть не хватило. Мы ведь знакомы совсем недавно, а ты уже так хорошо справилась.";
  } else if (score >= Math.ceil(total / 2)){
    title = "Неплохо";
    text = "Многое угадала. У нас впереди ещё много времени, чтобы запомнить остальное.";
  } else {
    title = "Есть куда расти";
    text = "Ничего страшного. Мы только начали, и воспоминаний будет больше.";
  }
  $("resultTitle").textContent = title;
  $("resultText").textContent = text;
  show("screen-result");
  if (score === total) burst(60);
}

$("startBtn").addEventListener("click", () => { index = 0; score = 0; renderQuestion(); show("screen-quiz"); });
$("nextBtn").addEventListener("click", () => {
  index++;
  if (index < QUESTIONS.length){ renderQuestion(); } else { showResult(); }
});
$("retryBtn").addEventListener("click", () => { index = 0; score = 0; renderQuestion(); show("screen-quiz"); });

/* ====== ФИНАЛ И МУЗЫКА ====== */
function playSong(){
  song.play().then(() => {
    $("vinyl").classList.add("spin");
    $("playBtn").textContent = "Пауза";
    $("audioNote").hidden = true;
  }).catch(() => { $("audioNote").hidden = false; });
}
function pauseSong(){
  song.pause();
  $("vinyl").classList.remove("spin");
  $("playBtn").textContent = "Включить песню";
}
$("finalBtn").addEventListener("click", () => { show("screen-final"); playSong(); burst(50); });
$("playBtn").addEventListener("click", () => song.paused ? playSong() : pauseSong());
$("againBtn").addEventListener("click", () => { pauseSong(); song.currentTime = 0; show("screen-start"); });
song.addEventListener("error", () => { $("audioNote").hidden = false; });

/* ====== ЧАСТИЦЫ: тлеющие искры и лепестки ====== */
const cv = $("embers"), ctx = cv.getContext("2d");
let W, H, parts = [];
const colors = ["#ff2e88", "#c1121f", "#ff8fb8", "#7a0a3c"];

function resize(){
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr;
  cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px";
}
addEventListener("resize", resize); resize();

function spawn(x, y, burstMode){
  const s = (Math.random() * 3 + 1.5) * (W / 900 + .6);
  parts.push({
    x: x ?? Math.random() * W,
    y: y ?? H + 10,
    r: s,
    vx: burstMode ? (Math.random() - .5) * 9 : (Math.random() - .5) * .6,
    vy: burstMode ? -Math.random() * 8 - 2 : -(Math.random() * .9 + .3),
    life: 1,
    decay: burstMode ? .012 : 0,
    c: colors[Math.floor(Math.random() * colors.length)],
    rot: Math.random() * 6, vr: (Math.random() - .5) * .05
  });
}
function burst(n = 26){
  const r = $("question").getBoundingClientRect();
  const dpr = W / innerWidth;
  const cx = (r.left + r.width / 2 || innerWidth / 2) * dpr;
  const cy = (r.top || innerHeight / 2) * dpr;
  for (let i = 0; i < n; i++) spawn(cx, cy, true);
}
function frame(){
  ctx.clearRect(0, 0, W, H);
  if (parts.length < 55 && Math.random() < .25) spawn();
  parts = parts.filter(p => p.life > 0 && p.y > -20);
  for (const p of parts){
    p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= p.decay;
    if (p.decay) p.vy += .12;
    ctx.save();
    ctx.globalAlpha = Math.max(p.life, 0) * .8;
    ctx.translate(p.x, p.y); ctx.rotate(p.rot);
    ctx.fillStyle = p.c; ctx.shadowColor = p.c; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 1.7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  requestAnimationFrame(frame);
}
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) frame();
