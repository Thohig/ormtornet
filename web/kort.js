// Spelkortens bilder (docs/spelkort.md). Varje motiv är en liten SVG i
// samma stil som ormkorten: några få former i jordfärger på pergament,
// utan text, så att bilderna är desamma på båda språken. Servern säger
// motivet (bild i data/ eller id:t); ett motiv som saknas här ritas som
// facklan.
//
//   Kort.bild(motiv, { svag, fallen, forbannad })  SVG-text för kortets bild
//   Kort.mini(motiv, { svag, fallen, forbannad })  ett litet kort framför en rad
//   Kort.ikon(motiv)                               bara motivet, som ikon bland tecknen

const Kort = (() => {
  const f = (n) => n.toFixed(1);
  // Färgerna på pergamentet.
  const BLAECK = "#2a1e12";
  const BRUN = "#6b4a24";
  const STEN = "#8a7f6e";
  const MORK_STEN = "#5f564a";
  const JARN = "#4a4844";
  const GULD = "#d9a63a";
  const GRON = "#5b6b34";
  const ROD = "#8a2a18";
  const svg = (inner) => `<svg viewBox="0 0 100 100" aria-hidden="true">${inner}</svg>`;

  // En vägg av stenar i bakgrunden, svag så att motivet syns.
  const vagg = (y0 = 6, y1 = 94) => {
    let s = "";
    for (let y = y0, rad = 0; y < y1; y += 14, rad++) {
      for (let x = rad % 2 ? -8 : 6; x < 94; x += 28) {
        s += `<rect x="${Math.max(6, x)}" y="${y}" width="${Math.min(26, 94 - Math.max(6, x))}" height="12" rx="2" fill="${STEN}" opacity="0.18"/>`;
      }
    }
    return s;
  };
  // Ett golv i perspektiv, som en ljus fläck.
  const golv = (cy = 78) => `<ellipse cx="50" cy="${cy}" rx="42" ry="14" fill="${STEN}" opacity="0.25"/>`;
  // En låga, med mitten i (x, y) och höjden h.
  const laga = (x, y, h) =>
    `<path d="M${x} ${y - h}q${h * 0.45} ${h * 0.5} ${h * 0.3} ${h * 0.8}q-${h * 0.3} ${h * 0.35} -${h * 0.6} 0q-${h * 0.15} -${h * 0.4} ${h * 0.3} -${h * 0.8}z" fill="#e8a83a"/>` +
    `<path d="M${x} ${y - h * 0.55}q${h * 0.2} ${h * 0.3} ${h * 0.12} ${h * 0.45}q-${h * 0.12} ${h * 0.15} -${h * 0.24} 0q-${h * 0.06} -${h * 0.2} ${h * 0.12} -${h * 0.45}z" fill="#fff0b0"/>`;

  const BILDER = {};

  // ---- Ormen ----

  // serpentSpiral ger slingorna som en bana: en spiral från mitten och ut,
  // med huvudet i änden.
  function serpentSpiral(cx, cy, turns, r0, grow) {
    const pts = [];
    for (let a = 0; a <= turns * Math.PI * 2; a += 0.15) {
      const r = r0 + grow * a;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.62]);
    }
    return pts;
  }

  // ormen ritar ormen som sover hoprullad, som rör sig med ett öga på
  // glänt, eller två gula ögon i mörkret.
  function ormen(kind) {
    const pts = kind === "vaknar"
      ? serpentSpiral(50, 50, 2.6, 3, 2.5) // slingorna i mörkret, innanför rutan
      : serpentSpiral(50, 60, kind === "ror_sig" ? 2.3 : 2.6, 4, 4.6);
    const d = "M" + pts.map(([x, y]) => f(x) + " " + f(y)).join("L");
    const [hx, hy] = pts[pts.length - 1];
    const [px, py] = pts[pts.length - 4];
    const ang = (Math.atan2(hy - py, hx - px) * 180) / Math.PI;
    const head = `<g transform="translate(${f(hx)} ${f(hy)}) rotate(${f(ang)})">
<ellipse rx="8" ry="5.5" fill="#4f5e2f" stroke="#1d2410" stroke-width="1.2"/>
${kind === "sover"
    ? `<path d="M0 -2.2q2.5 1.6 5 0" fill="none" stroke="#1d2410" stroke-width="1.1"/>`
    : `<ellipse cx="2.4" cy="-1.6" rx="1.8" ry="1.1" fill="#e8c040"/><path d="M0.6 -2.6q1.8 -0.8 3.6 0" fill="none" stroke="#1d2410" stroke-width="1"/>`}
</g>`;
    if (kind === "vaknar") {
      return `<rect x="4" y="4" width="92" height="92" rx="6" fill="#1a0b08"/>
<path d="${d}" fill="none" stroke="#3a1410" stroke-width="11" stroke-linecap="round" opacity="0.8"/>
${[34, 66].map((x) => `<ellipse cx="${x}" cy="46" rx="11" ry="7" fill="#ffd23a"/><ellipse cx="${x}" cy="46" rx="2" ry="6.5" fill="#1a0b08"/>`).join("")}
<circle cx="50" cy="46" r="40" fill="none" stroke="#a8402c" stroke-width="1.5" opacity="0.6"/>`;
    }
    const moves = kind === "ror_sig"
      ? `<path d="M10 34q6 -6 12 0M78 30q6 -6 12 0M84 80q4 -5 8 0" fill="none" stroke="${BRUN}" stroke-width="1.6" stroke-linecap="round"/>`
      : `<text x="78" y="28" font-size="9" fill="${BRUN}" font-family="serif">z</text><text x="84" y="20" font-size="7" fill="${BRUN}" font-family="serif">z</text>`;
    return `<ellipse cx="50" cy="62" rx="40" ry="22" fill="#c9a24f" opacity="0.35"/>
${[[38, 70], [56, 74], [66, 64], [30, 60]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3.2" ry="1.6" fill="${GULD}" stroke="#7a5a1a" stroke-width="0.6"/>`).join("")}
<path d="${d}" fill="none" stroke="#1d2410" stroke-width="11.5" stroke-linecap="round"/>
<path d="${d}" fill="none" stroke="#5b6b34" stroke-width="9" stroke-linecap="round"/>
<path d="${d}" fill="none" stroke="#8a9a52" stroke-width="2" stroke-linecap="round" stroke-dasharray="1.5 3"/>
${head}
${moves}`;
  }
  BILDER.sover = () => ormen("sover");
  BILDER.ror_sig = () => ormen("ror_sig");
  BILDER.vaknar = () => ormen("vaknar");

  // ---- Facklan: rundan utan eget motiv ----

  BILDER.fackla = () => `${vagg()}
<path d="M44 40h12l-3 8h-6z" fill="${JARN}"/>
<rect x="47" y="46" width="6" height="40" rx="2" fill="${BRUN}"/>
<path d="M40 52h20" stroke="${JARN}" stroke-width="3" stroke-linecap="round"/>
<circle cx="50" cy="30" r="20" fill="#e8a83a" opacity="0.15"/>
${laga(50, 41, 26)}`;

  // ---- Fällorna ----

  // Ett galler av spetsiga järnstänger som rasar ner i en dörröppning.
  BILDER.fallgaller = () => `${vagg()}
<path d="M24 92V40a26 26 0 0 1 52 0v52z" fill="#1e1610"/>
${[30, 38, 46, 54, 62, 70].map((x) => `<path d="M${x - 1.6} 14h3.2V74h1.6l-3.2 9 -3.2 -9h1.6z" fill="#9a958c" stroke="${BLAECK}" stroke-width="0.7"/>`).join("")}
<rect x="24" y="22" width="52" height="4" fill="#8a857c" stroke="${BLAECK}" stroke-width="0.6"/><rect x="24" y="50" width="52" height="3" fill="#8a857c" stroke="${BLAECK}" stroke-width="0.6"/>
<path d="M20 10l6 4M80 10l-6 4M50 4v6" stroke="${BRUN}" stroke-width="1.6" stroke-linecap="round"/>`;

  // Ett golv som ger efter: plattor som spricker och faller ner i mörker.
  BILDER.rasande_golv = () => `${vagg(6, 40)}
<path d="M6 46h88v48H6z" fill="${STEN}" opacity="0.35"/>
<path d="M22 56l14 -6 24 2 16 10 -6 18 -22 8 -20 -6 -10 -14z" fill="#140e09"/>
<path d="M30 74l6 -4 4 6zM58 60l7 2 -3 6zM44 84l6 -3 2 5z" fill="${MORK_STEN}"/>
<path d="M6 50l16 6M76 62l18 -6M60 52l10 -6M36 50l-8 -4M76 62l6 16" stroke="${BLAECK}" stroke-width="1.2" fill="none"/>`;

  // Ett golv som vrider sig: en skiva med pilar runt.
  BILDER.roterande = () => `${vagg(6, 36)}
<ellipse cx="50" cy="64" rx="40" ry="20" fill="${STEN}" opacity="0.3"/>
<ellipse cx="50" cy="64" rx="30" ry="14" fill="${MORK_STEN}" opacity="0.55" stroke="${BLAECK}" stroke-width="1"/>
<path d="M50 64l30 0M50 64l-24 8M50 64l-6 -14" stroke="${BLAECK}" stroke-width="0.8" opacity="0.6"/>
<path d="M22 50a32 16 0 0 1 50 -6" fill="none" stroke="${BRUN}" stroke-width="2"/><path d="M72 44l-1 -6 6 3z" fill="${BRUN}"/>
<path d="M78 80a32 16 0 0 1 -50 6" fill="none" stroke="${BRUN}" stroke-width="2"/><path d="M28 86l1 6 -6 -3z" fill="${BRUN}"/>`;

  // Pilar ur små hål i väggen.
  BILDER.pilar = () => `${vagg()}
${[24, 46, 68].map((y) => `<circle cx="12" cy="${y}" r="3" fill="#140e09"/>`).join("")}
${[[24, 62], [46, 82], [68, 50]].map(([y, x]) => `<path d="M${x - 34} ${y}H${x}" stroke="${BRUN}" stroke-width="1.8"/><path d="M${x} ${y}l-6 -3v6z" fill="${JARN}"/><path d="M${x - 34} ${y}l-4 -3M${x - 34} ${y}l-4 3M${x - 30} ${y}l-4 -3M${x - 30} ${y}l-4 3" stroke="${ROD}" stroke-width="1"/><path d="M${x - 40} ${y - 4}h-8M${x - 42} ${y + 4}h-6" stroke="${STEN}" stroke-width="1" opacity="0.6"/>`).join("")}`;

  // En söt, gulgrön dimma som väller fram.
  BILDER.dimma = () => `${vagg()}
