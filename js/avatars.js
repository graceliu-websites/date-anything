/* =========================================================
   AVATAR ARTWORK  (follows the team's hand-drawn template)
   ghostSVG(avatar)          → front view (character select)
   ghostSVG(avatar, "back")  → see-through back view used in-game
   Every drawing shares one 100 x 128 canvas so they swap cleanly.

   Template rules (keep these if you add characters):
   GHOST         tall bell shape, wavy hem, oval eyes, little "o" mouth, no arms
   HUMAN/ANIMAL  chubby-cheek "bun" head (narrow dome, cheeks bulge low,
                 flat bottom), short brows, oval eyes, button nose, no mouth,
                 pear-shaped body, mitten arms, stubby legs
   Bows always sit centred on top of the head, front and back.
   ========================================================= */

const SKIN = "#ffdcc4";
const INKC = "#3f302c";
const BLUSH = "#f6a9a9";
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
  if (view === "back") return backSVG(av);
  const kind = av.kind || "ghost";
  const body = kind === "ghost" ? drawGhost(av) : (CHIBI[kind] || CHIBI.girl)(av);
  return `<svg viewBox="0 -6 100 128" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
}

/* ---------- drawing helpers ---------- */
const INK = `stroke="${INKC}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
const F = (d, fill, extra = "") =>
  `<path d="${d}" fill="${fill}" ${extra.includes("stroke-width") ? INK.replace(/stroke-width="[^"]*"/, "") : INK} ${extra}/>`;
const P = (d, fill, extra = "") => `<path d="${d}" fill="${fill}" ${extra}/>`;
const line = (d, w = 1.8, c = INKC) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ell = (cx, cy, rx, ry) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;

/* ---------- shared shapes (used by BOTH front and back views) ---------- */
// chubby-cheek bun head: narrower dome on top, cheeks bulge out low, flat bottom
const HEAD = "M50 16C33 16 24 26 23 37C19 43 17.5 50 18.5 56C19.5 62 25 65 33 65H67C75 65 80.5 62 81.5 56C82.5 50 81 43 77 37C76 26 67 16 50 16Z";
const TORSO = "M36 63C33 72 31 82 31 91C31 96 34 98.5 38 98.5H62C66 98.5 69 96 69 91C69 82 67 72 64 63Z";
const ARM_L = "M37 67C30 72 25 81 23.5 89C23 93.5 27.5 95 30 91.5C32 85 35 79 39 75Z";
const ARM_R = "M63 67C70 72 75 81 76.5 89C77 93.5 72.5 95 70 91.5C68 85 65 79 61 75Z";
const LEG_L = "M37.5 95V106C37.5 110 39.5 112 43.5 112H45.5C48 112 49 110.5 49 108V95Z";
const LEG_R = "M51 95V108C51 110.5 52 112 54.5 112H56.5C60.5 112 62.5 110 62.5 106V95Z";
const FOOT_L = "M37.5 105.5V106C37.5 110 39.5 112 43.5 112H45.5C48 112 49 110.5 49 108V105.5Z";
const FOOT_R = "M51 105.5V108C51 110.5 52 112 54.5 112H56.5C60.5 112 62.5 110 62.5 106V105.5Z";
// tall bell ghost with a soft wavy hem
const GHOST = "M50 10C34 10 26.5 23 26 41C25.5 61 21 80 14 98C16 103 21 103.5 25 100C30 96 34 96.5 38 100.5C42 104 46 104 50 100.5C54 97 58 97 62 100.5C66 104 70 104 75 100C79 96.5 84 97 86 98C79 80 74.5 61 74 41C73.5 23 66 10 50 10Z";
// the one shared bow (Bijou + Poppy), centred at (cx, cy)
const bowPath = (cx, cy) =>
  `M${cx} ${cy}C${cx - 4} ${cy - 5} ${cx - 11} ${cy - 11} ${cx - 12} ${cy - 4}C${cx - 12.5} ${cy + 2} ${cx - 5} ${cy + 3} ${cx} ${cy}Z` +
  `M${cx} ${cy}C${cx + 4} ${cy - 5} ${cx + 11} ${cy - 11} ${cx + 12} ${cy - 4}C${cx + 12.5} ${cy + 2} ${cx + 5} ${cy + 3} ${cx} ${cy}Z`;
