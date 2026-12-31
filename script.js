const $ = s => document.querySelector(s);
const C = CONFIG;
const song = $("#song"), voice = $("#voice"), paper = $("#paper");
const P = n => `assets/photos/${n}.jpg`;
const paras = a => a.map(t => `<p>${t}</p>`).join("");
const sticker = (html, cls) => `<div class="st ${cls}">${html}</div>`;
const polaroid = (n, extra = "") => `<figure class="pola ${extra}" data-n="${n}" tabindex="0"><img src="${P(n)}" alt="${C.name}" loading="lazy"><figcaption>${C.captions[n - 1] || ""}</figcaption></figure>`;
const title = t => `<h2>${t}</h2>`;

/* ---------- pages ---------- */
const pages = [
  () => `<p class="date">${C.date}</p><h2 class="dear">Dear ${C.name},</h2>${paras(C.letter1)}
         <div class="center">${polaroid(4, "solo")}</div>${sticker(ART.flower(), "tr")}${sticker(ART.cat("#3a3340", "open"), "bl")}`,
  () => `${paras(C.letter2)}<div class="center">${ART.flower()}</div>
         <p class="sign">with all my love,<br><span>${C.from}</span></p>${sticker(ART.cat("#d9d4d0"), "bl")}`,
  () => `${title(C.voiceTitle)}<p>${C.voiceNote}</p>
         <div class="tape-player"><div class="reels"><i></i><i></i></div><p>for ${C.fullName} ♡</p></div>
         <div class="player"><button id="play" aria-label="Play voice note">▶</button>
           <input id="seek" type="range" min="0" max="1000" value="0" aria-label="Seek"><span id="time">0:00</span></div>
         ${sticker(ART.cat("#e8a86b", "open"), "br")}`,
  () => `${title("a few moments I kept")}<div class="grid">${C.captions.slice(0, 8).map((_, i) => polaroid(i + 1)).join("")}</div><p class="small">tap a photo ♡</p>`,
  () => `${title("aur thoda sa you")}<div class="grid">${C.captions.slice(8).map((_, i) => polaroid(i + 9)).join("")}</div><p class="small">tap a photo ♡</p>`,
  () => `${title("the edit I made for you 🎬")}<div class="film"><video id="edit" src="assets/media/edit.mp4" poster="assets/media/edit-poster.jpg" controls playsinline preload="metadata"></video></div>
         <p class="center">${C.editCaption}</p>${sticker(ART.cat("#c9906a"), "bl")}`,
  () => `${title("little things I love about you")}<div class="notes">${C.notes.map(([k, v], i) => `<button class="note n${i}"><span class="k">${k}</span><span class="v">${v}</span></button>`).join("")}</div>
         <button class="lemon">🍋 written in lemon ink… press and hold to warm it<span id="secret">${C.secret}</span></button>`,
  () => `${title("game time 🎮")}<div class="tabs"><button data-g="memory">match</button><button data-g="hearts">hearts</button><button data-g="balloons">balloons</button></div><div id="game"></div>`,
  () => `${title("for 2027, I wish you…")}<p>${C.wishIntro}</p><div class="line">${C.wishes.map((w, i) => `<div class="wish w${i}"><b>✦ ${i + 1}</b>${w}</div>`).join("")}</div>${sticker(ART.cat("#cfd3da"), "bl")}`,
  () => `<div class="card"><small>${C.memoryLabel}</small><p>${C.memory}</p></div><p>${C.memoryText}</p>
         <div class="center">${polaroid(10, "solo")}</div><p class="sign">${C.signoff}<br><span>${C.from}</span></p>`,
  () => `<h2>P.S.</h2><p class="q">${C.question}</p><div class="cats">${ART.cat("#d9d4d0", "open")}${ART.cat("#e8a86b", "open")}</div>
         <div class="yn"><button id="yes">Yes ♡</button><button id="no">No</button></div><p id="answer" class="center"></p>`,
  () => `<div class="mini-env"><span>♡</span></div><div class="card center"><p>${C.lastLine}</p></div>
         <h2 class="center glow">Happy New Year,<br>${C.fullName} ✨</h2>
         <div class="yn"><button id="boom">🎆 fireworks</button><button id="again">↺ read it again</button></div>
         ${sticker(ART.cat("#d9d4d0"), "tl")}${sticker(polaroid(15), "br tiny")}`
];

/* ---------- page turning ---------- */
let page = 0;
function show(i) {
  GAMES.stop(); voice.pause();
  const v = $("#edit"); if (v) v.pause();
  page = Math.max(0, Math.min(pages.length - 1, i));
  paper.innerHTML = pages[page]();
  paper.scrollTop = 0;
  paper.className = ""; void paper.offsetWidth; paper.className = "turn";
  $("#pageNo").textContent = `page ${page + 1} of ${pages.length}`;
  $("#prev").hidden = page === 0;
  $("#next").hidden = page === pages.length - 1;
  resumeSong();
  wire();
}
$("#prev").onclick = () => show(page - 1);
$("#next").onclick = () => show(page + 1);

