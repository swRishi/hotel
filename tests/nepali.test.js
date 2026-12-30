import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { build, DIST } from "../scripts/build.js";
import { niceDate, t } from "../src/ne-browser.js";

const page = (file) => readFile(path.join(DIST, file), "utf8");

test("every text on every page has Nepali words", async () => {
  assert.deepEqual((await build()).missing, []);
});

test("Nepali pages link to each other and back to English", async () => {
  const html = await page("ne/rooms/index.html");
  assert.match(html, /<html lang="ne" translate="no">/);
  assert.match(html, /href="\/ne\/booking\/"/);
  assert.match(html, /<a class="lang" lang="en" hreflang="en" href="\/rooms\/">/);
  assert.match(html, /rel="canonical" href="[^"]+\/ne\/rooms\/"/);
  assert.equal(html.match(/href="\/(?!ne\/|assets\/|rooms\/")[^"]*"/g), null);
  assert.match(await page("rooms/index.html"), /<a class="lang" lang="ne" hreflang="ne" href="\/ne\/rooms\/">/);
});

test("the booking form sends the same values in both languages", async () => {
  const values = async (file) => (await page(file)).match(/<option value="[^"]*"/g);
  assert.deepEqual(await values("ne/booking/index.html"), await values("booking/index.html"));
});

test("browser texts are translated, with numbers", async () => {
  assert.equal(t("2 nights"), "२ रात");
  assert.match(t("We have 5 comfortable rooms with clean shared bathrooms, Wi-Fi and CCTV security."), /पाँचवटा/);
  assert.match(t("We have 14 comfortable rooms with clean shared bathrooms, Wi-Fi and CCTV security."), /१४वटा/);
  assert.equal(niceDate("2027-01-03"), "३ जनवरी २०२७, आइतबार");
  assert.match(t("Please call 9868299553 for the current room rate."), /9868299553/);
  assert.match(t("Please enter your name. Please enter a valid email address"), /नाम.*। .*इमेल/);
  assert.equal(t("constructor"), "constructor");
  assert.equal(t("A dish we have not translated"), "A dish we have not translated");
  // Every fixed text main.js and chat.js can show must be in the list
  const code = (await readFile("src/main.js", "utf8")) + (await readFile("src/chat.js", "utf8"));
  const texts = [...code.matchAll(/\bt\((["`])((?:(?!\1).)+)\1\)/g)].map((m) => m[2].replace(/\$\{[^}]+\}/g, "1"));
  const shown = [...code.matchAll(/(?:say|show|title:|text:|&&) ?\(?"([^"]{6,})"/g)].map((m) => m[1]);
  for (const text of [...texts, ...shown].filter((x) => /[a-z]{3}/.test(x))) assert.notEqual(t(text), text, text);
});

test("the colour mode script loads before the page is drawn", async () => {
  for (const file of ["index.html", "ne/index.html"]) {
    const html = await page(file);
    assert.match(html, /<script src="\/assets\/theme\.js\?v=[0-9a-f]{8}"><\/script>/);
    assert.match(html, /class="theme-btn"/);
  }
});

test("Browsers are told not to machine-translate the pages", async () => {
  for (const file of ["index.html", "ne/index.html"]) {
    const html = await page(file);
    assert.match(html, /<html lang="(en|ne)" translate="no">/);
    assert.match(html, /<meta name="google" content="notranslate">/);
  }
});
