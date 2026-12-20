"use strict";

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const errors = [];
let checkedScripts = 0;

function fail(message) {
  errors.push(message);
}

function checkJavaScript(source, filename) {
  try {
    new vm.Script(source, { filename });
    checkedScripts++;
    console.log("PASS JavaScript syntax: " + filename);
  } catch (error) {
    fail("JavaScript syntax: " + filename + " — " + error.message);
  }
}

const indexPath = path.join(root, "index.html");
if (!fs.existsSync(indexPath)) {
  console.error("FAIL: index.html is missing");
  process.exit(1);
}

const html = fs.readFileSync(indexPath, "utf8");
const scriptTagPattern = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
let match;

while ((match = scriptTagPattern.exec(html)) !== null) {
  const attributes = match[1] || "";
  const body = match[2] || "";
  const srcMatch = attributes.match(/\bsrc\s*=\s*["']([^"']+)["']/i);

  if (srcMatch) {
    const src = srcMatch[1];
    if (/^(https?:)?\/\//i.test(src)) continue;

    const relative = src.replace(/^\.\//, "").split(/[?#]/, 1)[0];
    const absolute = path.resolve(root, relative);
    if (!absolute.startsWith(root + path.sep)) {
      fail("Local script path escapes repository: " + src);
      continue;
    }
    if (!fs.existsSync(absolute) || !fs.statSync(absolute).isFile()) {
      fail("Referenced local script is missing: " + src);
      continue;
    }
    if (/\.(?:js|mjs|cjs)$/i.test(absolute)) {
      checkJavaScript(fs.readFileSync(absolute, "utf8"), path.relative(root, absolute));
    }
  } else if (body.trim()) {
    checkJavaScript(body, "index.html inline script");
  }
}

const markup = html
  .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
  .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "");
const ids = [...markup.matchAll(/\bid=["']([^"']+)["']/gi)].map(item => item[1]);
const idSet = new Set(ids);
const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);

for (const id of new Set(duplicateIds)) fail("Duplicate static HTML id: " + id);

const requiredIds = [
  "game", "view", "menu", "result", "start", "again", "backMenu",
  "resetProgress", "task", "radar", "time", "score", "shield",
  "shieldfill", "condition", "rank", "vehicleSelect", "mapSelect",
  "missionSelect", "equipmentSelect", "liverySelect", "pauseTag"
];
for (const id of requiredIds) {
  if (!idSet.has(id)) fail("Required deployment/HUD element is missing: #" + id);
}

for (const symbol of [
  "function init()", "function startGame()", "function buildWorld()",
  "function animate()", "function endMission("
]) {
  if (!html.includes(symbol)) fail("Core runtime entry point is missing: " + symbol);
}

for (const requiredScript of [
  "aircraft-library.js", "flight-dynamics.js", "mission-ai.js",
  "frontline-vehicle-motion.js", "frontline-carrier-ops.js"
]) {
  if (!html.includes(requiredScript)) fail("Required runtime module is not referenced: " + requiredScript);
}
for (const requiredFlow of [
  "function createHomeMarker()", "function setMissionPhase(next)",
  "function updateMissionDeparture()", "function checkMissionRecovery(dt)",
  "missionPhase===\"ACTIVE\"", "missionPhase===\"RETURN\"",
  "flight.startRequested=true", "cp-start-buttons", "cpAdvanced",
  "requestPointerLock", "function updateCamera()"
]) {
  if (!html.includes(requiredFlow)) fail("Required cockpit/mission flow is missing: " + requiredFlow);
}

if (errors.length) {
  console.error("\nFRONTLINE STATIC SMOKE CHECK FAILED");
  errors.forEach(error => console.error("FAIL " + error));
  process.exit(1);
}

console.log("\nFRONTLINE STATIC SMOKE CHECK PASSED");
console.log("Checked " + checkedScripts + " local/inline JavaScript sources and " + requiredIds.length + " critical HTML IDs.");
console.log("Note: this is a static check; it does not replace in-browser mission or performance testing.");

if (!html.includes("mission=\"carrier\"")) fail("Missing carrier/cockpit feature: mission=\"carrier\"");
if (!html.includes("FRONTLINE_CARRIER_OPS?.initialize")) fail("Missing carrier/cockpit feature: FRONTLINE_CARRIER_OPS?.initialize");
if (!html.includes("userData.foldPanels")) fail("Missing carrier/cockpit feature: userData.foldPanels");
if (!html.includes("function updatePhysicalCockpitSwitches()")) fail("Missing carrier/cockpit feature: function updatePhysicalCockpitSwitches()");
if (!html.includes("cockpitUI")) fail("Missing carrier/cockpit feature: cockpitUI");