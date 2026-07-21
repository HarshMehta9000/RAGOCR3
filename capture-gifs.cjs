const puppeteer = require("puppeteer");
const { PNG } = require("pngjs");
const { GIFEncoder, quantize, applyPalette } = require("gifenc");
const fs = require("fs");

const OUT = "/tmp/gifs";
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function writeGif(path, frames, delay) {
  const { width, height } = frames[0];
  const gif = GIFEncoder();
  for (const f of frames) {
    const palette = quantize(f.data, 64, { format: "rgb565" });
    const index = applyPalette(f.data, palette, "rgb565");
    gif.writeFrame(index, width, height, { palette, delay });
  }
  gif.finish();
  fs.writeFileSync(path, Buffer.from(gif.bytes()));
  console.log("wrote", path, (fs.statSync(path).size / 1024 / 1024).toFixed(2), "MB");
}

const which = process.argv[2];

(async () => {
  const browser = await puppeteer.launch({
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-gpu",
      "--use-gl=angle", "--use-angle=swiftshader-webgl", "--enable-unsafe-swiftshader"],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 900, height: 680, deviceScaleFactor: 1 });
  await page.goto("http://localhost:3000/", { waitUntil: "domcontentloaded", timeout: 30000 });
  await sleep(3500);

  if (which === "pipeline") {
    const el = await page.evaluateHandle(() => {
      const h = Array.from(document.querySelectorAll("h3")).find((x) => x.textContent.includes("Live pipeline"));
      return h ? h.closest(".card") : null;
    });
    await page.evaluate((e) => e?.scrollIntoView({ block: "center" }), el);
    await sleep(800);
    const frames = [];
    const MS = 500, DUR = 19000;
    for (let t = 0; t < DUR; t += MS) frames.push({ png: await el.screenshot({ type: "png" }), t });
    writeGif(`${OUT}/pipeline-flow.gif`, frames.map((f) => PNG.sync.read(f.png)), MS);
  }

  if (which === "vector") {
    await page.evaluate(() => document.getElementById("vector")?.scrollIntoView({ block: "start" }));
    await sleep(2500);
    const el = await page.evaluateHandle(() => document.getElementById("vector"));
    const frames = [];
    const MS = 500, DUR = 12000;
    const domains = ["Healthcare", "Insurance", "Mortgage", "Finance"];
    let next = 0;
    for (let t = 0; t < DUR; t += MS) {
      if (t >= next * 3000 && next < domains.length) {
        await page.evaluate((label) => {
          const b = Array.from(document.querySelectorAll("button")).find((x) => x.textContent.trim() === label);
          if (b) b.click();
        }, domains[next]);
        next++;
      }
      frames.push(await el.screenshot({ type: "png" }));
    }
    writeGif(`${OUT}/vector-search.gif`, frames.map((b) => PNG.sync.read(b)), MS);
  }

  if (which === "tour") {
    await page.evaluate(() => window.scrollTo(0, 0));
    await sleep(700);
    const frames = [];
    const MS = 420;
    const maxScroll = await page.evaluate(() => document.body.scrollHeight - window.innerHeight);
    for (let y = 0; y <= maxScroll; y += 140) {
      await page.evaluate((yy) => window.scrollTo({ top: yy, behavior: "instant" }), y);
      await sleep(180);
      frames.push(await page.screenshot({ type: "png" }));
    }
    writeGif(`${OUT}/site-tour.gif`, frames.map((b) => PNG.sync.read(b)), MS);
  }

  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