const BOW_Y_GHOST = 11, BOW_Y_HEAD = 13;
// Mochi's cat ears sit in the same spot as the bows
const GHOST_EARS = "M37 17C33 9 33 3 38 2.5C42 3 45 8 46 12ZM63 17C67 9 67 3 62 2.5C58 3 55 8 54 12Z";
const WIZARD_HAT = "M29 20Q29 8 40 4Q48 1 51-4Q53-6 55-3Q58 4 62 6Q71 10 71 20Q50 24 29 20Z";
const KERCHIEF = "M38 63Q50 68.5 62 63Q57 72 50 76Q43 72 38 63Z";

/* ---------- faces ---------- */
// brows + oval eyes + button nose (template) + soft blush
function face(o = {}) {
  const eye = (x) => o.white
    ? F(ell(x, 48, 3.3, 4.2), "#fff", 'stroke-width="1.2"') + P(ell(x, 48.6, 2, 3), INKC)
    : P(ell(x, 48, 2.3, 3.4), INKC);
  return P(ell(30.5, 56, 4.4, 2.5), BLUSH, 'opacity=".7"') + P(ell(69.5, 56, 4.4, 2.5), BLUSH, 'opacity=".7"') +
    line(`M35.5 40.5Q39.5 39 44 40.3M56 40.3Q60.5 39 64.5 40.5`, 1.8, o.brow || INKC) +
    eye(40) + eye(60) +
    P(ell(50, 55.5, o.noseW || 3.4, o.noseH || 2.6), o.nose || INKC);
}

/* ---------- blanket ghosts ---------- */
function drawGhost(av) {
  const c = av.color, a = av.accent;
  const hats = {
    none: "",
    bow: F(bowPath(50, BOW_Y_GHOST), a) + F(ell(50, BOW_Y_GHOST, 2.6, 2.6), a),
    ears: F(GHOST_EARS, c) + P("M39 14C36.5 9 37 5.5 39 5.5C41 6 43 9 43.5 12ZM61 14C63.5 9 63 5.5 61 5.5C59 6 57 9 56.5 12Z", shade(a, 0.45)),
    wizard: F(WIZARD_HAT, a) + F(ell(50, 20, 29, 4.8), shade(a, -0.1)) + P("M50 7l1.5 3 3 .4-2.2 2 .6 3-2.9-1.5-2.9 1.5.6-3-2.2-2 3-.4z", "#fff6b0")
  };
  return (av.hat === "ears" ? hats.ears : "") +
    F(GHOST, c) +
    (av.hat !== "ears" ? hats[av.hat] || "" : "") +
    P(ell(35, 48, 4.2, 2.4), BLUSH, 'opacity=".6"') + P(ell(65, 48, 4.2, 2.4), BLUSH, 'opacity=".6"') +
    P(ell(41.5, 39, 2.6, 4), INKC) + P(ell(58.5, 39, 2.6, 4), INKC) +
    P(ell(50, 49, 2, 2.6), INKC);
}

/* ---------- body builders ---------- */
const body = ({ top, arm = top, leg, foot, belly }) =>
  F(LEG_L, leg) + F(LEG_R, leg) + F(FOOT_L, foot) + F(FOOT_R, foot) +
  F(ARM_L, arm) + F(ARM_R, arm) + F(TORSO, top) + (belly ? P(ell(50, 84, 9, 9), belly) : "");

