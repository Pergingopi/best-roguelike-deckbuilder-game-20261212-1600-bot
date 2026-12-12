// Original creature art: every combatant is an inline SVG assembled from
// simple shapes in its own palette — no borrowed images anywhere.

function eyes(x1, x2, y, r, color) {
  return (
    '<circle cx="' + x1 + '" cy="' + y + '" r="' + r + '" fill="' + color + '"/>' +
    '<circle cx="' + x2 + '" cy="' + y + '" r="' + r + '" fill="' + color + '"/>'
  );
}

const SHAPE_DRAWERS = {
  mite: (hue) =>
    '<ellipse cx="60" cy="72" rx="42" ry="34" fill="' + hue + '" opacity=".9"/>' +
    '<path d="M28 52 L8 30 M92 52 L112 30 M24 84 L4 96 M96 84 L116 96" stroke="' + hue + '" stroke-width="6" stroke-linecap="round"/>' +
    '<path d="M44 40 Q60 22 76 40" stroke="#141021" stroke-width="5" fill="none"/>' +
    eyes(46, 74, 66, 6, "#141021") +
    '<path d="M48 90 Q60 98 72 90" stroke="#141021" stroke-width="4" fill="none" stroke-linecap="round"/>',
  wisp: (hue) =>
    '<path d="M60 8 Q92 44 84 78 Q78 104 60 112 Q42 104 36 78 Q28 44 60 8Z" fill="' + hue + '"/>' +
    '<path d="M60 38 Q76 58 70 80 Q66 94 60 98 Q54 94 50 80 Q44 58 60 38Z" fill="#ffc24d"/>' +
    eyes(50, 70, 66, 4.5, "#5a2408"),
  tome: (hue) =>
    '<rect x="24" y="22" width="72" height="88" rx="7" fill="' + hue + '"/>' +
    '<rect x="32" y="30" width="56" height="72" rx="4" fill="#e8f2fb"/>' +
    '<path d="M40 46 H80 M40 58 H80 M40 70 H66" stroke="#7aa8c8" stroke-width="4" stroke-linecap="round"/>' +
    eyes(50, 70, 88, 4, "#173a52") +
    '<path d="M24 110 Q40 122 52 110 Q66 124 82 110" stroke="' + hue + '" stroke-width="5" fill="none"/>',
  goblin: (hue) =>
    '<circle cx="60" cy="58" r="34" fill="' + hue + '"/>' +
    '<path d="M28 48 L4 34 L24 66 M92 48 L116 34 L96 66" fill="' + hue + '"/>' +
    '<rect x="38" y="92" width="44" height="26" rx="6" fill="#4a3678"/>' +
    eyes(48, 72, 54, 5, "#10240f") +
    '<path d="M46 74 Q60 84 76 72 L70 82 L62 74 L54 83Z" fill="#fff8e6"/>',
  moth: (hue) =>
    '<ellipse cx="30" cy="56" rx="28" ry="40" fill="' + hue + '" opacity=".75" transform="rotate(-24 30 56)"/>' +
    '<ellipse cx="90" cy="56" rx="28" ry="40" fill="' + hue + '" opacity=".75" transform="rotate(24 90 56)"/>' +
    '<ellipse cx="60" cy="68" rx="17" ry="42" fill="#3a2148"/>' +
    '<path d="M52 30 Q38 8 24 12 M68 30 Q82 8 96 12" stroke="' + hue + '" stroke-width="4" fill="none" stroke-linecap="round"/>' +
    '<circle cx="30" cy="50" r="7" fill="#141021" opacity=".55"/><circle cx="90" cy="50" r="7" fill="#141021" opacity=".55"/>' +
    eyes(53, 67, 44, 4.5, "#ffd9e8"),
  knight: (hue) =>
    '<rect x="42" y="34" width="36" height="58" rx="12" fill="#f3e3c2"/>' +
    '<path d="M60 4 Q78 24 68 38 Q64 44 60 44 Q56 44 52 38 Q42 24 60 4Z" fill="' + hue + '"/>' +
    '<path d="M34 58 H18 V96 H40 V72 M86 58 H104 V96 H82 V72" fill="#8a97a8"/>' +
    eyes(51, 69, 58, 4, "#5a3a08") +
    '<path d="M48 76 H72" stroke="#c2511d" stroke-width="4" stroke-linecap="round"/>',
  serpent: (hue) =>
    '<path d="M22 104 Q60 82 38 62 Q20 44 48 34 Q84 22 88 46" stroke="' + hue + '" stroke-width="19" fill="none" stroke-linecap="round"/>' +
    '<circle cx="88" cy="46" r="17" fill="' + hue + '"/>' +
    '<path d="M102 46 L118 40 M102 50 L116 56" stroke="#ff6b9d" stroke-width="4" stroke-linecap="round"/>' +
    eyes(82, 95, 41, 3.6, "#1c1038") +
    '<path d="M30 96 Q44 88 56 94" stroke="#e4dbff" stroke-width="4" fill="none" opacity=".7"/>',
  golem: (hue) =>
    '<rect x="26" y="30" width="68" height="74" rx="9" fill="' + hue + '"/>' +
    '<rect x="34" y="40" width="52" height="16" rx="3" fill="#5a6a7d"/>' +
    '<rect x="34" y="62" width="52" height="16" rx="3" fill="#5a6a7d"/>' +
    '<rect x="34" y="84" width="52" height="14" rx="3" fill="#5a6a7d"/>' +
    '<circle cx="60" cy="48" r="4" fill="#ffd166"/><circle cx="60" cy="70" r="4" fill="#ffd166"/><circle cx="60" cy="91" r="4" fill="#ffd166"/>' +
    '<rect x="8" y="44" width="16" height="48" rx="7" fill="' + hue + '"/><rect x="96" y="44" width="16" height="48" rx="7" fill="' + hue + '"/>' +
    eyes(48, 72, 22, 4.5, "#ffd166") +
    '<rect x="44" y="8" width="32" height="14" rx="4" fill="#5a6a7d"/>',
  wraith: (hue) =>
    '<path d="M60 10 Q94 26 90 66 L84 112 L70 94 L58 114 L46 94 L34 112 L30 66 Q26 26 60 10Z" fill="' + hue + '" opacity=".88"/>' +
    '<rect x="78" y="62" width="26" height="34" rx="5" fill="#2a2148" stroke="#ffd166" stroke-width="3"/>' +
    '<circle cx="91" cy="79" r="8" fill="#ffc24d"/>' +
    eyes(48, 70, 46, 5, "#0c2a2a") +
    '<ellipse cx="59" cy="66" rx="7" ry="10" fill="#0c2a2a"/>',
  hound: (hue) =>
    '<ellipse cx="58" cy="76" rx="40" ry="26" fill="' + hue + '"/>' +
    '<circle cx="94" cy="52" r="21" fill="' + hue + '"/>' +
    '<path d="M82 36 L76 14 L94 28 M104 34 L108 12 L116 30" fill="' + hue + '"/>' +
    '<path d="M22 66 Q4 50 12 30" stroke="#ffc24d" stroke-width="8" fill="none" stroke-linecap="round"/>' +
    '<rect x="34" y="94" width="10" height="22" fill="' + hue + '"/><rect x="74" y="94" width="10" height="22" fill="' + hue + '"/>' +
    eyes(90, 103, 48, 3.6, "#3a0d04") +
    '<path d="M96 66 L104 76 L112 64" fill="#fff8e6"/>',
  dragon: (hue) =>
    '<path d="M18 34 L52 58 L20 78Z" fill="' + hue + '" opacity=".85"/>' +
    '<path d="M102 34 L68 58 L100 78Z" fill="' + hue + '" opacity=".85"/>' +
    '<path d="M60 22 Q84 52 74 88 Q68 108 60 112 Q52 108 46 88 Q36 52 60 22Z" fill="' + hue + '"/>' +
    '<path d="M46 30 L36 10 L54 22 M74 30 L84 10 L66 22" fill="#e8d3a8"/>' +
    eyes(51, 69, 52, 4.2, "#5a3a08") +
    '<path d="M48 78 Q60 88 72 78" stroke="#a83a2a" stroke-width="4" fill="none"/>',
  sentinel: (hue) =>
    '<path d="M60 6 L88 30 V78 Q88 104 60 116 Q32 104 32 78 V30Z" fill="#2a2148" stroke="' + hue + '" stroke-width="5"/>' +
    '<circle cx="60" cy="52" r="17" fill="none" stroke="' + hue + '" stroke-width="6"/>' +
    '<rect x="55" y="64" width="10" height="26" fill="' + hue + '"/>' +
    eyes(50, 70, 34, 4, hue),
  boss: (hue) =>
    '<path d="M14 108 Q8 40 44 18 Q60 8 76 18 Q112 40 106 108 L88 88 L74 110 L60 86 L46 110 L32 88Z" fill="#241033"/>' +
    '<path d="M30 44 Q60 24 90 44 L84 84 Q60 68 36 84Z" fill="#f3e3c2"/>' +
    '<path d="M42 52 H78 M42 64 H72" stroke="#8a6a35" stroke-width="4" stroke-linecap="round"/>' +
    '<circle cx="60" cy="40" r="13" fill="' + hue + '"/>' +
    '<circle cx="60" cy="40" r="6" fill="#141021"/>' +
    '<path d="M18 30 Q4 58 16 84 M102 30 Q116 58 104 84" stroke="' + hue + '" stroke-width="7" fill="none" stroke-linecap="round"/>' +
    '<path d="M44 96 L52 108 L60 94 L68 108 L76 96" fill="#ffd166"/>',
};

