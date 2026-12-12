// The road through the stacks: a branching map of rooms that ends a run.
// 14 rows of rooms climb to a single boss door. Node types: battle,
// elite, rest, shop, event, treasure and the final boss.

export const MAP_ROWS = 14;
export const MAP_COLS = 7;

export const NODE_META = {
  battle: { icon: "⚔️", label: "Battle", blurb: "Creatures of ink and ash." },
  elite: { icon: "💀", label: "Elite", blurb: "A guardian. Rich rewards, real danger." },
  rest: { icon: "🔥", label: "Hearth", blurb: "Rest to heal, or forge a card stronger." },
  shop: { icon: "🪙", label: "Peddler", blurb: "Cards, relics, and a card-removal service." },
  event: { icon: "❓", label: "Strange Room", blurb: "Something waits in the dark between shelves." },
  treasure: { icon: "🎁", label: "Relic Cache", blurb: "A sealed cache from a previous keeper." },
  boss: { icon: "👁️", label: "The Unwritten", blurb: "The thing that eats endings. End it first." },
  start: { icon: "🚪", label: "Archive Door", blurb: "Where every keeper begins." },
};

function nodeId(row, col) {
  return "n" + row + "-" + col;
}

function pickNodeType(rng, row) {
  if (row === 0) return "battle";
  if (row === MAP_ROWS - 2) return "rest";
  if (row === 7) return rng.chance(0.6) ? "treasure" : "event";
  return rng.weighted([
    { value: "battle", weight: 46 },
    { value: "event", weight: 17 },
    { value: "elite", weight: row >= 3 ? 13 : 3 },
    { value: "rest", weight: 11 },
    { value: "shop", weight: 8 },
    { value: "treasure", weight: 5 },
  ]);
}

export function generateMap(rng) {
  const nodes = new Map();
  const rows = [];
  // Scatter 3-4 rooms per row, never in the same column twice in a row
  // without at least one neighbour path.
  for (let row = 0; row < MAP_ROWS; row++) {
    const cols = new Set();
    const wanted = row === MAP_ROWS - 1 ? 1 : rng.int(4, 5);
    if (row === MAP_ROWS - 1) cols.add(3);
    let guard = 0;
    while (cols.size < wanted && guard < 40) {
      guard += 1;
      cols.add(rng.int(0, MAP_COLS - 1));
    }
    const rowNodes = [];
    for (const col of [...cols].sort((a, b) => a - b)) {
      const type = row === MAP_ROWS - 1 ? "boss" : pickNodeType(rng, row);
      const node = {
        id: nodeId(row, col),
        row,
        col,
        type,
        next: [],
        visited: false,
        jitterX: rng.int(-16, 16),
        jitterY: rng.int(-8, 8),
      };
      nodes.set(node.id, node);
      rowNodes.push(node);
    }
    rows.push(rowNodes);
  }
  // Connect each room upward to 1-2 rooms in the next row (nearby columns),
  // then repair any orphan so every room is reachable and can proceed.
  for (let row = 0; row < MAP_ROWS - 1; row++) {
    const here = rows[row];
    const above = rows[row + 1];
    for (const node of here) {
      const sorted = above
        .slice()
        .sort((a, b) => Math.abs(a.col - node.col) - Math.abs(b.col - node.col));
      const close = sorted.filter((target) => Math.abs(target.col - node.col) <= 2);
      const near = (close.length ? close : sorted).slice(0, 3);
      const links = rng.chance(0.55) ? 2 : 1;
      for (const target of rng.sample(near, Math.min(links, near.length))) {
        if (!node.next.includes(target.id)) node.next.push(target.id);
      }
    }
    for (const target of above) {
      const hasParent = here.some((node) => node.next.includes(target.id));
      if (!hasParent) {
        const parent = here
          .slice()
          .sort((a, b) => Math.abs(a.col - target.col) - Math.abs(b.col - target.col))[0];
        parent.next.push(target.id);
      }
    }
  }
  // Guarantee at least one rest and one shop before the boss.
  ensureNodeType(rows, nodes, rng, "rest", 4, MAP_ROWS - 3);
  ensureNodeType(rows, nodes, rng, "shop", 3, MAP_ROWS - 3);
  ensureNodeType(rows, nodes, rng, "elite", 5, MAP_ROWS - 3);
  return { nodes, rows };
}

function ensureNodeType(rows, nodes, rng, type, minRow, maxRow) {
  const exists = [...nodes.values()].some(
    (node) => node.type === type && node.row >= minRow && node.row <= maxRow
  );
  if (exists) return;
  const candidates = [];
  for (let row = minRow; row <= maxRow; row++) {
    for (const node of rows[row]) if (node.type === "battle") candidates.push(node);
  }
  if (candidates.length) rng.pick(candidates).type = type;
}

export function availableNodeIds(map, currentNodeId) {
  if (!currentNodeId) return map.rows[0].map((node) => node.id);
  const current = map.nodes.get(currentNodeId);
  return current ? current.next.slice() : [];
}

export function nodePosition(node, width, height) {
  const padX = 175;
  const padTop = 74;
  const padBottom = 42;
  const usableW = width - padX * 2;
  const usableH = height - padTop - padBottom;
  const x = padX + (node.col / (MAP_COLS - 1)) * usableW + node.jitterX;
  const y = height - padBottom - (node.row / (MAP_ROWS - 1)) * usableH + node.jitterY;
  return { x, y };
}
