const INK = "#2a1f1c";
const SHIRT = "#c50022";

const cap = (hair) => `<path d="M26 40c2-22 42-22 44 0v6c-6-10-38-10-44 0z" fill="${hair}"/>`;

const HAIR = {
  short: { front: cap },
  long: {
    back: (hair) => `<path d="M24 44c0-28 48-28 48 0v30H62V50H34v24H24z" fill="${hair}"/>`,
    front: cap,
  },
  bun: { back: (hair) => `<circle cx="48" cy="19" r="8" fill="${hair}"/>`, front: cap },
  curly: {
    front: (hair) =>
      `<g fill="${hair}"><circle cx="29" cy="36" r="8"/><circle cx="36" cy="27" r="9"/><circle cx="48" cy="23" r="10"/><circle cx="60" cy="27" r="9"/><circle cx="67" cy="36" r="8"/></g>`,
  },
  ponytail: { back: (hair) => `<ellipse cx="71" cy="52" rx="6" ry="14" fill="${hair}"/>`, front: cap },
  pigtails: {
    back: (hair) => `<g fill="${hair}"><circle cx="24" cy="46" r="8"/><circle cx="72" cy="46" r="8"/></g>`,
    front: cap,
  },
  spiky: {
    front: (hair) => `<path d="M27 42l2-17 7 7 5-12 7 9 6-11 5 11 7-5 3 18c-7-9-35-9-42 0z" fill="${hair}"/>`,
  },
};

const beard = (hair) => `<path d="M30 46c0 22 36 22 36 0c-4 9-10 12-18 12s-14-3-18-12z" fill="${hair}"/>`;
const glasses = `<g fill="none" stroke="${INK}" stroke-width="1.8"><circle cx="41" cy="42" r="5.5"/><circle cx="55" cy="42" r="5.5"/><path d="M46.5 42h3"/></g>`;

function avatarSvg({ bg, skin, hair, style, withBeard = false, withGlasses = false }) {
  const shape = HAIR[style];
  const body = [
    `<rect width="96" height="96" fill="${bg}"/>`,
    `<ellipse cx="48" cy="88" rx="30" ry="22" fill="${SHIRT}"/>`,
    shape.back ? shape.back(hair) : "",
    `<circle cx="48" cy="42" r="20" fill="${skin}"/>`,
    shape.front(hair),
    withBeard ? beard(hair) : "",
    `<circle cx="41" cy="42" r="2.2" fill="${INK}"/><circle cx="55" cy="42" r="2.2" fill="${INK}"/>`,
    `<path d="M42 51c2.4 2.6 9.6 2.6 12 0" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`,
    withGlasses ? glasses : "",
  ].join("");
  return `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">${body}</svg>`,
  )}`;
}

const SKIN = { light: "#f2c9b4", rose: "#e8b4a0", tan: "#d4a574", brown: "#a86f4c", deep: "#6e4630" };
const HAIR_COLOR = { brown: "#5c3317", black: "#1a1a1a", auburn: "#8a3b1c", blond: "#d9a441", gray: "#9a9a9a" };

const DEFINITIONS = [
  ["a1", "Cabelo curto castanho", { bg: "#fde7eb", skin: SKIN.light, hair: HAIR_COLOR.brown, style: "short" }],
  ["a2", "Cabelo longo castanho", { bg: "#f5f5f5", skin: SKIN.rose, hair: HAIR_COLOR.brown, style: "long" }],
  ["a3", "Cabelo cacheado", { bg: "#fde7eb", skin: SKIN.deep, hair: HAIR_COLOR.black, style: "curly" }],
  ["a4", "Coque ruivo", { bg: "#f5f5f5", skin: SKIN.light, hair: HAIR_COLOR.auburn, style: "bun" }],
  ["a5", "Cabelo espetado", { bg: "#fde7eb", skin: SKIN.tan, hair: HAIR_COLOR.black, style: "spiky" }],
  ["a6", "Marias-chiquinhas loiras", { bg: "#f5f5f5", skin: SKIN.light, hair: HAIR_COLOR.blond, style: "pigtails" }],
  ["a7", "Barba", { bg: "#fde7eb", skin: SKIN.brown, hair: HAIR_COLOR.black, style: "short", withBeard: true }],
  ["a8", "Cabelo grisalho com óculos", { bg: "#f5f5f5", skin: SKIN.rose, hair: HAIR_COLOR.gray, style: "short", withGlasses: true }],
  ["a9", "Cabelo longo preto", { bg: "#fde7eb", skin: SKIN.deep, hair: HAIR_COLOR.black, style: "long" }],
  ["a10", "Rabo de cavalo", { bg: "#f5f5f5", skin: SKIN.tan, hair: HAIR_COLOR.brown, style: "ponytail" }],
  ["a11", "Cabelo curto preto", { bg: "#f5f5f5", skin: SKIN.brown, hair: HAIR_COLOR.black, style: "short" }],
  ["a12", "Coque grisalho com óculos", { bg: "#fde7eb", skin: SKIN.tan, hair: HAIR_COLOR.gray, style: "bun", withGlasses: true }],
];

export const AVATAR_OPTIONS = DEFINITIONS.map(([id, label, look]) => ({ id, label, src: avatarSvg(look) }));

const AVATAR_BY_ID = Object.fromEntries(AVATAR_OPTIONS.map((item) => [item.id, item.src]));

export function avatarSrc(id) {
  return (id && AVATAR_BY_ID[id]) || null;
}

export function randomAvatarId() {
  return AVATAR_OPTIONS[Math.floor(Math.random() * AVATAR_OPTIONS.length)].id;
}