function wire() {
  paper.querySelectorAll(".pola").forEach(f => {
    f.onclick = () => zoom(f.dataset.n);
    f.onkeydown = e => { if (e.key === "Enter") zoom(f.dataset.n); };
  });
  paper.querySelectorAll(".note").forEach(n => n.onclick = () => n.classList.toggle("open"));

  const lemon = $(".lemon");
  if (lemon) {
    let t;
    lemon.onpointerdown = () => t = setTimeout(() => { lemon.classList.add("warm"); burst(); }, 700);
    lemon.onpointerup = lemon.onpointerleave = lemon.onpointercancel = () => clearTimeout(t);
    lemon.oncontextmenu = e => e.preventDefault();
    lemon.onkeydown = e => { if (e.key === "Enter") lemon.classList.add("warm"); };
  }

  if ($("#play")) {
    const play = $("#play"), seek = $("#seek"), time = $("#time");
    const fmt = s => `${s / 60 | 0}:${String(s % 60 | 0).padStart(2, "0")}`;
    const draw = () => {
      seek.value = voice.duration ? voice.currentTime / voice.duration * 1000 : 0;
      time.textContent = fmt(voice.currentTime || voice.duration || 0);
    };
    const state = () => {
      play.textContent = voice.paused ? "▶" : "❚❚";
      paper.classList.toggle("playing", !voice.paused);
    };
    play.onclick = () => voice.paused ? voice.play() : voice.pause();
    seek.oninput = () => { if (voice.duration) voice.currentTime = seek.value / 1000 * voice.duration; };
    voice.ontimeupdate = voice.onloadedmetadata = draw;
    voice.onplay = () => { song.pause(); state(); };
    voice.onpause = voice.onended = () => { state(); resumeSong(); };
    draw();
  }

  const v = $("#edit");
  if (v) { v.onplay = () => song.pause(); v.onpause = v.onended = resumeSong; }

  const tabs = paper.querySelectorAll(".tabs button");
  tabs.forEach(b => b.onclick = () => {
    GAMES.stop();
    tabs.forEach(x => x.classList.toggle("on", x === b));
    const box = $("#game");
    GAMES.list[b.dataset.g](box, msg => { box.insertAdjacentHTML("afterbegin", `<p class="win">${msg}</p>`); burst(); });
  });
  if (tabs.length) tabs[0].click();

  const no = $("#no");
  if (no) {
    let n = 0;
    const lines = ["why no? 😾 go back", "nooo… pakka? 🥺", "galat button h ye 😤", "ab toh Yes hi bchaa h 😌"];
    no.onclick = () => {
      $("#answer").textContent = lines[n++];
      $(".cats").innerHTML = ART.cat("#d9d4d0", "sad") + ART.cat("#e8a86b", "sad");
      $("#yes").style.transform = `scale(${1 + n * .15})`;
      if (n >= lines.length) no.remove();
    };
    $("#yes").onclick = () => {
      $(".cats").innerHTML = ART.cat("#d9d4d0") + ART.cat("#e8a86b");
      $("#answer").textContent = C.yesText;
      burst(); burst();
      setTimeout(() => { if (page === 10) show(11); }, 3200);
    };
  }
  if ($("#again")) { $("#again").onclick = () => show(0); $("#boom").onclick = fireworks; fireworks(); }
}

/* ---------- music ---------- */
let wantSong = true;
function resumeSong() {
  const v = $("#edit");
  if (wantSong && !$("#khat").classList.contains("hidden") && voice.paused && (!v || v.paused)) song.play().catch(() => {});
}
$("#musicBtn").onclick = () => {
  wantSong = song.paused;
  wantSong ? song.play() : song.pause();
};
song.onplay = () => $("#musicBtn").classList.add("on");
song.onpause = () => $("#musicBtn").classList.remove("on");

/* ---------- zoom ---------- */
function zoom(n) {
  $("#zoom img").src = P(n);
  $("#zoom figcaption").textContent = C.captions[n - 1] || "";
  $("#zoom").classList.remove("hidden");
}
$("#zoom").onclick = () => $("#zoom").classList.add("hidden");

/* ---------- cover + passcode ---------- */
$("#coverTitle").textContent = C.coverTitle;
$("#coverSub").textContent = C.coverSub;
$("#envelope .to").textContent = `for ${C.name}`;
$("#hint").textContent = `the secret code is the ${C.hint}`;
$("#envelope").onclick = () => $("#lock").classList.remove("hidden");
$("#lock [data-close]").onclick = () => $("#lock").classList.add("hidden");