${[[30, 70, 18], [56, 64, 22], [76, 74, 14], [44, 50, 14], [64, 46, 12], [20, 54, 10]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#b8c24a" opacity="0.45"/>`).join("")}
<path d="M14 82q12 -8 24 0t24 0t24 0" fill="none" stroke="#8a9a32" stroke-width="2" opacity="0.7"/>
<path d="M20 40q8 -6 16 0M60 30q8 -6 16 0" fill="none" stroke="#8a9a32" stroke-width="1.4" opacity="0.6"/>`;

  // En grop full av små ormar.
  BILDER.ormgrop = () => `${vagg(6, 40)}
<ellipse cx="50" cy="66" rx="40" ry="22" fill="${STEN}" opacity="0.3"/>
<ellipse cx="50" cy="66" rx="32" ry="16" fill="#140e09"/>
${[[30, 66], [44, 72], [56, 62], [66, 70], [40, 60], [58, 74]].map(([x, y], i) => `<path d="M${x} ${y}q3 -4 6 0t6 0t6 0" fill="none" stroke="${i % 2 ? "#7a8a3a" : GRON}" stroke-width="2.2" stroke-linecap="round"/><circle cx="${x + 18}" cy="${y}" r="1.6" fill="#e8c040"/>`).join("")}`;

  // Ett väldigt, genomskinligt skinn som har fastnat runt en.
  // En grund pöl som fräser, med mynt som löses upp.
  BILDER.sur_pol = () => `${golv(60)}
<ellipse cx="50" cy="74" rx="38" ry="14" fill="#5a6a2a" stroke="${BLAECK}" stroke-width="1.2"/>
<ellipse cx="50" cy="72" rx="30" ry="9" fill="#8a9a3a" opacity="0.7"/>
${[[34, 70], [46, 74], [60, 69], [68, 76], [40, 78]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="none" stroke="#d8e090" stroke-width="0.9"/>`).join("")}
<ellipse cx="54" cy="73" rx="4.5" ry="2" fill="#d8b040" opacity="0.6"/><ellipse cx="44" cy="70" rx="3" ry="1.4" fill="#d8b040" opacity="0.35"/>
${[[40, 58], [52, 54], [62, 60]].map(([x, y]) => `<path d="M${x} ${y}q-3 -6 0 -12q3 -6 0 -12" fill="none" stroke="#b8c070" stroke-width="1" opacity="0.6"/>`).join("")}`;

  // Två rader spetsiga stenar som biter om en fot.
  BILDER.tander = () => `${golv(56)}
<path d="M10 64h80v8H10z" fill="#3a2e22"/>
${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${12 + i * 11} 66l5 -20 5 20z" fill="#b8ac94" stroke="${BLAECK}" stroke-width="0.9"/>`).join("")}
${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${17 + i * 11} 70l5 18 5 -18z" fill="#a89c84" stroke="${BLAECK}" stroke-width="0.9"/>`).join("")}
<path d="M44 30q4 22 2 40" stroke="#5a4630" stroke-width="9" stroke-linecap="round"/>`;

  BILDER.skinn = () => `${vagg()}
<path d="M14 30q20 -14 36 0t36 0v50q-18 12 -36 0t-36 0z" fill="#efe6d0" opacity="0.7" stroke="${STEN}" stroke-width="1.2"/>
${[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4].map((c) => `<path d="M${20 + c * 14 + (r % 2) * 7} ${38 + r * 11}q4 -5 8 0" fill="none" stroke="${STEN}" stroke-width="0.9" opacity="0.8"/>`).join("")).join("")}
<path d="M50 30v52" stroke="${STEN}" stroke-width="0.8" stroke-dasharray="2 3" opacity="0.6"/>`;

  // En väldig klocka i taket som slår.
  BILDER.klocka = () => `<rect x="6" y="6" width="88" height="8" fill="${MORK_STEN}" opacity="0.5"/>
<path d="M50 14v8" stroke="${JARN}" stroke-width="3"/>
<path d="M34 64q0 -40 16 -42q16 2 16 42l6 6H28z" fill="#a8823a" stroke="${BLAECK}" stroke-width="1.2"/>
<path d="M40 60q0 -26 8 -32" fill="none" stroke="#e0c070" stroke-width="2" opacity="0.6"/>
<circle cx="50" cy="76" r="5" fill="${JARN}"/>
<path d="M16 46q-6 10 0 20M10 40q-9 16 0 32M84 46q6 10 0 20M90 40q9 16 0 32" fill="none" stroke="${BRUN}" stroke-width="1.6" stroke-linecap="round"/>`;

  // En varm vindpust som släcker lågan.
  BILDER.morker = () => `<rect x="4" y="4" width="92" height="92" rx="6" fill="#1a130c" opacity="0.85"/>
<path d="M44 34h12M50 28v6" stroke="${JARN}" stroke-width="2"/>
<path d="M40 38h20l-2 34H42z" fill="#2a2018" stroke="${JARN}" stroke-width="1.6"/>
<path d="M40 72h20" stroke="${JARN}" stroke-width="3"/>
<path d="M50 62q-3 -6 2 -12q-1 6 3 8" fill="none" stroke="#8a7f6e" stroke-width="1.4" opacity="0.8"/>
<path d="M50 50q-6 -8 0 -14q4 -6 -2 -12" fill="none" stroke="#8a7f6e" stroke-width="1" opacity="0.5"/>
<path d="M8 50q14 -4 26 0M10 58q12 -3 22 0M12 42q10 -3 18 0" fill="none" stroke="#c89a5a" stroke-width="1.4" stroke-linecap="round" opacity="0.7"/>`;

  // Ett eko som inte vill tystna: ringar som går genom stenen.
  BILDER.eko = () => `${vagg()}
${[8, 16, 25, 35, 46].map((r, i) => `<circle cx="50" cy="54" r="${r}" fill="none" stroke="${BRUN}" stroke-width="${2.2 - i * 0.35}" opacity="${1 - i * 0.17}"/>`).join("")}
<circle cx="50" cy="54" r="3" fill="${BLAECK}"/>`;

  // ---- Varelserna och striden ----

  // Något blekt och mångbent som kryper ur en springa.
  BILDER.krypare = () => {
    const led = [0, 1, 2, 3, 4, 5].map((i) => [26 + i * 10, 56 - Math.sin(i / 1.7) * 8]);
    return `${vagg()}
<path d="M8 22q24 8 24 34q0 20 -6 38" fill="none" stroke="#140e09" stroke-width="4"/>
${led.map(([x, y]) => `<path d="M${f(x)} ${f(y)}l-5 -14 -4 -5M${f(x)} ${f(y)}l-4 16 -5 5" fill="none" stroke="#8a8270" stroke-width="1.6" stroke-linecap="round"/>`).join("")}
${led.map(([x, y]) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="7.5" ry="6" fill="#e6dfcf" stroke="#8a8270" stroke-width="1"/>`).join("")}
<ellipse cx="88" cy="52" rx="7" ry="6" fill="#efe9dc" stroke="#8a8270" stroke-width="1"/>
<path d="M93 48l4 -4M93 55l4 3" stroke="#8a8270" stroke-width="1.2" stroke-linecap="round"/>`;
  };

  // Något långt och väsande, som reser sig med öppen käft.
  BILDER.yngel = () => `${golv(84)}
<path d="M14 86q20 -6 30 -2t24 -8q10 -10 0 -22t-6 -24" fill="none" stroke="#1d2410" stroke-width="9" stroke-linecap="round"/>
<path d="M14 86q20 -6 30 -2t24 -8q10 -10 0 -22t-6 -24" fill="none" stroke="${GRON}" stroke-width="7" stroke-linecap="round"/>
<path d="M62 30l14 -8 4 6 -6 4 6 4 -4 4 -14 -6z" fill="${GRON}" stroke="#1d2410" stroke-width="1"/>
<circle cx="68" cy="27" r="1.6" fill="#e8c040"/>
<path d="M80 30l8 -2M88 28l3 -3M88 28l3 2" stroke="${ROD}" stroke-width="1.1" stroke-linecap="round"/>
<path d="M84 14q4 -2 6 2M86 8q6 -2 8 4" fill="none" stroke="${BRUN}" stroke-width="1.2" stroke-linecap="round"/>`;

  // Något smalt och svart som slingrar sig bort med mynt i munnen.
  BILDER.tjuvorm = () => `${golv(84)}
<path d="M10 78q12 -14 24 -2t24 0t16 -18q-2 -14 -14 -14" fill="none" stroke="#6a6474" stroke-width="7" stroke-linecap="round"/>
<path d="M10 78q12 -14 24 -2t24 0t16 -18q-2 -14 -14 -14" fill="none" stroke="#1a181f" stroke-width="5.2" stroke-linecap="round"/>
<path d="M62 38l-16 1 -7 4 7 2 -5 6 8 1 14 -3z" fill="#1a181f" stroke="#6a6474" stroke-width="1"/>
<circle cx="54" cy="42" r="1.7" fill="#e8c040"/>
<ellipse cx="38" cy="47" rx="6" ry="5" fill="#d9a93a" stroke="#6a4a08" stroke-width="1"/>
<ellipse cx="32" cy="88" rx="5" ry="2.6" fill="#d9a93a" stroke="#6a4a08" stroke-width="0.9"/>
<ellipse cx="22" cy="91" rx="4.4" ry="2.3" fill="#c9952e" stroke="#6a4a08" stroke-width="0.9"/>`;

  // En gestalt i fjällrustning, med spjut.
  BILDER.fjallvakt = () => `${vagg()}
<path d="M72 8V92" stroke="${BRUN}" stroke-width="2.4"/><path d="M72 4l-4 10h8z" fill="${JARN}"/>
<path d="M38 90l4 -30h16l4 30z" fill="#3c4a32"/>
<path d="M34 64q-2 -22 16 -26q18 4 16 26z" fill="#4f5e3c" stroke="${BLAECK}" stroke-width="1"/>
${[0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => `<path d="M${38 + c * 7 + (r % 2) * 3.5} ${46 + r * 5}q3.5 4 7 0" fill="none" stroke="#a8b47a" stroke-width="0.9"/>`).join("")).join("")}
<path d="M40 30q10 -16 20 0v6H40z" fill="#4f5e3c" stroke="${BLAECK}" stroke-width="1"/>
<rect x="43" y="31" width="14" height="3" fill="#140e09"/>
<path d="M64 50l8 -6" stroke="#4f5e3c" stroke-width="5" stroke-linecap="round"/>`;

  // En grönaktig skepnad som svävar.
  BILDER.gallgast = () => `<rect x="4" y="4" width="92" height="92" rx="6" fill="#2a2a1c" opacity="0.25"/>
<path d="M30 86q-4 -40 6 -56q14 -20 28 0q10 16 6 56l-7 -6 -6 8 -6 -8 -7 8 -7 -8z" fill="#a8c890" opacity="0.7" stroke="#5a7a48" stroke-width="1.2"/>
<ellipse cx="44" cy="42" rx="4" ry="6" fill="#1e2a16"/><ellipse cx="58" cy="42" rx="4" ry="6" fill="#1e2a16"/>
<ellipse cx="51" cy="58" rx="3.5" ry="5" fill="#1e2a16"/>
<path d="M20 50q-6 6 0 12M82 46q6 6 0 12" fill="none" stroke="#7a9a64" stroke-width="1.4" opacity="0.7"/>`;

  // Något litet och fjällvingat: tre små skepnader som virvlar.
  BILDER.fladdrare = () => `${vagg()}
${[[30, 34, 1], [62, 26, 0.8], [52, 60, 1.2]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})">
<path d="M0 0q-8 -10 -18 -6q6 2 8 8q-6 0 -10 4q8 2 20 -6z" fill="#4a4034" stroke="#1a140e" stroke-width="0.8"/>
<path d="M0 0q8 -10 18 -6q-6 2 -8 8q6 0 10 4q-8 2 -20 -6z" fill="#4a4034" stroke="#1a140e" stroke-width="0.8"/>
<ellipse cx="0" cy="1" rx="2.6" ry="4" fill="#2a2018"/><circle cx="-1" cy="-1" r="0.7" fill="#e8c040"/><circle cx="1" cy="-1" r="0.7" fill="#e8c040"/>
</g>`).join("")}
<path d="M20 80q10 -6 20 0M58 84q8 -4 16 0" fill="none" stroke="${BRUN}" stroke-width="1" opacity="0.6"/>`;

  // Något lågt som springer på fyra ben, med nosen mot golvet.
  BILDER.fjallhund = () => `${golv(80)}
<path d="M20 62q4 -14 24 -14h20q12 0 18 8l8 2 -2 6 -10 -1q-4 6 -14 6H38q-12 0 -18 -7z" fill="#4f5e3c" stroke="${BLAECK}" stroke-width="1.2"/>
${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${30 + i * 8} ${52 - (i % 2) * 2}q3 3 6 0" fill="none" stroke="#a8b47a" stroke-width="0.9"/>`).join("")}
<path d="M28 66l-6 14M38 68l2 13M58 68l-4 13M68 66l6 13" stroke="#3c4a32" stroke-width="4" stroke-linecap="round"/>
<circle cx="80" cy="56" r="1.5" fill="#e8c040"/><path d="M86 62l4 2M85 64l3 3" stroke="#f2ecdd" stroke-width="1"/>
<path d="M20 60q-10 -4 -12 -12" fill="none" stroke="#4f5e3c" stroke-width="3" stroke-linecap="round"/>`;

  // Något stort som ligger hopringlat över en hög med ägg.
  BILDER.ruvare = () => `${golv(82)}
<path d="M10 84q4 -34 40 -38q36 4 40 38z" fill="#5a4630" stroke="${BLAECK}" stroke-width="1.4"/>
<path d="M18 80q6 -24 32 -26q26 2 32 26" fill="none" stroke="#7a6040" stroke-width="3"/>
${[[36, 76], [46, 72], [56, 76], [42, 82], [52, 82], [62, 82]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="6.5" fill="#e8e0cc" stroke="#8a8270" stroke-width="0.8"/>`).join("")}
<path d="M78 52q8 -18 -2 -28q-6 -4 -12 2" fill="none" stroke="#5a4630" stroke-width="7" stroke-linecap="round"/>
<ellipse cx="62" cy="28" rx="8" ry="5" fill="#5a4630" stroke="${BLAECK}" stroke-width="1"/><circle cx="58" cy="27" r="1.4" fill="#e8c040"/>
<circle cx="70" cy="86" r="2" fill="#d8b040"/><circle cx="28" cy="86" r="1.6" fill="#d8b040"/>`;

  // Ett väsen av vita ben.
  BILDER.benvaktare = () => `${vagg()}
<circle cx="50" cy="24" r="12" fill="#f2ecdd" stroke="#8a8270" stroke-width="1"/>
<ellipse cx="45" cy="23" rx="3" ry="3.6" fill="${BLAECK}"/><ellipse cx="55" cy="23" rx="3" ry="3.6" fill="${BLAECK}"/>
<path d="M50 27l-2 4h4z" fill="${BLAECK}"/><path d="M44 33h12" stroke="${BLAECK}" stroke-width="1" stroke-dasharray="1.5 1"/>
<path d="M50 36v38" stroke="#f2ecdd" stroke-width="3"/>
${[42, 49, 56, 63].map((y, i) => `<path d="M50 ${y}q-${14 - i * 2} 2 -${14 - i * 2} 8M50 ${y}q${14 - i * 2} 2 ${14 - i * 2} 8" fill="none" stroke="#f2ecdd" stroke-width="2.2" stroke-linecap="round"/>`).join("")}
<path d="M50 74l-10 18M50 74l10 18M36 42l-14 18M64 42l14 18" stroke="#f2ecdd" stroke-width="3" stroke-linecap="round"/>
<path d="M22 60l-2 4M78 60l2 4" stroke="#8a8270" stroke-width="2"/>`;

  // Två skuggor som slåss: en annan vandrare.
  const skugga = (x, vand) => `<g transform="translate(${x} 0) scale(${vand} 1)">
<circle cx="0" cy="34" r="7" fill="#2a2018"/>
<path d="M-8 90l2 -30q-4 -12 6 -18q10 6 6 18l2 30z" fill="#2a2018"/>
<path d="M4 50l14 -10" stroke="#2a2018" stroke-width="4" stroke-linecap="round"/></g>`;
  BILDER.vandrare = () => `${golv(86)}
${skugga(30, 1)}${skugga(70, -1)}
<path d="M44 40l18 -22M56 40l-18 -22" stroke="#9a958c" stroke-width="2" stroke-linecap="round"/>
<circle cx="50" cy="29" r="3" fill="#fff0b0" opacity="0.9"/>`;

  // Krysset över en varelse som har fallit.
  const KRYSS = `<path d="M18 18L82 82M82 18L18 82" stroke="${ROD}" stroke-width="5" stroke-linecap="round" opacity="0.75"/>`;

  // ---- Föremålen, dryckerna och guldet ----

  // Föremålen ligger på en fläck ljus, som på ett bord.
  const ljus = `<circle cx="50" cy="52" r="38" fill="#fff6dc" opacity="0.35"/>`;

  // Rep med kroken kvar.
  BILDER.rep = () => `${ljus}
${[0, 1, 2].map((i) => `<ellipse cx="44" cy="${62 - i * 4}" rx="${22 - i * 3}" ry="${10 - i}" fill="none" stroke="#a8823a" stroke-width="4.5"/>`).join("")}
${[0, 1, 2].map((i) => `<ellipse cx="44" cy="${62 - i * 4}" rx="${22 - i * 3}" ry="${10 - i}" fill="none" stroke="${BRUN}" stroke-width="1" stroke-dasharray="2 2"/>`).join("")}
<path d="M64 56q10 -10 12 -26" fill="none" stroke="#a8823a" stroke-width="4"/>
<path d="M76 30v-8q0 -6 -6 -6q-6 0 -6 6" fill="none" stroke="${JARN}" stroke-width="3.5" stroke-linecap="round"/>
<path d="M64 22l-3 4" stroke="${JARN}" stroke-width="3" stroke-linecap="round"/>`;

  // Fjällamuletten i en snodd.
  BILDER.amulett = () => `${ljus}
<path d="M30 14q20 30 20 30q0 0 20 -30" fill="none" stroke="${BRUN}" stroke-width="1.6"/>
<ellipse cx="50" cy="60" rx="17" ry="21" fill="#5b6b34" stroke="${BLAECK}" stroke-width="1.4"/>
${[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => `<path d="M${38 + c * 8 + (r % 2) * 4} ${48 + r * 7}q4 5 8 0" fill="none" stroke="#a8b47a" stroke-width="1"/>`).join("")).join("")}
<circle cx="50" cy="40" r="3.5" fill="none" stroke="${GULD}" stroke-width="1.6"/>`;

  // En extra veke, hoprullad, och en gnista.
  BILDER.veke = () => {
    const spiral = "M50 60m-16 0a16 16 0 1 0 32 0a12 12 0 1 0 -24 0a8 8 0 1 0 16 0a4 4 0 1 0 -8 0";
    return `${ljus}
<path d="${spiral}" fill="none" stroke="${BRUN}" stroke-width="6"/>
<path d="M34 60q-6 -16 6 -30" fill="none" stroke="${BRUN}" stroke-width="6" stroke-linecap="round"/>
<path d="${spiral}" fill="none" stroke="#e6d8b8" stroke-width="3.6"/>
<path d="M34 60q-6 -16 6 -30" fill="none" stroke="#e6d8b8" stroke-width="3.6" stroke-linecap="round"/>
<path d="M40 30l0 -3" stroke="${BLAECK}" stroke-width="2"/>
${laga(40, 28, 14)}`;
  };

  // En bucklig sköld.
  BILDER.skold = () => `${ljus}
<path d="M50 14l30 10q0 40 -30 62q-30 -22 -30 -62z" fill="#8a7a5a" stroke="${BLAECK}" stroke-width="1.6"/>
<path d="M50 20l24 8q0 32 -24 50q-24 -18 -24 -50z" fill="#a8946a"/>
<path d="M50 22v54M28 40h44" stroke="${BRUN}" stroke-width="2"/>
<ellipse cx="38" cy="54" rx="5" ry="3" fill="#6a5a3a" opacity="0.6"/><ellipse cx="62" cy="34" rx="4" ry="2.5" fill="#6a5a3a" opacity="0.6"/>
<path d="M60 58l6 4" stroke="${BLAECK}" stroke-width="1"/>`;

  // Väskan med dubbel botten.
  BILDER.vaska = () => `${ljus}
<path d="M24 40h52l-4 46H28z" fill="#7a5a34" stroke="${BLAECK}" stroke-width="1.4"/>
<path d="M24 40q26 -16 52 0" fill="#8a6a40" stroke="${BLAECK}" stroke-width="1.4"/>
<path d="M36 34q14 -22 28 0" fill="none" stroke="${BRUN}" stroke-width="3"/>
<path d="M28 74h44" stroke="${GULD}" stroke-width="1.4" stroke-dasharray="3 2"/>
<ellipse cx="44" cy="80" rx="3" ry="1.4" fill="${GULD}"/><ellipse cx="54" cy="81" rx="3" ry="1.4" fill="${GULD}"/>
<rect x="46" y="44" width="8" height="6" rx="1" fill="${GULD}"/>`;

  // Slagrutan: en kluven hasselkvist vars spets drar nedåt mot guld.
  BILDER.slagruta = () => `${ljus}
<path d="M22 22q12 14 26 30M78 18q-12 16 -28 34" fill="none" stroke="#7a5a34" stroke-width="5" stroke-linecap="round"/>
<path d="M22 22q12 14 26 30M78 18q-12 16 -28 34" fill="none" stroke="#a88456" stroke-width="2" stroke-linecap="round"/>
<path d="M49 52q2 12 -2 22" fill="none" stroke="#7a5a34" stroke-width="5" stroke-linecap="round"/>
<path d="M28 26l-4 -2M72 22l4 -3" stroke="#6a8a4a" stroke-width="3" stroke-linecap="round"/>
<path d="M40 80q8 4 16 0" fill="none" stroke="${GULD}" stroke-width="1.4" stroke-dasharray="2 3"/>
${[[38, 88], [50, 90], [62, 87]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="2.4" fill="${GULD}" stroke="#7a5a1a" stroke-width="1"/>`).join("")}`;

  // Rökpulver: en liten pung och rök.
  BILDER.rokpulver = () => `${ljus}
<path d="M34 86q-10 -20 6 -32h20q16 12 6 32z" fill="#8a7a64" stroke="${BLAECK}" stroke-width="1.2"/>
<path d="M40 54q10 -6 20 0" fill="none" stroke="${BRUN}" stroke-width="2.4"/>
${[[46, 40, 9], [58, 30, 11], [42, 22, 8], [62, 14, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#b8b0a0" opacity="0.6"/>`).join("")}`;

  // En spegelskärva.
  BILDER.spegel = () => `${ljus}
<path d="M30 80l12 -60 30 18 -8 46z" fill="#c8d0d4" stroke="${BLAECK}" stroke-width="1.4"/>
<path d="M38 70l8 -40 20 12" fill="none" stroke="#fff" stroke-width="2" opacity="0.7"/>
<path d="M46 60l12 -6M44 68l10 -4" stroke="#8a9aa4" stroke-width="1.2"/>`;

  // En kastkniv.
  // Gillret: rep och pinnar spända över en dörröppning.
  BILDER.gillret = () => `${vagg()}
<path d="M22 92V30q28 -22 56 0v62" fill="#140e09" stroke="${BRUN}" stroke-width="2"/>
<path d="M22 70l56 -8M22 58l56 6" stroke="#c8b48a" stroke-width="1.6"/>
<path d="M30 92l10 -30M70 92l-8 -30" stroke="#8a6a3a" stroke-width="3" stroke-linecap="round"/>
<circle cx="50" cy="64" r="2.4" fill="#c8b48a"/><path d="M50 64l-6 10M50 64l6 10" stroke="#c8b48a" stroke-width="1.2"/>`;

  BILDER.kastkniv = () => `${ljus}
<path d="M24 80l40 -44 10 -10 -6 14 -40 42z" fill="#b8b4ac" stroke="${BLAECK}" stroke-width="1.2"/>
<path d="M30 76l40 -44" stroke="#efece6" stroke-width="1" opacity="0.8"/>
<path d="M20 70l14 14" stroke="${BRUN}" stroke-width="3" stroke-linecap="round"/>
<path d="M12 90l12 -12" stroke="${BRUN}" stroke-width="5" stroke-linecap="round"/>
<circle cx="12" cy="90" r="3.5" fill="none" stroke="${JARN}" stroke-width="1.6"/>`;

  // Tornet andas: en vägg som glider isär, med en ny öppning och luft som
  // strömmar ut.
  BILDER.andas = () => `${vagg()}
<path d="M14 20h26v66H14z" fill="${MORK_STEN}" opacity="0.8"/>
<path d="M60 20h26v66H60z" fill="${MORK_STEN}" opacity="0.8"/>
<path d="M40 20h20v66H40z" fill="#1e1610" opacity="0.85"/>
<path d="M40 20q-6 33 0 66M60 20q6 33 0 66" fill="none" stroke="${BLAECK}" stroke-width="1.4"/>
${[34, 50, 66].map((y, i) => `<path d="M44 ${y}q6 -${4 + i} 12 0" fill="none" stroke="#e6d8b8" stroke-width="1.6" opacity="0.75"/>`).join("")}
<path d="M34 50l-8 0M66 50l8 0" stroke="${BRUN}" stroke-width="2" stroke-linecap="round"/>
<path d="M26 50l4 -3v6zM74 50l-4 -3v6z" fill="${BRUN}"/>`;

  // ---- Det man hör (docs/ljuden-som-kort.md) ----

  // Någon tar en näve: en hand som sträcker sig ner ur mörkret mot en
  // guldhög.
  BILDER.nave = () => `<rect x="4" y="4" width="92" height="92" rx="6" fill="#2a2018" opacity="0.5"/>
<path d="M14 88q36 -30 72 0z" fill="${GULD}" stroke="${BRUN}" stroke-width="1.2"/>
${[[30, 80], [44, 74], [58, 76], [70, 82], [50, 84], [38, 86]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4" ry="1.8" fill="#f0c860" stroke="${BRUN}" stroke-width="0.6"/>`).join("")}
<path d="M44 6v34q-8 4 -8 14q0 8 6 10l14 2q8 -2 8 -10v-14q0 -6 -4 -6v-30z" fill="#b89a74" stroke="${BLAECK}" stroke-width="1.3"/>
<path d="M42 56l-6 8M48 60l-3 9M55 61l0 9M61 58l3 8" stroke="${BLAECK}" stroke-width="2.2" stroke-linecap="round"/>
<ellipse cx="50" cy="68" rx="3.5" ry="1.6" fill="${GULD}"/>`;

  // Ett skrik: en dörröppning i mörkret, och mynt som rullar ut.
  BILDER.skrik = () => `${vagg()}
<path d="M32 86v-50q18 -22 36 0v50z" fill="#140e08" stroke="${BLAECK}" stroke-width="1.6"/>
${[[24, 30], [76, 30], [18, 46], [82, 46]].map(([x, y]) => `<path d="M${x} ${y}l${x < 50 ? -6 : 6} -4M${x} ${y + 6}l${x < 50 ? -8 : 8} 0" stroke="${ROD}" stroke-width="2" stroke-linecap="round" opacity="0.8"/>`).join("")}
${[[44, 88], [56, 90], [66, 86], [74, 90]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3.6" ry="1.8" fill="${GULD}" stroke="${BRUN}" stroke-width="0.6"/>`).join("")}
<path d="M70 86l6 4" stroke="${BRUN}" stroke-width="0.8" stroke-dasharray="2 2"/>`;

  // Spåren: fotspår i dammet på golvet, som leder snett bort ur bilden.
  BILDER.spar = () => `<ellipse cx="50" cy="58" rx="46" ry="34" fill="${STEN}" opacity="0.3"/>
<ellipse cx="50" cy="58" rx="36" ry="24" fill="#c9b994" opacity="0.25"/>
${[0, 1, 2, 3, 4, 5].map((i) => {
    // Stegen går snett uppåt höger, vänster och höger fot om vartannat.
    const s = i % 2 ? 1 : -1;
    const x = 24 + i * 10.4 + s * 3.4;
    const y = 86 - i * 10.4 + s * 3.8;
    const k = 1 - i * 0.08;
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(45) scale(${k.toFixed(2)})" opacity="${(0.92 - i * 0.1).toFixed(2)}"><ellipse cx="0" cy="0" rx="4.4" ry="7" fill="${BLAECK}"/><ellipse cx="0" cy="10" rx="3.4" ry="3.2" fill="${BLAECK}"/></g>`;
  }).join("")}`;

  // Guld ur sprickan: en vägg med en spricka, och mynt som rasar ut.
  BILDER.spricka = () => `${vagg()}
<path d="M50 10l-6 18 8 10 -10 16 6 12 -4 16" fill="none" stroke="${BLAECK}" stroke-width="2.6" stroke-linejoin="round"/>
<path d="M50 10l-6 18 8 10 -10 16 6 12 -4 16" fill="none" stroke="#1e1610" stroke-width="5" opacity="0.35"/>
${[[46, 58, 0], [54, 66, 1], [40, 72, 0], [58, 78, 1], [48, 84, 0], [36, 86, 1], [62, 88, 0]].map(([x, y, k]) => `<ellipse cx="${x}" cy="${y}" rx="${k ? 4 : 3.4}" ry="1.8" fill="${GULD}" stroke="${BRUN}" stroke-width="0.6"/>`).join("")}
<circle cx="52" cy="46" r="2" fill="${GULD}"/><circle cx="47" cy="52" r="1.6" fill="${GULD}"/>`;

  // Ljus genom gluggarna: smala fönster högt upp och strålar ner i mörkret.
  BILDER.gluggar = () => `<rect x="4" y="4" width="92" height="92" rx="6" fill="#2a2018" opacity="0.55"/>
${[24, 48, 72].map((x) => `<rect x="${x - 3}" y="12" width="6" height="14" rx="3" fill="#fff6dc"/>`).join("")}
${[24, 48, 72].map((x) => `<path d="M${x - 3} 24L${x - 14} 90H${x + 10}L${x + 3} 24z" fill="#fff6dc" opacity="0.22"/>`).join("")}
${golv(86)}`;

  // Ormens ömsade skinn: ett torrt, genomskinligt rör av fjäll i en slinga.
  BILDER.ormskinn = () => `${golv(80)}
<path d="M16 74q8 -30 30 -24t28 -18q6 -8 -2 -16" fill="none" stroke="${BRUN}" stroke-width="13" stroke-linecap="round" opacity="0.55"/>
<path d="M16 74q8 -30 30 -24t28 -18q6 -8 -2 -16" fill="none" stroke="#f3ead6" stroke-width="10" stroke-linecap="round"/>
<path d="M16 74q8 -30 30 -24t28 -18q6 -8 -2 -16" fill="none" stroke="${STEN}" stroke-width="8" stroke-dasharray="2 3" stroke-linecap="round" opacity="0.6"/>
<path d="M68 12q-6 -4 -10 2" fill="none" stroke="${BRUN}" stroke-width="1.2"/>`;

  // Ett ras: tak som rasar ner i en dörröppning.
  BILDER.ras = () => `${vagg()}
<path d="M30 30h40v60H30z" fill="#1e1610" opacity="0.85"/>
<path d="M26 26h48v6H26z" fill="${MORK_STEN}"/>
${[[34, 78, 12, 10], [48, 74, 14, 14], [62, 80, 10, 9], [40, 62, 9, 8], [56, 60, 11, 9], [46, 48, 8, 7]].map(([x, y, w, h]) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="2" fill="${STEN}" stroke="${BLAECK}" stroke-width="0.8" transform="rotate(${(x * 7) % 30 - 15} ${x} ${y})"/>`).join("")}
${[[22, 40], [78, 44], [30, 20], [70, 18]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="${STEN}"/>`).join("")}`;

  // Den döde vandrar: ett kryss på golvet, och ben som reser sig ur det.
  BILDER.doden = () => `${golv(80)}
<path d="M38 74l24 10M62 74l-24 10" stroke="${ROD}" stroke-width="2.2" stroke-linecap="round" opacity="0.7"/>
<circle cx="50" cy="30" r="9" fill="#efe9da" stroke="${BLAECK}" stroke-width="1.2"/>
<circle cx="46.5" cy="29" r="2" fill="${BLAECK}"/><circle cx="53.5" cy="29" r="2" fill="${BLAECK}"/>
<path d="M50 39v28M40 48h20M42 56h16M44 64h12" stroke="#efe9da" stroke-width="3" stroke-linecap="round"/>
<path d="M50 39v28" stroke="${BLAECK}" stroke-width="0.8"/>`;

  // Klockslaget: en klocka i mörkret och ljudvågor, och en röd sol.
  BILDER.klockslag = () => `<rect x="4" y="4" width="92" height="92" rx="6" fill="#2a2018" opacity="0.45"/>
<circle cx="78" cy="22" r="9" fill="${ROD}" opacity="0.8"/>
<path d="M50 18v6" stroke="${JARN}" stroke-width="2"/>
<path d="M36 64q0 -38 14 -40q14 2 14 40z" fill="#a8823a" stroke="${BLAECK}" stroke-width="1.4"/>
<path d="M32 64h36" stroke="${BLAECK}" stroke-width="3" stroke-linecap="round"/>
<circle cx="50" cy="70" r="3.2" fill="${JARN}"/>
<path d="M22 44q-6 12 0 24M16 40q-9 16 0 32M78 44q6 12 0 24M84 40q9 16 0 32" fill="none" stroke="#e6d8b8" stroke-width="1.6" stroke-linecap="round" opacity="0.8"/>`;

  // Klockan stannar: klockan från klockslaget, stilla, med kläppen rakt
  // ner och en spindeltråd över, och en blek sol som står kvar.
  BILDER.klocka_stilla = () => `<rect x="4" y="4" width="92" height="92" rx="6" fill="#2a2018" opacity="0.35"/>
<circle cx="78" cy="22" r="9" fill="${GULD}" opacity="0.6"/>
<path d="M50 18v6" stroke="${JARN}" stroke-width="2"/>
<path d="M36 64q0 -38 14 -40q14 2 14 40z" fill="#a8823a" stroke="${BLAECK}" stroke-width="1.4"/>
<path d="M32 64h36" stroke="${BLAECK}" stroke-width="3" stroke-linecap="round"/>
<path d="M50 60v8" stroke="${JARN}" stroke-width="1.4"/><circle cx="50" cy="70" r="3.2" fill="${JARN}"/>
<path d="M20 14L50 40L84 70M50 40L20 60M50 40L72 12" stroke="#e6d8b8" stroke-width="0.6" opacity="0.7"/>
<path d="M32 26l12 14M60 22l-6 14M30 52l14 -8" stroke="#e6d8b8" stroke-width="0.5" opacity="0.5"/>`;

  // Det klirrar: en tung pung som har spruckit, och mynt som studsar ut.
  BILDER.klirrar = () => `${golv(82)}
<path d="M30 80q-6 -26 12 -34q-4 -6 4 -10h10q8 4 4 10q18 8 12 34z" fill="${BRUN}" stroke="${BLAECK}" stroke-width="1.4"/>
<path d="M44 36q6 4 12 0" fill="none" stroke="${BLAECK}" stroke-width="2"/>
<path d="M58 60l6 4 -4 5" fill="none" stroke="${BLAECK}" stroke-width="1.4"/>
${[[70, 56, 0], [78, 44, 1], [74, 74, 0], [84, 66, 1], [64, 40, 0]].map(([x, y, k]) => `<ellipse cx="${x}" cy="${y}" rx="${k ? 4 : 3.4}" ry="${k ? 2 : 3.4}" fill="${GULD}" stroke="${BRUN}" stroke-width="0.6"/>`).join("")}
<path d="M80 30l4 -4M88 38l5 -2M86 52l6 0" stroke="${GULD}" stroke-width="1.4" stroke-linecap="round"/>`;

  // Den glömda packningen: en sliten läderväska som ligger öppen, med
  // något som glimmar i, och damm från taket.
  BILDER.packning = () => `${golv(80)}
<path d="M24 78q-2 -22 6 -30h40q8 8 6 30z" fill="${BRUN}" stroke="${BLAECK}" stroke-width="1.4"/>
<path d="M30 48q20 -18 40 0" fill="none" stroke="${BLAECK}" stroke-width="2.4"/>
<path d="M28 50l-6 -10h56l-6 10z" fill="#8a6234" stroke="${BLAECK}" stroke-width="1.2"/>
<path d="M36 62h28M40 70h20" stroke="${BLAECK}" stroke-width="1" opacity="0.5"/>
<circle cx="50" cy="44" r="4" fill="${GULD}"/><path d="M50 34v4M43 37l3 3M57 37l-3 3" stroke="${GULD}" stroke-width="1.2" stroke-linecap="round"/>
${[[30, 14], [46, 20], [62, 12], [70, 24], [38, 26]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="${STEN}"/>`).join("")}`;

  // Yngel ur väggen: en spricka i muren och små slingrande ormar som
  // kryper ut ur den.
  BILDER.yngel_vagg = () => `${vagg()}
<path d="M50 8l-4 14 6 10 -8 14 4 10" fill="none" stroke="${BLAECK}" stroke-width="5" opacity="0.6" stroke-linejoin="round"/>
<path d="M50 8l-4 14 6 10 -8 14 4 10" fill="none" stroke="#1e1610" stroke-width="2.4" stroke-linejoin="round"/>
${[[48, 40, 30, 70, 0], [46, 52, 66, 80, 1], [50, 30, 74, 52, 0]].map(([x0, y0, x1, y1, k]) => `<path d="M${x0} ${y0}q${(x1 - x0) / 2} ${k ? -8 : 8} ${x1 - x0} ${y1 - y0}" fill="none" stroke="#1d2410" stroke-width="5" stroke-linecap="round"/><path d="M${x0} ${y0}q${(x1 - x0) / 2} ${k ? -8 : 8} ${x1 - x0} ${y1 - y0}" fill="none" stroke="${GRON}" stroke-width="3.4" stroke-linecap="round"/><circle cx="${x1}" cy="${y1}" r="2.6" fill="${GRON}" stroke="#1d2410" stroke-width="0.8"/>`).join("")}
${golv(88)}`;

  // Ormen drömmer: ett halvslutet öga i mörkret, med ringar runt som i en
  // dröm.
  BILDER.drom = () => `<rect x="4" y="4" width="92" height="92" rx="6" fill="#2a2018" opacity="0.5"/>
${[38, 30, 22].map((r, i) => `<ellipse cx="50" cy="50" rx="${r + 6}" ry="${r * 0.62}" fill="none" stroke="#c9a24f" stroke-width="1.2" opacity="${0.25 + i * 0.15}" stroke-dasharray="${4 + i * 2} 4"/>`).join("")}
<ellipse cx="50" cy="50" rx="16" ry="9" fill="#e8c040" stroke="#1d2410" stroke-width="1.4"/>
<ellipse cx="50" cy="50" rx="2.2" ry="7.5" fill="#1d2410"/>
<path d="M33 50q17 -16 34 0q-17 -4 -34 0z" fill="#4f5e2f" stroke="#1d2410" stroke-width="1.2"/>
<text x="76" y="26" font-size="9" fill="#c9a24f" font-family="serif">z</text><text x="83" y="18" font-size="7" fill="#c9a24f" font-family="serif">z</text>`;

  // En liten vandrare i silhuett, med fötterna i (x, y) och höjden h, för
  // händelserna mellan vandrarna.
  const figur = (x, y, h, fill = BLAECK) =>
    `<circle cx="${f(x)}" cy="${f(y - h * 0.86)}" r="${f(h * 0.13)}" fill="${fill}"/>` +
    `<path d="M${f(x - h * 0.2)} ${f(y)}l${f(h * 0.06)} ${f(-h * 0.5)}q${f(h * 0.14)} ${f(-h * 0.24)} ${f(h * 0.28)} 0l${f(h * 0.06)} ${f(h * 0.5)}z" fill="${fill}"/>`;

  // Tornet drar tillbaka: en öppen port i muren, en vandrare i öppningen
  // och pilar som drar in mot mörkret, med mynt kvar utanför.
  BILDER.tillbaka = () => `${vagg()}
<path d="M30 90V44q20 -26 40 0v46z" fill="#1e1610" stroke="${BLAECK}" stroke-width="1.6"/>
<path d="M26 90V42q24 -32 48 0v48" fill="none" stroke="${MORK_STEN}" stroke-width="4"/>
${figur(50, 84, 30, "#6b5a44")}
<path d="M14 60h12M86 60h-12" stroke="${BRUN}" stroke-width="2" stroke-linecap="round"/>
<path d="M26 60l-5 -3.5v7zM74 60l5 -3.5v7z" fill="${BRUN}"/>
${[[14, 88], [20, 92], [84, 90]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3.6" ry="1.8" fill="${GULD}" stroke="${BRUN}" stroke-width="0.6"/>`).join("")}`;

  // Ormens blick: ett öppet ormöga i mörkret, och en svag stråle mot en
  // liten vandrare.
  BILDER.blick = () => `<rect x="4" y="4" width="92" height="92" rx="6" fill="#2a2018" opacity="0.55"/>
<path d="M50 40L24 88H40z" fill="#e8c040" opacity="0.16"/>
<ellipse cx="50" cy="32" rx="24" ry="13" fill="#e8c040" stroke="#1d2410" stroke-width="1.6"/>
<ellipse cx="50" cy="32" rx="3" ry="11" fill="#1d2410"/>
<path d="M24 32q26 -26 52 0" fill="none" stroke="#4f5e2f" stroke-width="3"/>
<path d="M24 32q26 22 52 0" fill="none" stroke="#4f5e2f" stroke-width="2"/>
${figur(32, 88, 20, "#6b5a44")}`;

  // Det klingande guldet (skottpeng): en väska full av guld som klingar,
  // med klangen som ringar ut åt båda håll och mynt som studsar upp.
  BILDER.skottpeng = () => `${vagg()}
${golv(82)}
<path d="M30 50q-4 30 6 36h28q10 -6 6 -36z" fill="${BRUN}" stroke="${BLAECK}" stroke-width="1.4"/>
<path d="M30 50q20 -8 40 0" fill="none" stroke="${BLAECK}" stroke-width="1.4"/>
<path d="M34 48q16 -12 32 0" fill="${GULD}" stroke="#a87a22" stroke-width="1"/>
<path d="M40 46l4 -3M50 44l2 -3M58 46l3 -3" stroke="#fff0b0" stroke-width="1.2" stroke-linecap="round"/>
<path d="M38 58q12 4 24 0" fill="none" stroke="${BLAECK}" stroke-width="1.6"/>
${[[46, 30, 0], [56, 24, 1], [40, 20, 1]].map(([x, y, k]) => `<ellipse cx="${x}" cy="${y}" rx="${k ? 3.4 : 4}" ry="${k ? 3.4 : 2}" fill="${GULD}" stroke="${BRUN}" stroke-width="0.8"/>`).join("")}
${[10, 17, 24].map((r, i) => `<path d="M${24 - i * 3} ${60 - r}q-${r * 0.6} ${r} 0 ${r * 2}" fill="none" stroke="${GULD}" stroke-width="2" opacity="${(0.9 - i * 0.25).toFixed(2)}"/>`).join("")}
${[10, 17, 24].map((r, i) => `<path d="M${76 + i * 3} ${60 - r}q${r * 0.6} ${r} 0 ${r * 2}" fill="none" stroke="${GULD}" stroke-width="2" opacity="${(0.9 - i * 0.25).toFixed(2)}"/>`).join("")}`;

  // Skatan: en svart fågel med utbredda vingar som bär något som glimmar.
  BILDER.skata = () => `<rect x="4" y="4" width="92" height="92" rx="6" fill="#2a2018" opacity="0.3"/>
<path d="M50 46q-14 -22 -40 -20q16 8 22 22q-14 -2 -22 6q22 0 32 4z" fill="${BLAECK}"/>
<path d="M50 46q14 -22 40 -20q-16 8 -22 22q14 -2 22 6q-22 0 -32 4z" fill="${BLAECK}"/>
<path d="M50 44q8 2 8 10t-8 14q-8 -4 -8 -14t8 -10z" fill="${BLAECK}"/>
<path d="M50 52q4 2 4 8" fill="none" stroke="#e6d8b8" stroke-width="2" opacity="0.8"/>
<path d="M50 68l-4 14h8z" fill="${BLAECK}"/>
<circle cx="50" cy="42" r="4.4" fill="${BLAECK}"/><circle cx="51.6" cy="41" r="1" fill="#e6d8b8"/>
<path d="M54 42l6 1.6 -6 1.4z" fill="${JARN}"/>
<circle cx="61" cy="45" r="2.6" fill="${GULD}"/><path d="M61 39v2M66 45h-2M58 41l1.4 1.4" stroke="${GULD}" stroke-width="1" stroke-linecap="round"/>`;

  // Kistan med två lås: en tung kista med två hänglås.
  BILDER.kista = () => `${golv(82)}
<path d="M20 50h60v30H20z" fill="${BRUN}" stroke="${BLAECK}" stroke-width="1.6"/>
<path d="M20 50q0 -18 30 -18t30 18z" fill="#8a6234" stroke="${BLAECK}" stroke-width="1.6"/>
<path d="M20 50h60M28 34v46M72 34v46" stroke="${JARN}" stroke-width="2.4"/>
${[38, 62].map((x) => `<path d="M${x - 4} 56q0 -6 4 -6t4 6" fill="none" stroke="${JARN}" stroke-width="1.8"/><rect x="${x - 5.5}" y="56" width="11" height="9" rx="1.6" fill="${JARN}" stroke="${BLAECK}" stroke-width="0.8"/><circle cx="${x}" cy="60" r="1.2" fill="${BLAECK}"/>`).join("")}
<path d="M44 44l4 -6M56 44l-4 -6" stroke="${GULD}" stroke-width="1.2" opacity="0.8"/>`;

  // Kartbiten: en sliten bit pergament med rum ritade i kol.
  BILDER.kartbit = () => `${golv(84)}
<path d="M18 24l30 -6 34 8 -4 28 4 26 -34 -4 -28 6 4 -30z" fill="#e8dcbc" stroke="${BRUN}" stroke-width="1.4"/>
${[[30, 32], [48, 32], [66, 34], [30, 50], [48, 50], [66, 52], [30, 66], [48, 66]].map(([x, y]) => `<rect x="${x - 6}" y="${y - 6}" width="12" height="12" fill="none" stroke="${BLAECK}" stroke-width="1.3" opacity="0.8"/>`).join("")}
${[[36, 32], [48, 38], [54, 50], [36, 66], [30, 56]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#e8dcbc"/>`).join("")}
<circle cx="48" cy="50" r="2.4" fill="${ROD}"/>`;

  // Den torra nischen: ett välvt hål i muren, lagom stort att sitta i.
  BILDER.nisch = () => `${vagg()}
<path d="M30 80V44a20 20 0 0 1 40 0V80z" fill="#1e1610" opacity="0.85"/>
<path d="M30 80V44a20 20 0 0 1 40 0V80" fill="none" stroke="${STEN}" stroke-width="3"/>
<path d="M26 80h48" stroke="${MORK_STEN}" stroke-width="4"/>
<path d="M40 76q10 -4 20 0" fill="none" stroke="${STEN}" stroke-width="1.2" opacity="0.6"/>`;

  // Brynstenen: en avlång sten och en klinga som dras mot den.
  BILDER.bryne = () => `${golv(80)}
<path d="M20 70q0 -8 8 -8h44q8 0 8 8t-8 8H28q-8 0 -8 -8z" fill="${MORK_STEN}" stroke="${BLAECK}" stroke-width="1.4"/>
<path d="M28 66h40" stroke="${STEN}" stroke-width="1.4" opacity="0.7"/>
<path d="M30 52L76 22l4 4 -42 34z" fill="#c9c4b8" stroke="${JARN}" stroke-width="1.4"/>
<path d="M30 52l-8 6 4 4 8 -6" fill="${BRUN}" stroke="${BLAECK}" stroke-width="1.2"/>
${[[58, 40], [64, 34], [52, 46]].map(([x, y]) => `<path d="M${x} ${y}l4 -7" stroke="#fff6dc" stroke-width="1.2" stroke-linecap="round"/>`).join("")}`;

  // Offerskålen: en grund skål på en låg sten, full av mynt.
  BILDER.skal = () => `${ljus}${golv(84)}
<path d="M30 82l4 -16h32l4 16z" fill="${MORK_STEN}" stroke="${BLAECK}" stroke-width="1.4"/>
<path d="M18 58q32 24 64 0z" fill="${STEN}" stroke="${BLAECK}" stroke-width="1.6"/>
${[[34, 56], [44, 54], [54, 54], [64, 56], [40, 51], [50, 50], [60, 51]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="2.8" fill="${GULD}" stroke="#7a5a1a" stroke-width="0.8"/>`).join("")}
<path d="M18 58h64" stroke="${BLAECK}" stroke-width="1.6"/>`;

  // Gömstället: en lös sten som lyfts, och en börs i hålrummet under.
  BILDER.gomstalle = () => `<rect x="4" y="4" width="92" height="92" rx="6" fill="${STEN}" opacity="0.3"/>
${[[8, 60, 26], [36, 64, 24], [62, 60, 30], [10, 80, 30], [42, 84, 26], [70, 82, 22]].map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="14" rx="2" fill="${STEN}" stroke="${MORK_STEN}" stroke-width="1"/>`).join("")}
<path d="M30 64h40l-4 16H34z" fill="#1e1610"/>
<path d="M40 76q-2 -10 10 -10t10 10z" fill="${BRUN}" stroke="${BLAECK}" stroke-width="1.2"/>
<path d="M46 66l4 -4 4 4" fill="none" stroke="${BLAECK}" stroke-width="1.2"/>
<circle cx="50" cy="72" r="2" fill="${GULD}"/>
<path d="M28 56l40 -14 4 10 -40 14z" fill="${STEN}" stroke="${BLAECK}" stroke-width="1.4"/>`;

  // Handen i väggen: en grå hand ur en springa i muren, som griper efter mynt.
  BILDER.hand = () => `${vagg()}
<path d="M14 40q6 -4 10 0t8 0" fill="none" stroke="#1e1610" stroke-width="6" stroke-linecap="round"/>
<path d="M18 40q16 4 30 2l8 -10q4 -4 6 0l-4 10 14 -8q4 -2 4 2l-14 10 16 -2q4 0 2 4l-16 6 12 2q2 4 -2 4l-20 0q-16 2 -36 -6z" fill="#a8a090" stroke="${BLAECK}" stroke-width="1.4" stroke-linejoin="round"/>
${[[60, 78], [70, 82], [54, 86]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="2.6" fill="${GULD}" stroke="#7a5a1a" stroke-width="0.8"/>`).join("")}`;

  // Golvet vrider sig: en rund golvsten med två pilar som vrider sig runt
  // varandra, och en vandrare på var sida.
  BILDER.vrider = () => `${vagg()}
<ellipse cx="50" cy="58" rx="38" ry="20" fill="${STEN}" opacity="0.45" stroke="${BLAECK}" stroke-width="1"/>
<path d="M22 54q10 -18 40 -16" fill="none" stroke="${BRUN}" stroke-width="2.6" stroke-linecap="round"/>
<path d="M62 38l-6 -4 1 8z" fill="${BRUN}"/>
<path d="M78 62q-10 18 -40 16" fill="none" stroke="${BRUN}" stroke-width="2.6" stroke-linecap="round"/>
<path d="M38 78l6 4 -1 -8z" fill="${BRUN}"/>
${figur(34, 66, 20)}${figur(66, 62, 20, "#6b5a44")}`;

  // Källan: kallt vatten som porlar ur en spricka i muren ner i en
  // grund skål i golvet, med droppar och ringar på ytan.
  BILDER.kalla = () => `${vagg(6, 70)}
<path d="M48 10l-3 12 5 8 -4 12 3 10" fill="none" stroke="${BLAECK}" stroke-width="4" opacity="0.6" stroke-linejoin="round"/>
<path d="M49 52q-2 10 0 22" fill="none" stroke="#9cc8d8" stroke-width="5" stroke-linecap="round"/>
<path d="M49 52q-2 10 0 22" fill="none" stroke="#e4f2f6" stroke-width="1.6" stroke-linecap="round"/>
<ellipse cx="50" cy="80" rx="30" ry="9" fill="${MORK_STEN}" stroke="${BLAECK}" stroke-width="1.4"/>
<ellipse cx="50" cy="79" rx="25" ry="6.5" fill="#5e94a8"/>
${[8, 14, 20].map((r, i) => `<ellipse cx="50" cy="79" rx="${r}" ry="${f(r * 0.28)}" fill="none" stroke="#e4f2f6" stroke-width="0.8" opacity="${0.8 - i * 0.2}"/>`).join("")}
${[[40, 62], [58, 66], [44, 70]].map(([x, y]) => `<path d="M${x} ${y - 3}q2 3 0 5q-2 -2 0 -5z" fill="#9cc8d8"/>`).join("")}`;

  // Fällorna somnar: ett fallgaller i en dörröppning, hopsjunket och
  // stilla, och ett lugnt z som stiger.
  BILDER.fallor_somnar = () => `${vagg()}
<path d="M28 20h44v66H28z" fill="#1e1610" opacity="0.85"/>
${[34, 42, 50, 58, 66].map((x) => `<path d="M${x} 60v26" stroke="${JARN}" stroke-width="3"/><path d="M${x - 2} 86l2 4 2 -4z" fill="${JARN}"/>`).join("")}
<path d="M30 60h40M30 72h40" stroke="${JARN}" stroke-width="2.4"/>
<path d="M28 20h44" stroke="${BLAECK}" stroke-width="2"/>
<text x="66" y="44" font-size="12" fill="#c9a24f" font-family="serif">z</text><text x="74" y="32" font-size="9" fill="#c9a24f" font-family="serif" opacity="0.8">z</text><text x="80" y="22" font-size="7" fill="#c9a24f" font-family="serif" opacity="0.6">z</text>`;

  // Fällorna visar sig: ett golv i mörker med ett glödande tecken mitt i,
  // och ett svagt sken runt det.
  BILDER.fallor_visar = () => `<rect x="4" y="4" width="92" height="92" rx="6" fill="#1a130c" opacity="0.6"/>
<ellipse cx="50" cy="62" rx="40" ry="16" fill="${STEN}" opacity="0.3"/>
<ellipse cx="50" cy="62" rx="22" ry="9" fill="#f0c860" opacity="0.18"/>
<path d="M36 62l14 -7 14 7 -14 7z" fill="none" stroke="#f0c860" stroke-width="2.2" stroke-linejoin="round"/>
<path d="M44 62h12M50 58v8" stroke="#f0c860" stroke-width="1.6" stroke-linecap="round"/>
${[[22, 30], [50, 22], [78, 30]].map(([x, y]) => `<path d="M${x} ${y}l${f((50 - x) * 0.3)} ${f((56 - y) * 0.4)}" stroke="#f0c860" stroke-width="1" opacity="0.45" stroke-linecap="round"/>`).join("")}`;

  // Den varma vägen: ett golv av stenplattor där värmen darrar uppåt åt
  // ett håll, med en glöd i fjärran.
  BILDER.varm_vag = () => `<rect x="4" y="4" width="92" height="92" rx="6" fill="#2a1a10" opacity="0.5"/>
<circle cx="78" cy="26" r="16" fill="#e8822a" opacity="0.25"/><circle cx="78" cy="26" r="7" fill="#f0a040" opacity="0.55"/>
<path d="M8 88l30 -40h24l30 40z" fill="${STEN}" opacity="0.35" stroke="${BLAECK}" stroke-width="1"/>
<path d="M20 72h60M28 60h44M42 48l-8 40M58 48l8 40" stroke="${BLAECK}" stroke-width="0.8" opacity="0.6"/>
${[[30, 70], [46, 58], [62, 64], [54, 78]].map(([x, y]) => `<path d="M${x} ${y}q4 -6 0 -12t0 -12" fill="none" stroke="#f0a040" stroke-width="1.6" stroke-linecap="round" opacity="0.6"/>`).join("")}
<path d="M50 44l16 -10" stroke="#f0a040" stroke-width="1.4" stroke-dasharray="2 3" opacity="0.7"/>`;

  // Gången mot kammaren: en mur där stenblocken har glidit åt sidan och
  // lämnat en öppning, med varmt sken inifrån.
  BILDER.gang = () => `${vagg()}
<path d="M36 24h28v62H36z" fill="#1e1610"/>
<path d="M40 30h20v56H40z" fill="#e8822a" opacity="0.22"/>
<path d="M14 24h22v62H14z" fill="${MORK_STEN}" stroke="${BLAECK}" stroke-width="1.2"/>
<path d="M64 24h22v62H64z" fill="${MORK_STEN}" stroke="${BLAECK}" stroke-width="1.2"/>
<path d="M14 44h22M14 64h22M64 44h22M64 64h22M25 24v20M75 44v20M25 64v22" stroke="${BLAECK}" stroke-width="0.8" opacity="0.6"/>
<path d="M10 55h-4M90 55h4" stroke="${BRUN}" stroke-width="2" stroke-linecap="round"/>
<path d="M6 55l4 -3v6zM94 55l-4 -3v6z" fill="${BRUN}"/>`;

  // Varelsen drar sig undan: en spricka i muren och en skugga med många
  // ben som försvinner in i den, och stoft efter.
  BILDER.undan = () => `${vagg()}
<path d="M54 10l-6 16 8 12 -10 18 6 14 -4 16" fill="none" stroke="${BLAECK}" stroke-width="9" opacity="0.75" stroke-linejoin="round"/>
<ellipse cx="44" cy="54" rx="12" ry="8" fill="${BLAECK}" opacity="0.85"/>
${[-1, 1].map((k) => [44, 50, 56].map((y) => `<path d="M38 ${y}q-8 ${k * 4} -14 ${k * 10}" fill="none" stroke="${BLAECK}" stroke-width="1.6" opacity="0.8"/>`).join("")).join("")}
${[[22, 76], [30, 82], [18, 64], [26, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="${STEN}"/>`).join("")}
${golv(88)}`;

  // Ett rostigt svärd, snett över kortet.
  BILDER.svard = () => `${ljus}
<path d="M30 76l42 -50 6 -6 -2 8 -42 50z" fill="#9a8a7a" stroke="${BLAECK}" stroke-width="1.2"/>
<path d="M36 70l38 -44" stroke="#c8c0b4" stroke-width="1" opacity="0.8"/>
<circle cx="48" cy="56" r="2.4" fill="#8a4a24" opacity="0.8"/><circle cx="60" cy="42" r="1.8" fill="#8a4a24" opacity="0.7"/>
<path d="M22 66l18 16" stroke="${JARN}" stroke-width="4" stroke-linecap="round"/>
<path d="M30 76l-10 10" stroke="${BRUN}" stroke-width="5" stroke-linecap="round"/>
<circle cx="18" cy="88" r="3.4" fill="${JARN}"/>`;

  // En brynja av fjäll.
  BILDER.brynja = () => `${ljus}
<path d="M28 24l14 -6h16l14 6 6 22 -8 4v38H30V50l-8 -4z" fill="#5a6a54" stroke="${BLAECK}" stroke-width="1.4"/>
${[30, 40, 50, 60, 70, 80].map((y) => [36, 44, 52, 60, 68].filter((x) => y > 44 || (x > 40 && x < 64)).map((x) => `<path d="M${x - 4} ${y}q4 6 8 0" fill="none" stroke="#8a9a80" stroke-width="1.2"/>`).join("")).join("")}
<path d="M42 18q8 8 16 0" fill="none" stroke="${BLAECK}" stroke-width="1.4"/>`;

  // Svärdet med rött fäste: tunt och blankt, med en droppe vid spetsen.
  BILDER.tarst_svard = () => `${ljus}
<path d="M30 76l44 -52 4 -4 -1 6 -44 52z" fill="#d8d4cc" stroke="${BLAECK}" stroke-width="1.1"/>
<path d="M34 72l40 -46" stroke="#fff" stroke-width="0.8" opacity="0.8"/>
<path d="M22 66l18 16" stroke="${GULD}" stroke-width="3.6" stroke-linecap="round"/>
<path d="M30 76l-10 10" stroke="${ROD}" stroke-width="5" stroke-linecap="round"/>
<circle cx="18" cy="88" r="3.4" fill="${ROD}"/>
<path d="M80 26q-2 6 0 8q2 -2 0 -8z" fill="${ROD}"/>`;

  // En sövande flöjt av ben.
  BILDER.flojt = () => `${ljus}
<path d="M18 74l60 -40" stroke="${BRUN}" stroke-width="10" stroke-linecap="round"/>
<path d="M18 74l60 -40" stroke="#e6d8b8" stroke-width="7" stroke-linecap="round"/>
${[0, 1, 2, 3].map((i) => `<circle cx="${32 + i * 10}" cy="${f(65 - i * 6.7)}" r="1.8" fill="${BLAECK}"/>`).join("")}
<text x="64" y="70" font-size="12" fill="${BRUN}" font-family="serif">z</text><text x="74" y="62" font-size="9" fill="${BRUN}" font-family="serif">z</text>`;

  // Ett timglas av ben.
  BILDER.timglas = () => `${ljus}
<path d="M32 18h36M32 86h36" stroke="#efe6d0" stroke-width="5" stroke-linecap="round"/>
<path d="M34 20v4M66 20v4M34 84v-4M66 84v-4" stroke="#efe6d0" stroke-width="3"/>
<path d="M38 22q0 20 12 30q-12 10 -12 30h24q0 -20 -12 -30q12 -10 12 -30z" fill="#e6eef0" opacity="0.6" stroke="${STEN}" stroke-width="1.2"/>
<path d="M42 30q8 10 16 0z" fill="#c9a24f"/><path d="M40 82q10 -12 20 0z" fill="#c9a24f"/>
<path d="M50 52v24" stroke="#c9a24f" stroke-width="1"/>`;

  // Den svarta pärlan i ett skal.
  BILDER.svart_parla = () => `${ljus}
<path d="M18 66q32 22 64 0q-32 -6 -64 0z" fill="#d8cfc0" stroke="${BLAECK}" stroke-width="1.2"/>
<path d="M22 64q28 -40 56 0" fill="#e6ddcc" stroke="${BLAECK}" stroke-width="1.2"/>
${[0, 1, 2, 3, 4].map((i) => `<path d="M50 30L${26 + i * 12} 64" stroke="${STEN}" stroke-width="0.8"/>`).join("")}
<circle cx="50" cy="62" r="10" fill="#1a1820"/><circle cx="46" cy="58" r="3" fill="#6a6a7a" opacity="0.8"/>`;

  // Myntet med hål.
  BILDER.mynt_hal = () => `${ljus}
<circle cx="50" cy="52" r="26" fill="${GULD}" stroke="#7a5a1a" stroke-width="1.6"/>
<circle cx="50" cy="52" r="20" fill="none" stroke="#7a5a1a" stroke-width="1" stroke-dasharray="2 2"/>
<circle cx="50" cy="52" r="7" fill="#efe6d0" stroke="#7a5a1a" stroke-width="1.4"/>
<path d="M50 26q-4 -12 4 -16" fill="none" stroke="${BRUN}" stroke-width="1.4"/>`;

  // Kronan av rost.
  BILDER.rostkrona = () => `${ljus}
<path d="M22 72V36l14 16 14 -22 14 22 14 -16v36z" fill="#8a4a24" stroke="${BLAECK}" stroke-width="1.4"/>
<rect x="22" y="70" width="56" height="10" fill="#7a3a1a" stroke="${BLAECK}" stroke-width="1.4"/>
${[[30, 62], [46, 48], [62, 58], [70, 44], [38, 76]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#b8642a" opacity="0.8"/>`).join("")}
${[36, 50, 64].map((x) => `<circle cx="${x}" cy="75" r="2.6" fill="#5a2a5a"/>`).join("")}`;

  // ---- Föremål som har fogats ihop (docs/kombinationer.md) ----

  // Pendeln: myntet med hål i ett rep, som svänger snett.
  BILDER.pendel = () => `${ljus}
<path d="M50 10v4" stroke="${JARN}" stroke-width="3" stroke-linecap="round"/>
<path d="M50 14q4 22 14 40" fill="none" stroke="#a8823a" stroke-width="3"/>
<path d="M50 14q-4 22 -16 38" fill="none" stroke="#a8823a" stroke-width="1.4" stroke-dasharray="2 3" opacity="0.5"/>
<circle cx="66" cy="64" r="14" fill="${GULD}" stroke="#7a5a1a" stroke-width="1.4"/>
<circle cx="66" cy="64" r="4.5" fill="#efe6d0" stroke="#7a5a1a" stroke-width="1.2"/>
<path d="M30 84q20 -10 46 -2" fill="none" stroke="${BRUN}" stroke-width="1.2" stroke-dasharray="3 3"/>`;

  // Ljusspegeln: skärvan bakom lågan, och ljuset som kastas tillbaka.
  BILDER.ljusspegel = () => `${ljus}
${[[-1, 0], [-0.7, -0.7], [-0.7, 0.7]].map(([x, y]) => `<path d="M46 50l${f(x * 32)} ${f(y * 32)}" stroke="#f6d878" stroke-width="2.4" stroke-linecap="round" opacity="0.7"/>`).join("")}
<path d="M56 82l6 -54 20 12 -6 40z" fill="#c8d0d4" stroke="${BLAECK}" stroke-width="1.4"/>
<path d="M62 74l4 -36 12 8" fill="none" stroke="#fff" stroke-width="1.8" opacity="0.7"/>
<path d="M46 64v-6" stroke="${BLAECK}" stroke-width="2"/>
${laga(46, 56, 16)}`;

  // Fjällmanteln: skinnet som en mantel, fäst med amuletten.
  BILDER.fjallmantel = () => `${ljus}
<path d="M30 22q20 -8 40 0l12 62q-32 10 -64 0z" fill="#e8dcc0" stroke="${BRUN}" stroke-width="1.4"/>
${[0, 1, 2, 3, 4].map((r) => [0, 1, 2, 3].map((c) => `<path d="M${28 + c * 12 + (r % 2) * 6} ${36 + r * 10}q5 6 10 0" fill="none" stroke="${STEN}" stroke-width="1" opacity="0.7"/>`).join("")).join("")}
<ellipse cx="50" cy="24" rx="7" ry="8" fill="${GRON}" stroke="${BLAECK}" stroke-width="1.2"/>
<circle cx="50" cy="24" r="2.4" fill="none" stroke="${GULD}" stroke-width="1.2"/>`;

  // Kronan med pärlan: rostkronan med den svarta pärlan mitt fram.
  BILDER.krona_parla = () => `${ljus}
<path d="M22 72V36l14 16 14 -22 14 22 14 -16v36z" fill="#8a4a24" stroke="${BLAECK}" stroke-width="1.4"/>
<rect x="22" y="70" width="56" height="10" fill="#7a3a1a" stroke="${BLAECK}" stroke-width="1.4"/>
${[[30, 62], [62, 58], [70, 44]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#b8642a" opacity="0.8"/>`).join("")}
<circle cx="50" cy="56" r="9" fill="${GULD}" stroke="#7a5a1a" stroke-width="1"/>
<circle cx="50" cy="56" r="7" fill="#1a1820"/><circle cx="47" cy="53" r="2.2" fill="#6a6a7a" opacity="0.8"/>
${[36, 64].map((x) => `<circle cx="${x}" cy="75" r="2.6" fill="#5a2a5a"/>`).join("")}`;

  // ---- Föremål med två sidor (docs/tva-sidor.md) ----

  // Ormens öga: en grön sten med en smal pupill.
  BILDER.ormens_oga = () => `${ljus}
<ellipse cx="50" cy="54" rx="26" ry="20" fill="#3f6a34" stroke="${BLAECK}" stroke-width="1.6"/>
<ellipse cx="50" cy="54" rx="20" ry="14" fill="#7ea24a"/>
<path d="M50 42q5 12 0 24q-5 -12 0 -24z" fill="${BLAECK}"/>
<ellipse cx="42" cy="48" rx="4" ry="2.4" fill="#e8f0c8" opacity="0.7"/>`;

  // Ägget: varmt, med ett skal som fjäll och en spricka.
  BILDER.agg = () => `${golv(80)}
<path d="M50 18q22 0 24 36q2 30 -24 30q-26 0 -24 -30q2 -36 24 -36z" fill="#e8dcc0" stroke="${BRUN}" stroke-width="1.4"/>
${[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => `<path d="M${36 + c * 9 + (r % 2) * 4} ${38 + r * 10}q4 5 9 0" fill="none" stroke="${STEN}" stroke-width="1" opacity="0.6"/>`).join("")).join("")}
<path d="M44 26l4 6 -3 5 5 4" fill="none" stroke="${BLAECK}" stroke-width="1.2"/>
${[0, 1].map((i) => `<path d="M${30 + i * 36} 20q-3 -6 0 -10" fill="none" stroke="#e8a83a" stroke-width="1.4" opacity="0.6"/>`).join("")}`;

  // Kniven som minns: en svart kniv med skåror i skaftet.
  BILDER.kniv_minns = () => `${ljus}
<path d="M30 74l40 -46 8 -8 -4 12 -40 46z" fill="#3a3632" stroke="${BLAECK}" stroke-width="1.2"/>
<path d="M34 70l38 -44" stroke="#8a847a" stroke-width="0.8" opacity="0.8"/>
<path d="M24 68l14 14" stroke="${JARN}" stroke-width="3" stroke-linecap="round"/>
<path d="M30 76l-12 12" stroke="${BRUN}" stroke-width="7" stroke-linecap="round"/>
${[0, 1, 2].map((i) => `<path d="M${f(25 - i * 3.4)} ${f(77 + i * 3.4)}l4 4" stroke="${i ? "#c8b490" : ROD}" stroke-width="1.4"/>`).join("")}`;

  // Glödmasken i en burk med lock.
  BILDER.glodmask = () => `<rect x="4" y="4" width="92" height="92" rx="6" fill="#2a2018" opacity="0.45"/>
<circle cx="50" cy="56" r="30" fill="#d8f0a0" opacity="0.25"/>
<path d="M32 30h36v52q0 6 -6 6h-24q-6 0 -6 -6z" fill="#c8d8d0" opacity="0.35" stroke="${STEN}" stroke-width="1.4"/>
<rect x="30" y="24" width="40" height="8" rx="2" fill="${BRUN}"/>
<path d="M40 74q4 -12 10 -8t10 -10q4 -6 -2 -10" fill="none" stroke="#e8ffa0" stroke-width="6" stroke-linecap="round"/>
<path d="M40 74q4 -12 10 -8t10 -10q4 -6 -2 -10" fill="none" stroke="#fffde0" stroke-width="2.4" stroke-linecap="round"/>`;

  // En liten flaska med en röd dryck.
  BILDER.dryck = () => `${ljus}
<path d="M44 16h12v6h-12z" fill="#8a6a40"/>
<path d="M46 22h8v14q16 8 16 26a20 20 0 0 1 -40 0q0 -18 16 -26z" fill="#e6eef0" opacity="0.7" stroke="${BLAECK}" stroke-width="1.4"/>
<path d="M32 62a18 18 0 0 0 36 0q-18 -6 -36 0z" fill="#b8282a"/>
<path d="M38 52q2 -8 8 -10" fill="none" stroke="#fff" stroke-width="2" opacity="0.7"/>`;

  // Några mynt.
  BILDER.guld = () => `${ljus}
${[[30, 72], [44, 76], [58, 74], [72, 72], [38, 66], [52, 68], [66, 66], [46, 60], [58, 60], [52, 54]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="4" fill="${GULD}" stroke="#7a5a1a" stroke-width="1"/>`).join("")}
<path d="M64 36l3 -6 3 6 -3 6z" fill="#fff0b0"/>`;

  // Ett förbannat föremål: mörkt, med sprickor.
  const FORBANNAD = `<rect x="4" y="4" width="92" height="92" rx="6" fill="#4a0a06" opacity="0.35"/>
<path d="M12 20l14 10 -4 12 12 8M88 80l-12 -8 4 -14 -10 -6M70 12l-6 12 8 6" fill="none" stroke="#2a0604" stroke-width="1.4" opacity="0.8"/>`;

  // ---- Källarvalven och avslöjandet ----

  // Valv som går in i mörkret under tornet.
  BILDER.kallare = () => `<rect x="4" y="4" width="92" height="92" rx="6" fill="#1e1610" opacity="0.8"/>
${[0, 1, 2, 3].map((i) => { const w = 76 - i * 16, x = 50 - w / 2, y = 18 + i * 9, h = 80 - i * 14; return `<path d="M${x} ${y + h}V${y + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y + h}" fill="none" stroke="${STEN}" stroke-width="${4 - i * 0.8}" opacity="${0.9 - i * 0.2}"/>`; }).join("")}
<path d="M14 94l14 -10h44l14 10" fill="none" stroke="${MORK_STEN}" stroke-width="2"/>`;

  // ---- Tornets stora kort och slutet ----

  // Ute: porten med kvällsljuset utanför och någon som går ut.
  BILDER.ut = () => `${vagg()}
<path d="M24 94V44a26 26 0 0 1 52 0v50z" fill="#f0c070"/>
<circle cx="50" cy="66" r="14" fill="#f8e0a0"/>
<path d="M24 78h52v16H24z" fill="#a8823a" opacity="0.6"/>
<path d="M24 94V44a26 26 0 0 1 52 0v50" fill="none" stroke="${MORK_STEN}" stroke-width="3"/>
<circle cx="50" cy="62" r="4" fill="#2a2018"/><path d="M45 88l2 -20h6l2 20z" fill="#2a2018"/>`;

  // Tornet tar ens steg (ai): en vandrare som en docka i trådar som går
  // upp i mörkret.
  BILDER.ai = () => `<rect x="4" y="4" width="92" height="92" rx="6" fill="#2a2018" opacity="0.25"/>
${golv(88)}
<path d="M20 8q30 10 60 0" fill="none" stroke="${MORK_STEN}" stroke-width="3" stroke-linecap="round"/>
${[[34, 46], [66, 46], [44, 78], [56, 78], [50, 30]].map(([x, y]) => `<path d="M${x} ${y}L${x < 50 ? 30 : x > 50 ? 70 : 50} 10" stroke="#c8bba0" stroke-width="0.9" opacity="0.9"/>`).join("")}
<circle cx="50" cy="34" r="6" fill="${BRUN}" stroke="${BLAECK}" stroke-width="1.2"/>
<path d="M44 42h12l2 22h-16z" fill="${BRUN}" stroke="${BLAECK}" stroke-width="1.2"/>
<path d="M44 44l-10 2M56 44l10 2" stroke="${BLAECK}" stroke-width="3" stroke-linecap="round"/>
<path d="M46 64l-2 14M54 64l2 14" stroke="${BLAECK}" stroke-width="3" stroke-linecap="round"/>`;

  // Döden: en släckt fackla med rök.
  BILDER.dod = () => `<rect x="4" y="4" width="92" height="92" rx="6" fill="#1a130c" opacity="0.85"/>
<path d="M44 40h12l-3 8h-6z" fill="${JARN}"/>
<rect x="47" y="46" width="6" height="40" rx="2" fill="#4a3420"/>
<path d="M44 40q6 -4 12 0" fill="none" stroke="#2a2018" stroke-width="2"/>
<path d="M50 36q-6 -8 0 -14t0 -14" fill="none" stroke="#8a7f6e" stroke-width="1.6" opacity="0.7"/>
<path d="M54 34q4 -6 0 -10" fill="none" stroke="#8a7f6e" stroke-width="1.2" opacity="0.5"/>`;

  // Solen som går ner bakom horisonten.
  BILDER.sol = () => `<rect x="4" y="4" width="92" height="92" rx="6" fill="#e8a868" opacity="0.45"/>
<rect x="4" y="40" width="92" height="22" fill="#d87848" opacity="0.35"/>
<path d="M22 64a28 28 0 0 1 56 0z" fill="#e8783a"/>
${[-60, -30, 0, 30, 60].map((a) => { const r = (a - 90) * Math.PI / 180; return `<path d="M${f(50 + Math.cos(r) * 34)} ${f(64 + Math.sin(r) * 34)}L${f(50 + Math.cos(r) * 42)} ${f(64 + Math.sin(r) * 42)}" stroke="#c85a2a" stroke-width="2.4" stroke-linecap="round"/>`; }).join("")}
<path d="M4 64h92v28a4 4 0 0 1 -4 4H8a4 4 0 0 1 -4 -4z" fill="#3a2a1c"/>
<path d="M66 64V46h4v-4h3v4h3v-4h3v4h4v18z" fill="#2a1e14"/>`;

  // En port som stängs: två dörrar som går igen.
  BILDER.port = () => `${vagg()}
<path d="M24 94V44a26 26 0 0 1 52 0v50z" fill="#140e09"/>
<path d="M24 94V44a26 26 0 0 1 22 -25.7V94z" fill="#6b4a24" stroke="${BLAECK}" stroke-width="1.2"/>
<path d="M76 94V44a26 26 0 0 0 -22 -25.7V94z" fill="#6b4a24" stroke="${BLAECK}" stroke-width="1.2"/>
<path d="M30 40v50M38 30v60M62 30v60M70 40v50" stroke="${BLAECK}" stroke-width="0.8" opacity="0.6"/>
<path d="M26 56h20M54 56h20M26 78h20M54 78h20" stroke="${JARN}" stroke-width="2.4"/>
<path d="M10 66h8l-3 -3M10 66l5 3M90 66h-8l3 -3M90 66l-5 3" fill="none" stroke="${BRUN}" stroke-width="1.6" stroke-linecap="round"/>`;

  // ---- Klasserna ----

  // Legoknekten: en järnhatt över en sköld och ett svärd.
  BILDER.legoknekt = () => `${ljus}
<path d="M28 82l44 -50" stroke="#b8b4ac" stroke-width="4" stroke-linecap="round"/>
<path d="M30 74l10 10" stroke="${BRUN}" stroke-width="4" stroke-linecap="round"/>
<path d="M50 40l22 7q0 26 -22 40q-22 -14 -22 -40z" fill="#8a7a5a" stroke="${BLAECK}" stroke-width="1.4"/>
<path d="M50 46v34M34 56h32" stroke="${BRUN}" stroke-width="2"/>
<path d="M28 30q22 -22 44 0z" fill="${JARN}" stroke="${BLAECK}" stroke-width="1.2"/>
<path d="M20 31h60" stroke="${JARN}" stroke-width="4" stroke-linecap="round"/>`;

  // Tjuven: en hand som sträcker sig efter en pung.
  BILDER.tjuv = () => `${ljus}
<path d="M58 84q-12 0 -12 -14q0 -10 8 -14h12q8 4 8 14q0 14 -16 14z" fill="#7a5a34" stroke="${BLAECK}" stroke-width="1.2"/>
<path d="M54 56q6 -6 12 0" fill="none" stroke="${BRUN}" stroke-width="2.4"/>
<ellipse cx="60" cy="88" rx="5" ry="2" fill="${GULD}"/><ellipse cx="70" cy="86" rx="4" ry="1.8" fill="${GULD}"/>
<path d="M10 30q14 2 24 10l10 8q4 4 0 7q-4 2 -8 -2l-4 -3 6 8q2 5 -3 5l-8 -8q-12 -6 -17 -14z" fill="#4a3a2c" stroke="${BLAECK}" stroke-width="1"/>
<path d="M36 46l8 -2M38 50l7 0" stroke="${BLAECK}" stroke-width="1" opacity="0.6"/>`;

  // Örtkvinnan: en mortel med örter.
  BILDER.ortkvinna = () => `${ljus}
<path d="M28 58h44q-2 22 -22 26q-20 -4 -22 -26z" fill="#9a8a6e" stroke="${BLAECK}" stroke-width="1.4"/>
<path d="M26 58h48" stroke="${BLAECK}" stroke-width="2"/>
<path d="M56 62l18 -34" stroke="#8a7a64" stroke-width="5" stroke-linecap="round"/>
${[[34, 54, -30], [42, 50, -10], [48, 52, 20], [38, 46, -40]].map(([x, y, a]) => `<path d="M${x} ${y}q-2 -14 4 -22" fill="none" stroke="${GRON}" stroke-width="1.6" transform="rotate(${a} ${x} ${y})"/><ellipse cx="${x}" cy="${y - 16}" rx="3" ry="5" fill="#7a9a4a" transform="rotate(${a} ${x} ${y})"/>`).join("")}`;

  // Kartritaren: en karta och en passare.
  BILDER.kartritare = () => `${ljus}
<path d="M16 30l20 -6 22 6 26 -6v52l-26 6 -22 -6 -20 6z" fill="#efe6d0" stroke="${BRUN}" stroke-width="1.2"/>
<path d="M36 24v52M58 30v52" stroke="${STEN}" stroke-width="0.8"/>
<path d="M22 50h10v-12h14v20h14v-10h16" fill="none" stroke="${BRUN}" stroke-width="1.6"/>
<path d="M24 66l8 -4M68 40l6 6M74 40l-6 6" stroke="${ROD}" stroke-width="1.4"/>
<path d="M60 88l10 -30 10 30" fill="none" stroke="${JARN}" stroke-width="2"/><circle cx="70" cy="58" r="2.4" fill="${JARN}"/>`;

  // Ormtjusaren: en orm som reser sig ur en korg vid en flöjt.
  BILDER.ormtjusare = () => `${ljus}
<path d="M26 64h36l-4 24H30z" fill="#a8823a" stroke="${BLAECK}" stroke-width="1.2"/>
<path d="M28 70h32M29 76h30M30 82h28" stroke="${BRUN}" stroke-width="0.9"/>
<path d="M44 64q-8 -12 2 -20t-2 -20" fill="none" stroke="#1d2410" stroke-width="7" stroke-linecap="round"/>
<path d="M44 64q-8 -12 2 -20t-2 -20" fill="none" stroke="${GRON}" stroke-width="5" stroke-linecap="round"/>
<ellipse cx="45" cy="22" rx="6" ry="4" fill="${GRON}" stroke="#1d2410" stroke-width="1"/><circle cx="47" cy="21" r="1.2" fill="#e8c040"/>
<path d="M66 54l18 -22" stroke="${BRUN}" stroke-width="6" stroke-linecap="round"/><path d="M66 54l18 -22" stroke="#e6d8b8" stroke-width="3.6" stroke-linecap="round"/>
<path d="M76 30q4 -4 8 0M80 24q4 -4 8 0" fill="none" stroke="${BRUN}" stroke-width="1.2" stroke-linecap="round"/>`;

  // Pilgrimen: en stav med en mussla och en kalebass.
  BILDER.pilgrim = () => `${ljus}
<path d="M40 92L56 10" stroke="${BRUN}" stroke-width="4" stroke-linecap="round"/>
<path d="M56 10q6 2 4 8" fill="none" stroke="${BRUN}" stroke-width="3" stroke-linecap="round"/>
<path d="M52 32q-6 0 -8 6t8 14q4 -2 6 -8t-6 -12z" fill="#c8a878" stroke="${BLAECK}" stroke-width="1"/>
<circle cx="64" cy="62" r="9" fill="#b8823a" stroke="${BLAECK}" stroke-width="1.2"/><circle cx="64" cy="50" r="5" fill="#b8823a" stroke="${BLAECK}" stroke-width="1.2"/>
<path d="M52 40l-4 6M54 42l-2 7M50 38l-5 4" stroke="${BRUN}" stroke-width="0.9"/>
<path d="M56 46q4 0 6 2" fill="none" stroke="${BRUN}" stroke-width="1.4"/>`;

  const ORM = ["sover", "ror_sig", "vaknar"];

  // ---- Ikonerna bland tecknen (docs/tecknen-som-ikoner.md) ----

  // En ikon är bara motivet, utan pergament och ljus, med grova linjer som
  // går att läsa i 18 punkter. Motiv utan egen ikon ritas som på kortet,
  // utan ljuset bakom.
  const IKONER = {};
  const KANT = `stroke="${BLAECK}" stroke-width="5" stroke-linejoin="round"`;
  // Livet: ett hjärta.
  IKONER.liv = () => `<path d="M50 86C22 66 10 50 12 34C14 18 32 12 42 20C46 23 49 27 50 31C51 27 54 23 58 20C68 12 86 18 88 34C90 50 78 66 50 86Z" fill="#b8282a" ${KANT}/>
<path d="M26 32q3 -9 12 -8" fill="none" stroke="#f0a8a0" stroke-width="5" stroke-linecap="round"/>`;
  // Guldet: tre mynt i en stapel.
  IKONER.guld = () => [74, 58, 42].map((y) => `<path d="M20 ${y - 8}v8a30 11 0 0 0 60 0v-8" fill="#a87a22" ${KANT}/>
<ellipse cx="50" cy="${y - 8}" rx="30" ry="11" fill="${GULD}" ${KANT}/>`).join("") +
    `<path d="M72 18l3 -7 3 7 7 3 -7 3 -3 7 -3 -7 -7 -3z" fill="#fff0b0"/>`;
  // Kraften: ett svärd.
  IKONER.svard = () => `<path d="M32 68L84 16" stroke="${BLAECK}" stroke-width="16" stroke-linecap="round"/>
<path d="M32 68L84 16" stroke="#c8c0b4" stroke-width="8" stroke-linecap="round"/>
<path d="M20 56L44 80" stroke="${BLAECK}" stroke-width="13" stroke-linecap="round"/>
<path d="M20 56L44 80" stroke="#7a7670" stroke-width="6" stroke-linecap="round"/>
<path d="M30 70L16 84" stroke="${BLAECK}" stroke-width="13" stroke-linecap="round"/>
<path d="M30 70L16 84" stroke="#8a5a2a" stroke-width="6" stroke-linecap="round"/>`;
  // Försvaret: en sköld.
  IKONER.skold = () => `<path d="M50 10l36 12q0 46 -36 70q-36 -24 -36 -70z" fill="#a8946a" ${KANT}/>
<path d="M50 18v66M22 40h56" stroke="${BRUN}" stroke-width="6"/>`;
  // Drycken: en flaska med röd dryck.
  IKONER.dryck = () => `<path d="M41 8h18v12h-18z" fill="#8a6a40" ${KANT}/>
<path d="M44 20h12v14q22 8 22 30a28 28 0 0 1 -56 0q0 -22 22 -30z" fill="#e6eef0" ${KANT}/>
<path d="M27 64a23 23 0 0 0 46 0q-23 -8 -46 0z" fill="#b8282a"/>`;
  // Döden: en dödskalle.
  IKONER.dod = () => `<path d="M50 12c-22 0-36 15-36 34 0 13 6 21 14 26v14h44v-14c8-5 14-13 14-26 0-19-14-34-36-34z" fill="#e6dcc4" ${KANT}/>
<circle cx="37" cy="48" r="9" fill="${BLAECK}"/><circle cx="63" cy="48" r="9" fill="${BLAECK}"/>
<path d="M50 60l-5 8h10z" fill="${BLAECK}"/>
<path d="M42 86v-10M50 86v-10M58 86v-10" stroke="${BLAECK}" stroke-width="4"/>`;

  return {
    // ikon ger SVG-texten för ett motiv som ikon bland tecknen.
    ikon(motiv) {
      const egen = IKONER[motiv];
      const inner = egen ? egen() : (BILDER[motiv] || BILDER.fackla)().replace(ljus, "");
      return `<svg viewBox="4 4 92 92" aria-hidden="true">${inner}</svg>`;
    },
    bild(motiv, opt = {}) {
      const rita = BILDER[motiv] || BILDER.fackla;
      let inner = rita();
      if (opt.svag) inner = `<g opacity="0.45" style="filter: grayscale(1)">${inner}</g>`;
      if (opt.fallen) inner = `<g opacity="0.6">${inner}</g>${KRYSS}`;
      if (opt.forbannad) inner = `${inner}${FORBANNAD}`;
      return svg(inner);
    },
    // mini ger ett litet kort. Ormkorten har egna små bilder i CSS:en;
    // de andra får sin bild i liten skala.
    // Med en rubrik går kortet att klicka på för att se det stort (app.js
    // lyssnar efter .minikort[data-kort]).
    mini(motiv, opt = {}) {
      const s = document.createElement("span");
      if (opt.rubrik) {
        s.dataset.kort = JSON.stringify({ bild: motiv, rubrik: opt.rubrik, text: opt.text || "", svag: opt.svag, fallen: opt.fallen, forbannad: opt.forbannad });
        s.setAttribute("role", "button");
        s.setAttribute("aria-label", opt.rubrik);
        s.title = opt.rubrik;
        s.tabIndex = 0;
      } else {
        s.setAttribute("aria-hidden", "true");
      }
      if (ORM.includes(motiv)) {
        s.className = "minikort " + motiv;
        if (opt.rubrik) s.innerHTML = this.bild(motiv); // syns när kortet är stort nog (krönikan)
      } else {
        s.className = "minikort bild";
        s.innerHTML = this.bild(motiv, opt);
      }
      return s;
    },
    // Hjälp åt delarna längre ner i filen.
    _: { f, svg, vagg, golv, laga, BILDER, BLAECK, BRUN, STEN, MORK_STEN, JARN, GULD, GRON, ROD },
  };
})();