/* ---------- the 8 characters ---------- */
const CHIBI = {
  /* girl with a bow and a dress */
  girl: (a) =>
    F("M50 13C31 13 21 24 20.5 37C16 45 15.5 57 18 66Q21 70 27 68H73Q79 70 82 66C84.5 57 84 45 79.5 37C79 24 69 13 50 13Z", a.hair) +
    body({ top: a.outfit, arm: SKIN, leg: SKIN, foot: a.accent }) +
    F("M37 63H63Q67 78 72 93Q50 99 28 93Q33 78 37 63Z", a.outfit) +
    F("M43 63Q46 68.5 50 64.5Q54 68.5 57 63Z", "#fff") +
    F(HEAD, SKIN) +
    F("M50 15C33 15 24 25 22.5 38Q30 33 38 35Q44 30 50 34Q56 30 62 35Q70 33 77.5 38C76 25 67 15 50 15Z", a.hair) +
    F(bowPath(50, BOW_Y_HEAD), a.accent) + F(ell(50, BOW_Y_HEAD, 2.6, 2.6), a.accent) +
    face({ noseW: 2.4, noseH: 1.9 }),

  /* village boy in overalls */
  boy: (a) =>
    body({ top: a.shirt, arm: SKIN, leg: a.outfit, foot: "#8a5a36" }) +
    F("M33 80H67Q69 86 69 91C69 96 66 98.5 62 98.5H38C34 98.5 31 96 31 91Q31 86 33 80Z", a.outfit) +
    F("M40 80V65h5v15zM55 80V65h5v15z", a.outfit, 'stroke-width="1.4"') +
    P(ell(42.5, 77, 1.5, 1.5), "#ffd36e") + P(ell(57.5, 77, 1.5, 1.5), "#ffd36e") +
    F("M45.5 84h9v6h-9z", shade(a.outfit, -0.1), 'stroke-width="1.3"') +
    F(HEAD, SKIN) +
    F("M50 15C33 15 24 25 22.5 38Q27 35 31 36L34 30 39 35 44 28 50 34 56 28 61 35 66 30 69 36Q73 35 77.5 38C76 25 67 15 50 15Z", a.hair) +
    face({ noseW: 2.4, noseH: 1.9 }),

  /* fairy girl (original design) */
  fairy: (a) =>
    F("M45 74Q26 50 13 58Q8 72 24 77Q36 79 45 76Z", a.wings, 'fill-opacity=".75"') +
    F("M55 74Q74 50 87 58Q92 72 76 77Q64 79 55 76Z", a.wings, 'fill-opacity=".75"') +
    F("M46 79Q30 85 27 96Q34 101 41 93Q45 86 46 79Z", a.wings, 'fill-opacity=".75"') +
    F("M54 79Q70 85 73 96Q66 101 59 93Q55 86 54 79Z", a.wings, 'fill-opacity=".75"') +
    F("M50 13C31 13 21 24 20.5 37C16 47 15.5 64 19 78Q24 83 29 79Q30 72 33 68H67Q70 72 71 79Q76 83 81 78C84.5 64 84 47 79.5 37C79 24 69 13 50 13Z", a.hair) +
    body({ top: a.outfit, arm: SKIN, leg: SKIN, foot: shade(a.outfit, -0.12) }) +
    F("M37 63H63Q67 75 72 88Q66 94 61 89Q56 95 50 90Q44 95 39 89Q34 94 28 88Q33 75 37 63Z", a.outfit) +
    F(HEAD, SKIN) +
    F("M50 15C33 15 24 25 22.5 38Q31 29 46 31Q61 31 77.5 38C76 25 67 15 50 15Z", a.hair) +
    [[29, 22, "#ffb8cf"], [38.5, 16.5, "#fff4d6"], [50, 14.5, "#ffc9a8"], [61.5, 16.5, "#fff4d6"], [71, 22, "#ffb8cf"]]
      .map(([x, y, c]) => F(ell(x, y, 3.4, 3.4), c, 'stroke-width="1.3"') + P(ell(x, y, 1.1, 1.1), "#f5c242")).join("") +
    face({ noseW: 2.4, noseH: 1.9 }),

  /* elf boy (original design) */
  elf: (a) =>
    body({ top: a.outfit, leg: "#9a7656", foot: "#6e4a2e" }) +
    P(ell(25.5, 91.5, 3.4, 3.4), SKIN) + P(ell(74.5, 91.5, 3.4, 3.4), SKIN) +
    F("M33 84H67v4.5H33z", "#7a5232", 'stroke-width="1.4"') + F("M47 83h6v6.5h-6z", "#ffd36e", 'stroke-width="1.3"') +
    F("M23 40Q9 32 6 34Q9 46 21 52Z", SKIN) + F("M77 40Q91 32 94 34Q91 46 79 52Z", SKIN) +
    F(HEAD, SKIN) +
    F("M50 21C35 21 26 28 23.5 38Q30 34 37 35L42 31 47 35 52 31 57 35 63 31 66 35Q72 34 76.5 38C74 28 65 21 50 21Z", a.hair) +
    F("M21.5 32C23.5 17 36 10 50 10C64 10 74 16 79 24Q87 22 91 30Q89 36 83 33Q81 34 80 36Q50 25 21.5 32Z", a.outfit) +
    F(ell(91, 30, 3.6, 3.6), "#fff3d6") +
    face({ noseW: 2.4, noseH: 1.9 }),

  /* corgi */
  corgi: (a) =>
    body({ top: a.fur, leg: a.fur, foot: "#fffaf4", belly: "#fffaf4" }) +
    F(KERCHIEF, "#7fb2ff") + line("M42 65.5l3 3M48 67l3 3M54 66l3 3", 1.2, "#fff") +
    F("M29 31Q21 5 31 6Q38 8 43.5 19Z", a.fur) + P("M31 26Q26 11 32 11Q36 13 39 19Z", "#ffc8b8") +
    F("M71 31Q79 5 69 6Q62 8 56.5 19Z", a.fur) + P("M69 26Q74 11 68 11Q64 13 61 19Z", "#ffc8b8") +
    F(HEAD, a.fur) +
    P("M50 23Q46 35 33 47Q32 62 50 63Q68 62 67 47Q54 35 50 23Z", "#fffaf4") +
    face({ brow: shade(a.fur, -0.45) }),

  /* cat */
  cat: (a) =>
    `<path d="M62 92Q82 94 79 74Q78 68 74 69" fill="none" stroke="${INKC}" stroke-width="10" stroke-linecap="round"/>` +
    `<path d="M62 92Q82 94 79 74Q78 68 74 69" fill="none" stroke="${a.fur}" stroke-width="6" stroke-linecap="round"/>` +
    body({ top: a.fur, leg: a.fur, foot: "#fbf8ff", belly: "#f6f2ff" }) +
    line("M39 65Q50 69 61 65", 2.6, "#ff8fab") + F(ell(50, 69, 2.6, 2.6), "#ffd36e", 'stroke-width="1.2"') +
    F("M27 33Q24 11 33 12Q39 15 43.5 21Z", a.fur) + P("M30 28Q28 16 33 17Q37 19 39.5 22Z", "#ffc4d6") +
    F("M73 33Q76 11 67 12Q61 15 56.5 21Z", a.fur) + P("M70 28Q72 16 67 17Q63 19 60.5 22Z", "#ffc4d6") +
    F(HEAD, a.fur) +
    line("M44 21q.5 4 1 6.5M50 20v7M56 21q-.5 4-1 6.5", 1.8, shade(a.fur, -0.22)) +
    line("M28 54l-9-1.5M28 57.5l-9 1.5M72 54l9-1.5M72 57.5l9 1.5", 1, shade(a.fur, -0.35)) +
    face({ nose: "#ff8fab" }),

  /* black rabbit */
  rabbit: (a) =>
    F(ell(62.5, 94, 5.5, 5.5), "#fff") +
    body({ top: a.fur, leg: a.fur, foot: shade(a.fur, 0.25), belly: shade(a.fur, 0.2) }) +
    F(KERCHIEF, "#c3a6ff") + line("M42 65.5l3 3M48 67l3 3M54 66l3 3", 1.2, "#fff") +
    `<g transform="rotate(-9 40 15)">${F(ell(40, 11, 7, 15), a.fur)}${P(ell(40, 12, 3.2, 10), "#ffadc6")}</g>` +
    `<g transform="rotate(9 60 15)">${F(ell(60, 11, 7, 15), a.fur)}${P(ell(60, 12, 3.2, 10), "#ffadc6")}</g>` +
    F(HEAD, a.fur) + P(ell(50, 56, 11, 6.5), shade(a.fur, 0.22)) +
    face({ white: true, nose: "#ffadc6", brow: shade(a.fur, 0.45) }),

  /* panda */
  panda: (a) =>
    body({ top: "#ffffff", arm: a.fur, leg: a.fur, foot: a.fur }) +
    F(KERCHIEF, "#8fd6a8") + line("M42 65.5l3 3M48 67l3 3M54 66l3 3", 1.2, "#fff") +
    F(ell(29, 25, 8, 8), a.fur) + F(ell(71, 25, 8, 8), a.fur) +
    F(HEAD, "#ffffff") +
    P("M33.5 48Q33.5 41 40 42Q45.5 43 45.5 49Q45.5 55.5 40 55Q33.5 54.5 33.5 48Z", a.fur) +
    P("M66.5 48Q66.5 41 60 42Q54.5 43 54.5 49Q54.5 55.5 60 55Q66.5 54.5 66.5 48Z", a.fur) +
    face({ white: true })
};

