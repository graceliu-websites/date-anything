/* =========================================================
   AVATAR ARTWORK  (simple hand-drawn comic-strip style)
   ghostSVG(avatar) returns the front view for any entry in AVATARS;
   ghostSVG(avatar, "back") returns the see-through back view used in-game.
   Every drawing shares one 100 x 128 canvas so they swap cleanly.

   Style rules (keep these if you add characters):
   - flat colours + one thin, warm-brown ink outline
   - small dot eyes, a single-line smile, a tiny nose line
   - wide, gently squared heads (not perfect circles)
   - arms and legs are simple outlined strokes, chunky shoes
   ========================================================= */

const SKIN = "#ffdcc4";
const INKC = "#4a3833";
const BLUSH = "#f4a3a3";
let _avatarUid = 0;

/* lighten (p > 0) or darken (p < 0) a hex colour */
function shade(hex, p) {
  const n = parseInt(hex.slice(1), 16);
  const t = p < 0 ? 0 : 255, a = Math.abs(p);
  const ch = (v) => Math.round((t - v) * a + v);
  const r = ch(n >> 16), g = ch((n >> 8) & 255), b = ch(n & 255);
  return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

function ghostSVG(av, view = "front") {
  if (view === "back") return backSVG(av);   // in-game silhouette (see bottom of file)
  const kind = av.kind || "ghost";
  const body = kind === "ghost" ? drawGhost(av) : (CHIBI[kind] || CHIBI.girl)(av);
  return `<svg viewBox="0 -6 100 128" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
}

/* ---------- drawing helpers ---------- */
const INK = `stroke="${INKC}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"`;
const F = (d, fill, extra = "") =>
  `<path d="${d}" fill="${fill}" ${extra.includes("stroke-width") ? INK.replace(/stroke-width="[^"]*"/, "") : INK} ${extra}/>`;          // filled shape + ink
const P = (d, fill) => `<path d="${d}" fill="${fill}"/>`;                                        // filled, no ink
const line = (d, w = 1.6, c = INKC) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ell = (cx, cy, rx, ry) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
/* outlined arm/leg: thick ink stroke with a colour stroke on top */
const limb = (d, color) =>
  `<path d="${d}" fill="none" stroke="${INKC}" stroke-width="7.4" stroke-linecap="round"/>` +
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round"/>`;

/* wide, softly squared head (wider than tall, fuller cheeks) */
const HEAD = "M21 42C21 25 34 17 50 17C66 17 79 25 79 42C79 57 69 67 50 67C31 67 21 57 21 42Z";
const EARS = F("M23 37Q15 36 15 43Q15 50 23 50", SKIN) + F("M77 37Q85 36 85 43Q85 50 77 50", SKIN);
const ARMS = (c) => limb("M39 70Q33 77 32 86", c) + limb("M61 70Q67 77 68 86", c);
const LEGS = (leg, shoe) =>
  limb("M45 92V107", leg) + limb("M55 92V107", leg) +
  F("M37 110Q37 105 44 105Q49 105 49 110Q49 113 43 113Q37 113 37 110Z", shoe) +
  F("M51 110Q51 105 56 105Q63 105 63 110Q63 113 57 113Q51 113 51 110Z", shoe);
const TORSO = "M39 66H61Q65 78 65 92Q50 96 35 92Q35 78 39 66Z";

/* faces */
function humanFace() {
  return P(ell(34, 53, 4.2, 2.3), BLUSH) + P(ell(66, 53, 4.2, 2.3), BLUSH) +
    P(ell(42, 45, 2, 2.6), INKC) + P(ell(58, 45, 2, 2.6), INKC) +
    line("M49.5 48.5q2.2 1.4 0 2.8", 1.4) + line("M44 55.5q6 4.2 12 0");
}
function animalFace(nose = INKC, eyes = "dot") {
  const eye = (x) => eyes === "white"
    ? F(ell(x, 44, 3.2, 3.6), "#fff", 'stroke-width="1.2"') + P(ell(x, 44.6, 1.7, 2.2), INKC)
    : P(ell(x, 44, 2, 2.6), INKC);
  return P(ell(33, 52, 4, 2.2), BLUSH) + P(ell(67, 52, 4, 2.2), BLUSH) + eye(42) + eye(58) +
    F("M47.5 49.5Q50 48.4 52.5 49.5Q51.8 52 50 52.6Q48.2 52 47.5 49.5Z", nose, 'stroke-width="1"') +
    line("M50 52.6V54M46 54.5q2 2 4 0q2 2 4 0", 1.4);
}
const kerchief = (c) => F("M38 66Q50 71 62 66Q57 75 50 79Q43 75 38 66Z", c) + line("M42 68.5l3 3M48 70l3 3M54 69l3 3", 1.2, "#fff");

/* ---------- blanket ghosts ---------- */
function drawGhost(av) {
  const c = av.color, a = av.accent;
  const hats = {
    none: "",
    bow: F("M50 15Q41 6 38 11Q37 19 50 15Z", a) + F("M50 15Q59 6 62 11Q63 19 50 15Z", a) + F(ell(50, 15, 2.6, 2.6), a),
    ears: F("M29 30Q24 9 33 9Q39 11 44 19Z", c) + F("M71 30Q76 9 67 9Q61 11 56 19Z", c) +
          P("M31 24Q29 14 33 14Q37 15 39 19Z", shade(a, 0.5)) + P("M69 24Q71 14 67 14Q63 15 61 19Z", shade(a, 0.5)),
    wizard: F("M28 21Q28 8 40 4Q48 1 51-4Q53-6 55-3Q58 4 62 6Q72 10 72 21Q50 25 28 21Z", a) +
            F(ell(50, 21, 30, 5), shade(a, -0.1)) + P("M50 7l1.5 3 3 .4-2.2 2 .6 3-2.9-1.5-2.9 1.5.6-3-2.2-2 3-.4z", "#fff6b0")
  };
  return F("M50 9C31 9 23 27 23 50C23 72 18 88 13 104Q19 112 27 106Q34 112 42 106Q50 112 58 106Q66 112 73 106Q81 112 87 104C82 88 77 72 77 50C77 27 69 9 50 9Z", c) +
    F("M24 62Q15 66 16 74Q20 76 24 71", c) + F("M76 62Q85 66 84 74Q80 76 76 71", c) +
    (hats[av.hat] || "") +
    P(ell(37, 58, 4.2, 2.3), BLUSH) + P(ell(63, 58, 4.2, 2.3), BLUSH) +
    P(ell(42, 50, 2.2, 2.8), INKC) + P(ell(58, 50, 2.2, 2.8), INKC) + line("M45 58q5 3.6 10 0");
}

/* ---------- the 8 characters ---------- */
const CHIBI = {
  /* girl with a bow and a dress */
  girl: (a) =>
    F("M22 40C20 22 34 13 50 13C66 13 80 22 78 40C80 52 81 62 77 70Q72 72 68 66H32Q28 72 23 70C19 62 20 52 22 40Z", a.hair) +
    LEGS(SKIN, a.accent) + ARMS(SKIN) +
    F("M40 66H60Q64 78 70 92Q50 97 30 92Q36 78 40 66Z", a.outfit) +
    F("M43 66Q46 71.5 50 67.5Q54 71.5 57 66Z", "#fff") + line("M33 89Q50 93.5 67 89", 1.2, "#fff") +
    EARS + F(HEAD, SKIN) +
    F("M22 40C21 24 34 15 50 15C66 15 79 24 78 40Q75 31 67 31Q60 34 52 30Q44 34 36 30Q28 32 22 40Z", a.hair) +
    line("M40 22q4-3 9-3", 1.2, shade(a.hair, 0.35)) +
    F("M67 21Q58 12 56 18Q56 25 67 21Z", a.accent) + F("M67 21Q76 12 78 18Q78 25 67 21Z", a.accent) + F(ell(67, 21, 2.6, 2.6), a.accent) +
    humanFace(),

  /* village boy in overalls */
  boy: (a) =>
    LEGS(SKIN, "#8a5a36") + ARMS(SKIN) +
    F(TORSO, a.shirt) +
    F("M40 77H60L62 92Q50 95.5 38 92Z", a.outfit) +
    limb("M42 77 40 66", a.outfit) + limb("M58 77 60 66", a.outfit) +
    P(ell(42.5, 80, 1.4, 1.4), "#ffd36e") + P(ell(57.5, 80, 1.4, 1.4), "#ffd36e") +
    F("M46 82h8v5h-8z", shade(a.outfit, -0.1), 'stroke-width="1.2"') +
    EARS + F(HEAD, SKIN) +
    F("M21 40C21 24 34 15 50 15C66 15 79 24 79 40Q75 33 69 33L66 27 61 31 55 26 50 30 44 26 39 31 34 27 31 33Q25 33 21 40Z", a.hair) +
    humanFace(),

  /* fairy girl (original design) */
  fairy: (a) =>
    F("M44 72Q26 50 14 58Q8 72 24 77Q36 79 44 74Z", a.wings, 'fill-opacity=".75"') +
    F("M56 72Q74 50 86 58Q92 72 76 77Q64 79 56 74Z", a.wings, 'fill-opacity=".75"') +
    F("M45 77Q30 84 27 95Q34 100 41 92Q45 85 45 77Z", a.wings, 'fill-opacity=".75"') +
    F("M55 77Q70 84 73 95Q66 100 59 92Q55 85 55 77Z", a.wings, 'fill-opacity=".75"') +
    F("M22 40C20 22 34 13 50 13C66 13 80 22 78 40C81 56 82 70 77 80Q71 82 68 76Q66 70 64 66H36Q34 70 32 76Q29 82 23 80C18 70 19 56 22 40Z", a.hair) +
    LEGS(SKIN, shade(a.outfit, -0.1)) + ARMS(SKIN) +
    F("M40 66H60Q64 76 70 88Q65 93 60 89Q56 95 50 90Q44 95 40 89Q35 93 30 88Q36 76 40 66Z", a.outfit) +
    EARS + F(HEAD, SKIN) +
    F("M22 40C21 24 34 15 50 15C66 15 79 24 78 40Q71 28 54 29Q42 30 36 37Q28 34 22 40Z", a.hair) +
    [[28, 22, "#ffb8cf"], [38, 16, "#fff4d6"], [50, 14, "#ffc9a8"], [62, 16, "#fff4d6"], [72, 22, "#ffb8cf"]]
      .map(([x, y, c]) => F(ell(x, y, 3.4, 3.4), c, 'stroke-width="1.2"') + P(ell(x, y, 1.1, 1.1), "#f5c242")).join("") +
    humanFace(),

  /* elf boy (original design) */
  elf: (a) =>
    LEGS("#9a7656", "#6e4a2e") +
    limb("M39 70Q33 77 32 86", a.outfit) + limb("M61 70Q67 77 68 86", a.outfit) +
    F(ell(32, 87, 2.8, 2.8), SKIN, 'stroke-width="1.3"') + F(ell(68, 87, 2.8, 2.8), SKIN, 'stroke-width="1.3"') +
    F("M38 66H62Q66 80 67 94Q50 97 33 94Q34 80 38 66Z", a.outfit) +
    F("M35 84H65v4H35z", "#7a5232", 'stroke-width="1.3"') + F("M47 83h6v6h-6z", "#ffd36e", 'stroke-width="1.2"') +
    F("M24 37Q11 30 8 32Q11 43 24 50Z", SKIN) + F("M76 37Q89 30 92 32Q89 43 76 50Z", SKIN) +
    F(HEAD, SKIN) +
    F("M22 40C22 28 32 22 50 22C68 22 78 28 78 40Q72 34 64 35L58 31 52 35 46 31 40 35Q30 34 22 40Z", a.hair) +
    F("M20 33C22 16 36 9 50 9C64 9 74 15 79 23Q87 21 91 29Q89 35 83 32Q81 33 80 35Q50 27 20 33Z", a.outfit) +
    F(ell(91, 30, 3.6, 3.6), "#fff3d6") +
    humanFace(),

  /* corgi */
  corgi: (a) =>
    LEGS(a.fur, "#fffaf4") + ARMS(a.fur) +
    F(TORSO, a.fur) + P(ell(50, 82, 8, 8), "#fffaf4") +
    kerchief("#7fb2ff") +
    F("M27 32Q19 6 29 6Q37 8 43 20Z", a.fur) + P("M29 27Q24 11 30 11Q35 13 38 20Z", "#ffc8b8") +
    F("M73 32Q81 6 71 6Q63 8 57 20Z", a.fur) + P("M71 27Q76 11 70 11Q65 13 62 20Z", "#ffc8b8") +
    F(HEAD, a.fur) +
    P("M50 24Q46 36 35 49Q38 65 50 65Q62 65 65 49Q54 36 50 24Z", "#fffaf4") +
    animalFace("#5b3b2a"),

  /* cat */
  cat: (a) =>
    limb("M62 90Q82 92 78 72Q77 66 73 67", a.fur) +
    LEGS(a.fur, "#fbf8ff") + ARMS(a.fur) +
    F(TORSO, a.fur) + P(ell(50, 82, 8, 8), "#f6f2ff") +
    line("M40 67Q50 71 60 67", 2.4, "#ff8fab") + F(ell(50, 71, 2.6, 2.6), "#ffd36e", 'stroke-width="1.2"') +
    F("M26 32Q24 11 33 12Q39 15 43 22Z", a.fur) + P("M29 27Q28 16 33 17Q37 19 39 23Z", "#ffc4d6") +
    F("M74 32Q76 11 67 12Q61 15 57 22Z", a.fur) + P("M71 27Q72 16 67 17Q63 19 61 23Z", "#ffc4d6") +
    F(HEAD, a.fur) +
    line("M44 20q.5 4 1 6.5M50 19v7M56 20q-.5 4-1 6.5", 1.8, shade(a.fur, -0.22)) +
    line("M30 50l-9-1.5M30 53.5l-9 1.5M70 50l9-1.5M70 53.5l9 1.5", 1, shade(a.fur, -0.35)) +
    animalFace("#ff8fab"),

  /* black rabbit */
  rabbit: (a) =>
    F(ell(63, 92, 5.5, 5.5), "#fff") +
    LEGS(a.fur, shade(a.fur, 0.25)) + ARMS(a.fur) +
    F(TORSO, a.fur) + P(ell(50, 82, 8, 8), shade(a.fur, 0.2)) +
    kerchief("#c3a6ff") +
    `<g transform="rotate(-9 39 14)">${F(ell(39, 12, 7, 17), a.fur)}${P(ell(39, 13, 3.2, 11.5), "#ffadc6")}</g>` +
    `<g transform="rotate(9 61 14)">${F(ell(61, 12, 7, 17), a.fur)}${P(ell(61, 13, 3.2, 11.5), "#ffadc6")}</g>` +
    F(HEAD, a.fur) + P(ell(50, 53, 11, 8), shade(a.fur, 0.25)) +
    animalFace("#ffadc6", "white").replace(/stroke="#4a3833" stroke-width="1.4"/g, 'stroke="#f4eefc" stroke-width="1.4"'),

  /* panda */
  panda: (a) =>
    LEGS(a.fur, a.fur) + ARMS(a.fur) +
    F(TORSO, "#ffffff") +
    kerchief("#8fd6a8") +
    F(ell(28, 23, 8, 8), a.fur) + F(ell(72, 23, 8, 8), a.fur) +
    F(HEAD, "#ffffff") +
    P("M36 44Q36 37 42 38Q47 40 46 46Q45 51 40 50Q36 49 36 44Z", a.fur) +
    P("M64 44Q64 37 58 38Q53 40 54 46Q55 51 60 50Q64 49 64 44Z", a.fur) +
    animalFace(a.fur, "white")
};

/* =========================================================
   BACK-VIEW SILHOUETTES (what you see in-game, walking away)
   Flat pastel shapes + white outlines + soft white glow, like a
   see-through "ghost" of the character. The Opacity setting fades it.
   ========================================================= */
const LAV = "#a996f2";
function mix(a, b, t) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("");
}
function backSVG(av) {
  const id = "bk" + _avatarUid++;
  const kind = av.kind || "ghost";
  const main = av.hair || av.fur || av.accent;
  const T = {
    light: shade(mix(av.outfit || av.color || main, LAV, 0.7), 0.7),
    mid: shade(mix(main, LAV, 0.55), 0.3),
    clear: shade(LAV, 0.82)
  };
  const L = (d, tone = T.light, extra = "") =>
    `<path d="${d}" fill="${tone}" stroke="#fff" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
  const line = (d) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
  const body = (BACK[kind] || BACK.girl)(L, line, T, av);
  return `<svg viewBox="0 -6 100 128" xmlns="http://www.w3.org/2000/svg">
    <defs><filter id="${id}-glow" x="-30%" y="-30%" width="160%" height="160%">
      <feMorphology in="SourceAlpha" operator="dilate" radius="1.2" result="d"/>
      <feGaussianBlur in="d" stdDeviation="2.2" result="b"/>
      <feFlood flood-color="#ffffff" flood-opacity=".9"/><feComposite in2="b" operator="in" result="g"/>
      <feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    <g filter="url(#${id}-glow)">${body}</g></svg>`;
}

/* shared back-view shapes */
const B_LEGS = "M42 90h6v17h-6zM52 90h6v17h-6zM37 110q0-5 7-5q5 0 5 5q0 3-6 3q-6 0-6-3zM51 110q0-5 5-5q7 0 7 5q0 3-6 3q-6 0-6-3z";
const B_BEAN = "M39 66H61Q65 78 65 92Q50 96 35 92Q35 78 39 66Z";
const B_ARMS = "M38 68Q31 76 30 87Q32 89 34 87Q35 78 41 72ZM62 68Q69 76 70 87Q68 89 66 87Q65 78 59 72Z";
const B_HEAD = "M21 42C21 25 34 17 50 17C66 17 79 25 79 42C79 57 69 67 50 67C31 67 21 57 21 42Z";
const B_KNOT = "M50 68l-6-3.5v7zM50 68l6-3.5v7z";

const BACK = {
  ghost: (L, line, T, av) => {
    const extra = {
      none: "",
      bow: L("M50 16q-14-11-16 0q2 10 16 0q14 10 16 0q-2-11-16 0Z", T.mid),
      ears: L("M26 32Q22 5 34 8Q41 11 45 16ZM74 32Q78 5 66 8Q59 11 55 16Z", T.mid),
      wizard: L("M28 21Q28 8 40 4Q48 1 51-4Q53-6 55-3Q58 4 62 6Q72 10 72 21Q50 25 28 21Z", T.mid) + L("M20 21a30 5.5 0 1 0 60 0a30 5.5 0 1 0-60 0Z", T.mid)
    };
    return L("M50 9C31 9 23 27 23 50C23 72 18 88 13 104Q19 112 27 106Q34 112 42 106Q50 112 58 106Q66 112 73 106Q81 112 87 104C82 88 77 72 77 50C77 27 69 9 50 9Z", T.light) +
      L("M24 60Q15 66 15 74Q19 77 24 72ZM76 60Q85 66 85 74Q81 77 76 72Z", T.light) +
      (extra[av.hat] || "");
  },

  girl: (L, line, T) =>
    L(B_LEGS) + L("M38 70Q50 65 62 70Q70 86 74 100Q50 108 26 100Q30 86 38 70Z") + L(B_ARMS) +
    L("M20 40C18 22 33 13 50 13C67 13 82 22 80 40C82 54 82 64 78 72Q73 76 67 72Q60 77 50 73Q40 77 33 72Q27 76 22 72C18 64 18 54 20 40Z", T.mid) +
    L("M50 28Q40 18 34 22Q31 30 38 33Q45 33 50 28Q55 33 62 33Q69 30 66 22Q60 18 50 28Z") +
    L("M50 28Q45 37 41 46L45 47 50 34 55 47 59 46Q55 37 50 28Z") +
    L("M47 28a3 3 0 1 0 6 0a3 3 0 1 0-6 0Z"),

  boy: (L, line, T) =>
    L(B_LEGS, T.mid) + L(B_BEAN) + L(B_ARMS) +
    line("M42 67 58 88M58 67 42 88") +
    L("M40 71Q50 68 60 71L61 88Q50 91 39 88Z") + line("M42 78H58") +
    L("M23 37Q15 36 15 43Q15 50 23 50ZM77 37Q85 36 85 43Q85 50 77 50Z") +
    L("M21 41C21 24 34 15 50 15C66 15 79 24 79 41C79 52 76 60 72 64Q67 60 61 65Q55 60 50 66Q45 60 39 65Q33 60 28 64C24 60 21 52 21 41Z", T.mid),

  fairy: (L, line, T) =>
    L(B_LEGS) + L("M38 70Q50 65 62 70Q66 80 72 92Q66 99 60 94Q56 102 50 96Q44 102 40 94Q34 99 28 92Q34 80 38 70Z") + L(B_ARMS) +
    L("M20 40C18 22 33 13 50 13C67 13 82 22 80 40C83 56 84 72 79 82Q71 86 64 81Q57 86 50 82Q43 86 36 81Q29 86 21 82C16 72 17 56 20 40Z", T.mid) +
    [28, 38, 50, 62, 72].map((x, i) => L(`M${x - 3.4} ${[22, 16, 14, 16, 22][i]}a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0-6.8 0Z`)).join("") +
    `<g opacity=".7">${L("M50 74Q26 44 12 56Q8 74 30 78Q42 79 50 74Z", T.clear)}${L("M50 74Q74 44 88 56Q92 74 70 78Q58 79 50 74Z", T.clear)}
      ${L("M50 76Q30 84 26 98Q34 104 42 94Q48 86 50 76Z", T.clear)}${L("M50 76Q70 84 74 98Q66 104 58 94Q52 86 50 76Z", T.clear)}</g>`,

  elf: (L, line, T) =>
    L(B_LEGS, T.mid) + L(B_BEAN) + line("M35 90H65") + L(B_ARMS) +
    L("M24 37Q11 30 8 32Q11 43 24 50ZM76 37Q89 30 92 32Q89 43 76 50Z") +
    L("M21 41C21 24 34 15 50 15C66 15 79 24 79 41C79 52 76 60 72 64Q67 60 61 65Q55 60 50 66Q45 60 39 65Q33 60 28 64C24 60 21 52 21 41Z", T.mid) +
    `<g transform="translate(96 2) scale(-.92 .92)">${L("M20 33C22 16 36 9 50 9C64 9 74 15 79 23Q87 21 91 29Q89 35 83 32Q81 33 80 35Q50 27 20 33Z", T.mid)}${L("M87.4 30a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0-7.2 0Z")}</g>`,

  corgi: (L, line, T) =>
    L(B_LEGS, T.mid) + L(B_BEAN, T.mid) + L(B_ARMS, T.mid) +
    L("M44 91a6 4.5 0 1 0 12 0a6 4.5 0 1 0-12 0Z") + L(B_KNOT) +
    L("M27 32Q19 6 29 6Q37 8 43 20ZM73 32Q81 6 71 6Q63 8 57 20Z", T.mid) + L(B_HEAD, T.mid),

  cat: (L, line, T) =>
    L(B_LEGS, T.mid) + L(B_BEAN, T.mid) + L(B_ARMS, T.mid) + line("M36 72Q50 77 64 72") +
    L("M26 32Q24 11 33 12Q39 15 43 22ZM74 32Q76 11 67 12Q61 15 57 22Z", T.mid) + L(B_HEAD, T.mid) +
    line("M42 22q3 5 2 10M50 20v11M58 22q-3 5-2 10") +
    `<path d="M50 90Q52 80 64 78Q73 76 70 66" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>
     <path d="M50 90Q52 80 64 78Q73 76 70 66" fill="none" stroke="${T.mid}" stroke-width="5" stroke-linecap="round"/>`,

  rabbit: (L, line, T) =>
    L(B_LEGS, T.mid) + L(B_BEAN, T.mid) + L(B_ARMS, T.mid) + L(B_KNOT) +
    `<g transform="rotate(-9 39 14)">${L("M32 12a7 17 0 1 0 14 0a7 17 0 1 0-14 0Z", T.mid)}</g><g transform="rotate(9 61 14)">${L("M54 12a7 17 0 1 0 14 0a7 17 0 1 0-14 0Z", T.mid)}</g>` +
    L(B_HEAD, T.mid) + L("M44 90a6 6 0 1 0 12 0a6 6 0 1 0-12 0Z"),

  panda: (L, line, T) =>
    L(B_LEGS, T.mid) + L(B_BEAN) + L(B_ARMS, T.mid) + L(B_KNOT, T.mid) +
    L("M20 23a8 8 0 1 0 16 0a8 8 0 1 0-16 0ZM64 23a8 8 0 1 0 16 0a8 8 0 1 0-16 0Z", T.mid) +
    L(B_HEAD) + L("M45.5 90a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0Z")
};
