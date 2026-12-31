/* Three little games */
const GAMES = (() => {
  let timers = [];
  const stop = () => { timers.forEach(clearInterval); timers = []; };
  const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);

  function memory(box, done) {
    const pics = shuffle([2, 7, 8, 12, 15, 16]).slice(0, 4);
    box.innerHTML = `<p class="gmsg">find all the pairs of my favourite face</p><div class="mem">${
      shuffle([...pics, ...pics]).map(n => `<button data-n="${n}" aria-label="card"><span>♡</span><img src="assets/photos/${n}.jpg" alt=""></button>`).join("")}</div>`;
    let open = [], found = 0;
    box.querySelectorAll(".mem button").forEach(b => b.onclick = () => {
      if (open.length === 2 || b.classList.contains("up")) return;
      b.classList.add("up"); open.push(b);
      if (open.length < 2) return;
      if (open[0].dataset.n === open[1].dataset.n) { open = []; if (++found === 4) done("All matched! Smart girl 😚"); }
      else setTimeout(() => { open.forEach(x => x.classList.remove("up")); open = []; }, 750);
    });
  }

  function hearts(box, done) {
    box.innerHTML = `<p class="gmsg">catch 12 of my hearts 💗 <b>0</b>/12</p><div class="arena"></div>`;
    const arena = box.querySelector(".arena"), score = box.querySelector("b");
    let n = 0;
    timers.push(setInterval(() => {
      const h = document.createElement("button");
      h.className = "fall"; h.textContent = ["💗", "💖", "💘"][Math.random() * 3 | 0];
      h.style.left = Math.random() * 82 + "%";
      h.onpointerdown = () => {
        h.remove(); score.textContent = ++n;
        if (n === 12) { stop(); arena.innerHTML = ""; done("You caught my heart (again) 🫣"); }
      };
      h.onanimationend = () => h.remove();
      arena.appendChild(h);
    }, 550));
  }

  function balloons(box, done) {
    const word = "PRIJI";
    box.innerHTML = `<p class="gmsg">pop the balloons to spell your name 🎈</p><div class="word">${"<i></i>".repeat(5)}</div><div class="arena sky"></div>`;
    const colors = ["#f48fb1", "#b39ddb", "#80cbc4", "#ffcc80", "#90caf9"];
    let at = 0;
    const slots = box.querySelectorAll(".word i");
    shuffle([..."PRIJIKAM"]).forEach((ch, i) => {
      const b = document.createElement("button");
      b.className = "balloon"; b.textContent = ch;
      b.style.cssText = `--c:${colors[i % 5]};left:${(i % 4) * 24 + 4}%;top:${i < 4 ? 8 : 52}%;animation-delay:-${i * .4}s`;
      b.onclick = () => {
        if (ch !== word[at]) { b.classList.remove("no"); void b.offsetWidth; b.classList.add("no"); return; }
        slots[at++].textContent = ch; b.style.visibility = "hidden";
        if (at === 5) done("P-R-I-J-I, my favourite word ♡");
      };
      box.querySelector(".arena").appendChild(b);
    });
  }

  return { list: { memory, hearts, balloons }, stop };
})();
