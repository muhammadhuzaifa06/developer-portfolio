import { strict as assert } from "node:assert";
import { readFileSync, existsSync } from "node:fs";
const html = readFileSync("out/index.html", "utf8");
for (const section of ["home", "work", "about", "contact"]) {
  assert.ok(html.includes('id="' + section + '"'));
  assert.ok(html.includes('href="#' + section + '"'));
}
for (const [, url] of html.matchAll(/(?:src|href)="(\/[^"]*)"/g)) {
  const file = "out" + url.split("?")[0];
  assert.ok(existsSync(file), file);
}
assert.equal((html.match(/unavailable offline/g) || []).length, 6);
assert.ok(html.includes("0 pending") || html.includes("0<!-- --> pending"));
assert.equal(
  readFileSync("out/Muhammad-Huzaifa.pdf").subarray(0, 5).toString(),
  "%PDF-",
);
console.log(
  "Export checks passed. Navigation, local assets, PDF and initial booking state are in place.",
);
