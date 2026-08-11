import { readFileSync } from "node:fs";

const prd = readFileSync("trolley-v1-prd.md", "utf8");
const ledger = readFileSync("trolley-v1-build-ledger.md", "utf8");
const requirementPattern = /\b(?:FR|CR|AIR|PR|NFR)-\d{3}\b/g;
const requirementIds = [...new Set(prd.match(requirementPattern) ?? [])].sort();

function rows(pattern) {
  return ledger.split("\n").flatMap((line, lineIndex) => {
    const match = line.match(pattern);
    if (!match) return [];
    const cells = line.slice(1, -1).split("|").map((cell) => cell.trim());
    return [{ id: match[1], cells, line: lineIndex + 1 }];
  });
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function assertUnique(items, label) {
  const seen = new Set();
  for (const item of items) {
    assert(!seen.has(item.id), `${label} ${item.id} is duplicated (latest line ${item.line}).`);
    seen.add(item.id);
  }
}

function statusOf(row, index) {
  return row.cells[index]?.replaceAll("`", "") ?? "";
}

function isEmpty(cell) {
  return !cell || cell === "—";
}

const requirementRows = rows(/^\| ((?:FR|CR|AIR|PR|NFR)-\d{3}) \|/);
assertUnique(requirementRows, "Requirement");
assert(requirementIds.length === 174, `Expected 174 PRD requirement IDs, found ${requirementIds.length}.`);
assert(requirementRows.length === 174, `Expected 174 ledger requirement rows, found ${requirementRows.length}.`);
const ledgerIds = requirementRows.map((row) => row.id).sort();
assert(JSON.stringify(ledgerIds) === JSON.stringify(requirementIds), "Ledger requirement IDs do not exactly match PRD Version 1.21.");
for (const row of requirementRows) {
  const status = statusOf(row, 3);
  assert(status && !/^(Not started|Implemented)/.test(status), `${row.id} has an unreconciled status at line ${row.line}: ${status}.`);
  assert(!isEmpty(row.cells[4]), `${row.id} lacks implementation/blocker evidence at line ${row.line}.`);
  if (/^(Blocked|Pending)/.test(status)) assert(!isEmpty(row.cells[7]), `${row.id} lacks an explicit blocker/disposition at line ${row.line}.`);
}

const contractRows = rows(/^\| (CT-\d{2}) \|/);
assertUnique(contractRows, "Contract");
assert(contractRows.length === 20, `Expected 20 mandatory contract rows, found ${contractRows.length}.`);
assert(contractRows.map((row) => row.id).sort().join(",") === Array.from({ length: 20 }, (_, index) => `CT-${String(index + 1).padStart(2, "0")}`).join(","), "Contract IDs are incomplete.");
for (const row of contractRows) {
  const status = statusOf(row, 4);
  assert(!isEmpty(row.cells[3]), `${row.id} has no owner at line ${row.line}.`);
  assert(status && !/^(Not started|Implemented)/.test(status), `${row.id} has an unreconciled status at line ${row.line}: ${status}.`);
  assert(!isEmpty(row.cells[5]), `${row.id} lacks implementation/blocker evidence at line ${row.line}.`);
  if (/^(Blocked|Pending)/.test(status)) assert(!isEmpty(row.cells[8]), `${row.id} lacks an explicit blocker/disposition at line ${row.line}.`);
}

const gateRows = rows(/^\| (RG-\d{2}) \|/);
assertUnique(gateRows, "Release gate");
assert(gateRows.length === 32, `Expected 32 release gates, found ${gateRows.length}.`);
assert(gateRows.map((row) => row.id).sort().join(",") === Array.from({ length: 32 }, (_, index) => `RG-${String(index + 1).padStart(2, "0")}`).join(","), "Release-gate IDs are incomplete.");
for (const row of gateRows) {
  const status = statusOf(row, 3);
  assert(!isEmpty(row.cells[2]), `${row.id} has no owner at line ${row.line}.`);
  assert(status && !/^(Not started|Implemented)/.test(status), `${row.id} has an unreconciled status at line ${row.line}: ${status}.`);
  assert(!isEmpty(row.cells[4]), `${row.id} lacks evidence at line ${row.line}.`);
  if (/^(Blocked|Pending)/.test(status)) assert(!isEmpty(row.cells[5]), `${row.id} lacks an explicit blocker/disposition at line ${row.line}.`);
}

const milestoneRows = rows(/^\| (M(?:0[AB]|[1-7][ABC])) \|/);
assertUnique(milestoneRows, "Milestone");
assert(milestoneRows.length === 20, `Expected 20 milestones, found ${milestoneRows.length}.`);
for (const row of milestoneRows) {
  const status = statusOf(row, 3);
  assert(status && status !== "Not started", `${row.id} is not reconciled at line ${row.line}.`);
  assert(!isEmpty(row.cells[4]), `${row.id} lacks a completion/blocker record at line ${row.line}.`);
}

console.log(`Ledger validation passed: ${requirementRows.length} requirements, ${contractRows.length} contracts, ${gateRows.length} gates, ${milestoneRows.length} milestones; no missing or duplicate IDs, owners, statuses, evidence, or blocker dispositions.`);