export function enemySpriteSvg(enemy) {
  const draw = SHAPE_DRAWERS[enemy.shape] || SHAPE_DRAWERS.mite;
  const size = Math.round(150 * (enemy.scale || 1));
  return (
    '<svg class="sprite" width="' + size + '" height="' + size + '" viewBox="0 0 120 120" ' +
    'role="img" aria-label="' + enemy.name + '">' + draw(enemy.hue) + "</svg>"
  );
}

export function keeperSpriteSvg() {
  return (
    '<svg class="sprite" width="168" height="168" viewBox="0 0 120 120" role="img" aria-label="The Keeper">' +
    '<path d="M34 112 Q36 66 60 60 Q84 66 86 112Z" fill="#1f5a66"/>' +
    '<path d="M34 112 Q36 66 60 60 Q84 66 86 112" fill="none" stroke="#3fd0c9" stroke-width="3"/>' +
    '<circle cx="60" cy="42" r="21" fill="#f0c8a0"/>' +
    '<path d="M38 40 Q40 16 60 14 Q82 16 82 42 Q72 28 60 28 Q48 28 38 40Z" fill="#3a2148"/>' +
    '<circle cx="52" cy="43" r="3" fill="#241433"/><circle cx="68" cy="43" r="3" fill="#241433"/>' +
    '<path d="M52 54 Q60 59 68 54" stroke="#8a4a2a" stroke-width="3" fill="none" stroke-linecap="round"/>' +
    '<rect x="82" y="66" width="24" height="32" rx="4" fill="#2a2148" stroke="#ffd166" stroke-width="3"/>' +
    '<circle cx="94" cy="82" r="8" fill="#ffc24d"/>' +
    '<path d="M86 66 Q94 54 102 66" stroke="#ffd166" stroke-width="3" fill="none"/>' +
    '<rect x="16" y="78" width="26" height="20" rx="3" fill="#a83a2a" transform="rotate(-10 29 88)"/>' +
    '<rect x="19" y="81" width="20" height="14" fill="#f3e3c2" transform="rotate(-10 29 88)"/>' +
    "</svg>"
  );
}
