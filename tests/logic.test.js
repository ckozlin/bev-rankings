const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { computeElo, validUsername, placementRounds } = require("../logic.js");

test("elo between two neighbors is the midpoint", () => {
  assert.equal(computeElo({ elo: 1500 }, { elo: 1400 }), 1450);
});
test("elo above the top is 8 below the bottom neighbor", () => {
  assert.equal(computeElo(null, { elo: 1500 }), 1508);
});
test("elo below the bottom is 8 above the top neighbor", () => {
  assert.equal(computeElo({ elo: 1200 }, null), 1192);
});
test("elo with no drinks is 1400", () => {
  assert.equal(computeElo(null, null), 1400);
});
test("elo never ties the neighbor above", () => {
  assert.equal(computeElo({ elo: 1500 }, { elo: 1499 }), 1499);
  assert.ok(computeElo({ elo: 1500 }, { elo: 1400 }) < 1500);
  assert.ok(computeElo({ elo: 1500 }, { elo: 1400 }) > 1400);
});
test("username validation", () => {
  assert.equal(validUsername("ckoz37"), true);
  assert.equal(validUsername("a"), false);
  assert.equal(validUsername("Has Space"), false);
  assert.equal(validUsername("UPPER"), false);
});
test("placement rounds grow logarithmically", () => {
  assert.equal(placementRounds(0), 0);
  assert.equal(placementRounds(20), 5);
  assert.equal(placementRounds(100), 7);
});
test("index.html inline script parses and defines the functions it calls", () => {
  const htmlPath = fs.existsSync(path.join(__dirname, "..", "index.html"))
    ? path.join(__dirname, "..", "index.html")
    : path.join(__dirname, "..", "app.html");
  const html = fs.readFileSync(htmlPath, "utf8");
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  assert.ok(scripts.length > 0, "no inline script found");
  for (const src of scripts) new Function(src); // throws on syntax error
  const all = scripts.join("\n");
  for (const fn of ["compressPhoto", "finish", "load", "renderAll"]) {
    assert.ok(new RegExp(`function ${fn}\\b`).test(all), `${fn} is called but never defined`);
  }
});
