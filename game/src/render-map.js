// The map of rooms: an SVG road climbing fourteen floors of shelves to
// the boss door. Reachable rooms pulse; the road taken glows ember.

import { NODE_META, nodePosition } from "./map-gen.js";
import { reachableNodes } from "./run-state.js";

const MAP_WIDTH = 1280;
const MAP_HEIGHT = 666;

function edgeHtml(map, fromNode, toId, reachable) {
  const toNode = map.nodes.get(toId);
  const a = nodePosition(fromNode, MAP_WIDTH, MAP_HEIGHT);
  const b = nodePosition(toNode, MAP_WIDTH, MAP_HEIGHT);
  const taken = fromNode.visited && toNode.visited;
  const open = reachable.includes(toId) && fromNode.id === currentIdOf(map);
  const midY = (a.y + b.y) / 2;
  return (
    '<path class="map-edge' + (taken ? " taken" : open ? " open" : "") +
    '" d="M' + a.x + " " + a.y + " C " + a.x + " " + midY + ", " + b.x + " " + midY +
    ", " + b.x + " " + b.y + '" fill="none"/>'
  );
}

let currentIdCache = null;
function currentIdOf() {
  return currentIdCache;
}

function nodeHtml(run, node, reachable) {
  const pos = nodePosition(node, MAP_WIDTH, MAP_HEIGHT);
  const meta = NODE_META[node.type];
  const isCurrent = run.currentNodeId === node.id;
  const isAvailable = reachable.includes(node.id);
  const radius = node.type === "boss" ? 29 : 19;
  const classes = [
    "map-node",
    node.visited ? "visited" : "",
    isCurrent ? "current" : "",
    isAvailable ? "available" : "",
    node.type === "boss" ? "boss-node" : "",
  ].join(" ");
  const action = isAvailable ? ' data-action="enter-node" data-uid="' + node.id + '"' : "";
  const pulse = isAvailable
    ? '<circle class="pulse-ring" cx="' + pos.x + '" cy="' + pos.y + '" r="' + (radius + 5) + '"/>'
    : "";
  const keeperMark = isCurrent
    ? '<text x="' + pos.x + '" y="' + (pos.y - radius - 10) + '" text-anchor="middle" font-size="24">🔥</text>'
    : "";
  const label = node.type === "boss"
    ? '<text x="' + pos.x + '" y="' + (pos.y + radius + 22) + '" text-anchor="middle" font-size="17" font-weight="bold">THE UNWRITTEN</text>'
    : "";
  return (
    '<g class="' + classes + '"' + action + ">" +
    "<title>" + meta.label + " — " + meta.blurb + "</title>" +
    pulse +
    '<circle class="node-disc" cx="' + pos.x + '" cy="' + pos.y + '" r="' + radius + '"/>' +
    '<text x="' + pos.x + '" y="' + (pos.y + 7) + '" text-anchor="middle" font-size="' +
    (node.type === "boss" ? 30 : 20) + '">' + meta.icon + "</text>" +
    keeperMark + label +
    "</g>"
  );
}

export function mapScreenHtml(app) {
  const run = app.run;
  currentIdCache = run.currentNodeId;
  const reachable = reachableNodes(run);
  const edges = [];
  for (const node of run.map.nodes.values()) {
    for (const toId of node.next) edges.push(edgeHtml(run.map, node, toId, reachable));
  }
  const nodes = [...run.map.nodes.values()].map((node) => nodeHtml(run, node, reachable));
  const floorText = run.currentNodeId
    ? "Floor " + run.floor + " of 14 — choose the next room"
    : "The archive door creaks open — choose your first room";
  const legend = ["battle", "elite", "rest", "shop", "event", "treasure", "boss"]
    .map((type) => "<div>" + NODE_META[type].icon + " " + NODE_META[type].label + "</div>")
    .join("");
  return (
    '<div class="map-wrap">' +
    '<div class="shelf-silhouette"></div>' +
    '<div class="map-title"><h2 class="screen-title">🗺️ The Stacks</h2>' +
    '<div class="screen-lede">' + floorText + ". Every road ends at the boss door.</div></div>" +
    '<div class="map-legend">' + legend + "</div>" +
    '<svg class="map-svg" width="' + MAP_WIDTH + '" height="' + MAP_HEIGHT +
    '" viewBox="0 0 ' + MAP_WIDTH + " " + MAP_HEIGHT + '">' +
    edges.join("") + nodes.join("") +
    "</svg></div>"
  );
}
