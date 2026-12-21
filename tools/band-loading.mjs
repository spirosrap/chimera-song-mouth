// node tools/band-loading.mjs http://127.0.0.1:5318/chimera-song-mouth/
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const browser = await chromium.launch({ headless: true, chromiumSandbox: true });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [], media = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("request", r => {
    if (/\.(mp3|tele(\.gz)?)$|cmudict\.txt\.gz$/.test(new URL(r.url()).pathname)) media.push(r);
  });
  // Sample the output of the real mixer, not just its Play button or timer.
  await page.addInitScript(() => {
    const create = AudioContext.prototype.createDynamicsCompressor;
    AudioContext.prototype.createDynamicsCompressor = function () {
      const compressor = create.call(this);
      window.output = this.createAnalyser();
      compressor.connect(window.output);
      return compressor;
    };
  });
  await page.goto(process.argv[2] || "http://127.0.0.1:5318/");
  const play = page.getByRole("button", { name: /Play the whole band/ });
  await page.locator(".band-head canvas").first().waitFor();
  await page.waitForLoadState("networkidle");
  assert.equal(await page.locator(".band-channel").count(), 7);
  const mute = page.getByRole("button", { name: /^Mute / }).first();
  await mute.click();
  const position = page.getByLabel("Position in the vocal song");
  await position.press("ArrowRight");
  assert.equal(media.length, 0, "Opening or adjusting the band must not fetch recordings");

  const mp3 = /\.mp3(\?|$)/;
  await page.route(mp3, route => route.abort("blockedbyclient"), { times: 1 });
  await play.click();
  await page.locator(".band-error").waitFor();
  assert.equal(await mute.getAttribute("aria-pressed"), "true");
  media.length = 0;
  await play.click();
  await page.getByRole("button", { name: /Pause/ }).waitFor({ timeout: 60000 });
  await page.waitForFunction(() => {
    const samples = new Float32Array(window.output.fftSize);
    window.output.getFloatTimeDomainData(samples);
    return samples.some(v => Math.abs(v) > 0.001);
  });
  assert.equal(await mute.getAttribute("aria-pressed"), "true");
  assert.equal(media.filter(r => mp3.test(r.url())).length, 7);
  assert.equal(media.filter(r => r.url().includes(".tele.gz")).length, 7);
  await page.getByRole("button", { name: /Pause/ }).click();
  const count = media.length;
  await play.click();
  await page.getByRole("button", { name: /Pause/ }).waitFor();
  assert.equal(media.length, count, "Replay should reuse the decoded recording");
  assert.deepEqual(errors, []);
  console.log("Band preview, failed transfer, retry, mixer output and replay passed.");
} finally {
  await browser.close();
}