/* =========================================================
   BACK-VIEW SILHOUETTES (what you see in-game, walking away)
   Same outlines as the front views, drawn as flat pastel shapes
   with white lines and a soft white glow. Opacity setting fades it.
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
  const wl = (d) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
  const bod = (top = T.light, leg = T.light, arm = top) => L(LEG_L, leg) + L(LEG_R, leg) + L(ARM_L, arm) + L(ARM_R, arm) + L(TORSO, top);
  const knot = (tone = T.light) => L("M50 64l-6-3.5v7zM50 64l6-3.5v7z", tone);
  const shapes = {
    ghost: () => (av.hat === "ears" ? L(GHOST_EARS, T.mid) : "") + L(GHOST) +
      ({ bow: L(bowPath(50, BOW_Y_GHOST), T.mid) + L(ell(50, BOW_Y_GHOST, 2.6, 2.6), T.mid),
         wizard: L(WIZARD_HAT, T.mid) + L(ell(50, 20, 29, 4.8), T.mid) }[av.hat] || ""),
    girl: () => bod() + L("M37 63H63Q67 78 72 93Q50 99 28 93Q33 78 37 63Z") +
      L("M50 13C31 13 21 24 20.5 37C16 45 15.5 57 18 66Q22 71 28 68Q34 72 40 68Q45 72 50 68Q55 72 60 68Q66 72 72 68Q78 71 82 66C84.5 57 84 45 79.5 37C79 24 69 13 50 13Z", T.mid) +
      L(bowPath(50, BOW_Y_HEAD)) + L(ell(50, BOW_Y_HEAD, 2.6, 2.6)),
    boy: () => bod(T.light, T.mid) + wl("M42 64 58 86M58 64 42 86") +
      L("M40 70Q50 67 60 70L61 88Q50 91 39 88Z") + wl("M42 77H58") +
      L("M50 15C33 15 23.5 25 22.5 38C19 45 18.5 53 20 59Q24 62 28 59Q33 63 38 59Q44 63 50 59Q56 63 62 59Q67 63 72 59Q76 62 80 59C81.5 53 81 45 77.5 38C76.5 25 67 15 50 15Z", T.mid) +
      wl("M50 19Q47 24 50 29"),
    fairy: () => bod() + L("M37 63H63Q67 75 72 88Q66 94 61 89Q56 95 50 90Q44 95 39 89Q34 94 28 88Q33 75 37 63Z") +
      L("M50 13C31 13 21 24 20.5 37C16 47 15.5 64 19 78Q26 82 32 78Q38 82 44 78Q50 82 56 78Q62 82 68 78Q74 82 81 78C84.5 64 84 47 79.5 37C79 24 69 13 50 13Z", T.mid) +
      [[29, 22], [38.5, 16.5], [50, 14.5], [61.5, 16.5], [71, 22]].map(([x, y]) => L(ell(x, y, 3.4, 3.4))).join("") +
      `<g opacity=".7">${L("M50 74Q26 46 12 56Q8 74 30 78Q42 79 50 74Z", T.clear)}${L("M50 74Q74 46 88 56Q92 74 70 78Q58 79 50 74Z", T.clear)}
        ${L("M50 78Q31 85 27 97Q34 102 42 94Q48 87 50 78Z", T.clear)}${L("M50 78Q69 85 73 97Q66 102 58 94Q52 87 50 78Z", T.clear)}</g>`,
    elf: () => bod(T.light, T.mid) + wl("M33 86H67") +
      L("M23 40Q9 32 6 34Q9 46 21 52ZM77 40Q91 32 94 34Q91 46 79 52Z") +
      L("M50 16C33 16 24 26 23 37C19 43 17.5 50 18.5 56Q23 61 28 58Q34 62 39 58Q45 62 50 58Q55 62 61 58Q66 62 72 58Q77 61 81.5 56C82.5 50 81 43 77 37C76 26 67 16 50 16Z", T.mid) +
      `<g transform="translate(100 0) scale(-1 1)">${L("M21.5 32C23.5 17 36 10 50 10C64 10 74 16 79 24Q87 22 91 30Q89 36 83 33Q81 34 80 36Q50 25 21.5 32Z", T.mid)}${L(ell(91, 30, 3.6, 3.6))}</g>`,
    corgi: () => bod(T.mid, T.mid) + L(ell(50, 93, 6, 4.5)) + knot() +
      L("M29 31Q21 5 31 6Q38 8 43.5 19ZM71 31Q79 5 69 6Q62 8 56.5 19Z", T.mid) + L(HEAD, T.mid),
    cat: () => bod(T.mid, T.mid) + wl("M39 65Q50 69 61 65") +
      L("M27 33Q24 11 33 12Q39 15 43.5 21ZM73 33Q76 11 67 12Q61 15 56.5 21Z", T.mid) + L(HEAD, T.mid) +
      wl("M42 22q3 5 2 10M50 20v11M58 22q-3 5-2 10") +
      `<path d="M50 92Q52 82 64 80Q73 78 70 68" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/>
       <path d="M50 92Q52 82 64 80Q73 78 70 68" fill="none" stroke="${T.mid}" stroke-width="6" stroke-linecap="round"/>`,
    rabbit: () => bod(T.mid, T.mid) + knot() +
      `<g transform="rotate(-9 40 15)">${L(ell(40, 11, 7, 15), T.mid)}</g><g transform="rotate(9 60 15)">${L(ell(60, 11, 7, 15), T.mid)}</g>` +
      L(HEAD, T.mid) + L(ell(50, 91, 6, 6)),
    panda: () => bod(T.light, T.mid, T.mid) + knot(T.mid) +
      L(ell(29, 25, 8, 8) + ell(71, 25, 8, 8), T.mid) + L(HEAD) + L(ell(50, 92, 4.5, 4.5))
  };
  const art = (shapes[kind] || shapes.girl)();
  return `<svg viewBox="0 -6 100 128" xmlns="http://www.w3.org/2000/svg">
    <defs><filter id="${id}-glow" x="-30%" y="-30%" width="160%" height="160%">
      <feMorphology in="SourceAlpha" operator="dilate" radius="1.2" result="d"/>
      <feGaussianBlur in="d" stdDeviation="2.2" result="b"/>
      <feFlood flood-color="#ffffff" flood-opacity=".9"/><feComposite in2="b" operator="in" result="g"/>
      <feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    <g filter="url(#${id}-glow)">${art}</g></svg>`;
}
