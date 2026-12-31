/* Hand-drawn stickers, flowers and the little town */
const ART = (() => {
  const svg = (vb, body, cls) => `<svg class="${cls}" viewBox="${vb}" aria-hidden="true">${body}</svg>`;

  function cat(fur, mood = "happy") {
    const eyes = {
      happy: `<path d="M32 50q6-8 12 0M56 50q6-8 12 0" fill="none" stroke="#3b2a2a" stroke-width="3" stroke-linecap="round"/>`,
      open: `<circle cx="38" cy="49" r="6" fill="#2b1d22"/><circle cx="62" cy="49" r="6" fill="#2b1d22"/><circle cx="40" cy="47" r="2" fill="#fff"/><circle cx="64" cy="47" r="2" fill="#fff"/>`,
      sad: `<circle cx="38" cy="50" r="7" fill="#2b1d22"/><circle cx="62" cy="50" r="7" fill="#2b1d22"/><circle cx="40" cy="47" r="3" fill="#fff"/><circle cx="64" cy="47" r="3" fill="#fff"/><path d="M31 58q-4 7 0 9q4-2 0-9" fill="#8fd0ff"/>`
    }[mood];
    const shape = `<path d="M22 44L18 12l22 14q10-3 20 0l22-14-4 32q6 12 0 22q-6 10-18 12q12 8 12 24H28q0-16 12-24q-12-2-18-12q-6-10 0-22z"/>`;
    return svg("0 0 100 108",
      `<g fill="#fff" stroke="#fff" stroke-width="9" stroke-linejoin="round">${shape}</g><g fill="${fur}">${shape}</g>
       <path d="M22 20l3 18 10-9zM78 20l-3 18-10-9z" fill="#f4a9bd"/>${eyes}
       <path d="M46 59h8l-4 4z" fill="#e2708f"/><path d="M50 63q-3 5-8 2M50 63q3 5 8 2" fill="none" stroke="#3b2a2a" stroke-width="2"/>
       <path d="M27 60L10 57M27 65l-16 3M73 60l17-3M73 65l16 3" stroke="#6b5858" stroke-width="1.3"/>
       <circle cx="29" cy="62" r="5" fill="#ff8fab" opacity=".45"/><circle cx="71" cy="62" r="5" fill="#ff8fab" opacity=".45"/>`, "cat");
  }

  function bloom(x, y, r, petal, n, core) {
    let p = "";
    for (let i = 0; i < n; i++)
      p += `<ellipse cx="${x}" cy="${y - r * .6}" rx="${r * .34}" ry="${r * .62}" fill="${petal}" transform="rotate(${i * 360 / n} ${x} ${y})"/>`;
    return p + `<circle cx="${x}" cy="${y}" r="${r * .3}" fill="${core}"/>`;
  }
  const flower = () => svg("0 0 120 120",
    `<path d="M60 112Q55 80 40 50M62 112Q70 80 88 46M60 112V60" stroke="#6f8f62" stroke-width="3" fill="none"/>
     <path d="M52 86q-30-4-34-24q26 0 34 24M68 90q28-4 34-22q-26 0-34 22" fill="#8aa876"/>
     ${bloom(46, 48, 24, "#f2a7bb", 8, "#d9607f")}${bloom(80, 56, 19, "#fffaf0", 11, "#f2b632")}${bloom(84, 30, 11, "#a996d6", 6, "#6d58a8")}`, "flower");

  function town() {
    let h = `<path d="M0 90Q90 30 190 80T400 60T600 75V160H0z" fill="#6b55a8" opacity=".7"/>`;
    for (let i = 0; i < 17; i++) {
      const x = i * 36 + (i % 3) * 4, ht = 26 + (i * 17) % 24, y = 150 - ht;
      h += `<rect x="${x}" y="${y}" width="28" height="${ht + 10}" fill="${i % 2 ? "#4b3580" : "#573f8f"}"/>
            <path d="M${x - 4} ${y}L${x + 14} ${y - 18}L${x + 32} ${y}z" fill="#382766"/>
            <rect x="${x + 6}" y="${y + 8}" width="6" height="8" fill="#ffd98a"/>
            <rect x="${x + 17}" y="${y + 8}" width="6" height="8" fill="${i % 3 ? "#ffd98a" : "#2d1f55"}"/>`;
    }
    return `<svg viewBox="0 0 600 160" preserveAspectRatio="xMidYMax slice">${h}</svg>`;
  }

  return { cat, flower, town };
})();