let code = "", busy = false;
const boxes = document.querySelectorAll("#boxes b");
const paint = () => boxes.forEach((b, i) => b.textContent = code[i] || "");
["1", "2", "3", "4", "5", "6", "7", "8", "9", "×", "0", "⌫"].forEach(k => {
  const b = document.createElement("button");
  b.textContent = k;
  b.onclick = () => press(k);
  $("#keys").appendChild(b);
});
function press(k) {
  if (busy) return;
  if (k === "×") code = "";
  else if (k === "⌫") code = code.slice(0, -1);
  else if (code.length < 4) code += k;
  paint();
  if (code.length < 4) return;
  busy = true;
  if (code === C.passcode) {
    song.volume = .45; song.play().catch(() => {});  // iPhone needs this inside the tap
    setTimeout(unlock, 300);
  }
  else {
    $(".pad").classList.add("shake");
    $("#hint").textContent = `not quite… it's the ${C.hint}`;
    setTimeout(() => { code = ""; busy = false; paint(); $(".pad").classList.remove("shake"); }, 600);
  }
}
addEventListener("keydown", e => {
  if (!$("#lock").classList.contains("hidden")) {
    if (/^\d$/.test(e.key)) press(e.key);
    if (e.key === "Backspace") press("⌫");
  } else if (!$("#khat").classList.contains("hidden")) {
    if (e.key === "ArrowRight") show(page + 1);
    if (e.key === "ArrowLeft") show(page - 1);
  }
});
function unlock() {
  $("#lock").classList.add("hidden");
  $("#envelope").classList.add("open");
  petals(60);
  setTimeout(() => {
    $("#cover").classList.add("hidden");
    $("#khat").classList.remove("hidden");
    $("#musicBtn").classList.remove("hidden");
    show(0);
  }, 1500);
}

/* ---------- particles ---------- */
const cv = $("#fx"), cx = cv.getContext("2d");
let parts = [], running = false;
const size = () => { cv.width = innerWidth; cv.height = innerHeight; };
addEventListener("resize", size); size();
function run() {
  cx.clearRect(0, 0, cv.width, cv.height);
  parts = parts.filter(p => p.life-- > 0 && p.y < cv.height + 20);
  parts.forEach(p => {
    p.x += p.vx; p.y += p.vy; p.vy += p.g;
    cx.globalAlpha = Math.min(1, p.life / 30); cx.fillStyle = p.c;
    cx.beginPath(); cx.ellipse(p.x, p.y, p.r, p.r * .65, p.life / 20, 0, 7); cx.fill();
  });
  running = parts.length > 0;
  if (running) requestAnimationFrame(run);
}
const kick = () => { if (!running) { running = true; requestAnimationFrame(run); } };
function petals(n) {
  for (let i = 0; i < n; i++) parts.push({ x: Math.random() * cv.width, y: -Math.random() * 200, vx: Math.random() - .5, vy: 1.5 + Math.random() * 2, g: .01, r: 4 + Math.random() * 5, c: Math.random() > .5 ? "#ff9fbb" : "#ffd0dc", life: 300 });
  kick();
}
function burst() {
  const x = cv.width * (.2 + Math.random() * .6), y = cv.height * (.15 + Math.random() * .35);
  const c = ["#ff8fab", "#ffd166", "#b9a6ff", "#8ee3ef", "#fff"][Math.random() * 5 | 0];
  for (let i = 0; i < 70; i++) {
    const a = Math.random() * 6.28, s = 1 + Math.random() * 4;
    parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: .045, r: 2.5, c, life: 80 });
  }
  kick();
}
function fireworks() { for (let i = 0; i < 7; i++) setTimeout(burst, i * 350); }

/* ---------- sky + countdown to midnight ---------- */
$("#town").innerHTML = ART.town();
$("#stars").innerHTML = Array.from({ length: 80 }, () =>
  `<i style="left:${Math.random() * 100}%;top:${Math.random() * 65}%;animation-delay:${Math.random() * 3}s;width:${1 + Math.random() * 2}px"></i>`).join("");

const midnight = new Date(2027, 0, 1).getTime();
let wished = Date.now() >= midnight;
function tick() {
  const left = midnight - Date.now(), el = $("#countdown");
  if (left > 0 && left < 864e5) {
    const h = left / 36e5 | 0, m = left / 6e4 % 60 | 0, s = left / 1e3 % 60 | 0;
    el.textContent = `2027 in ${h}h ${m}m ${s}s`;
    el.classList.remove("hidden");
  } else if (left <= 0) {
    el.textContent = `Happy New Year ${C.name} 🎆`;
    el.classList.remove("hidden");
    $("#coverTitle").textContent = "Hello, 2027…";
    if (!wished) { wished = true; fireworks(); }
  }
}
tick(); setInterval(tick, 1000);
