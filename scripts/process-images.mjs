// بن السرايا — download & process photography
import sharp from "sharp";
import { readFileSync, mkdirSync, existsSync, writeFileSync } from "fs";

const JSON_DIR = "/home/z/my-project/scripts/imgjson";
const OUT = "/home/z/my-project/public/images";

const jobs = [
  // products (5:4 → 880×704)
  { json: "turkish-cup", idx: 0, out: "products/turki-sada.jpg", w: 880, h: 704 },
  { json: "turkish-card", idx: 0, out: "products/turki-mawagoj.jpg", w: 880, h: 704 },
  { json: "turkish-pour", idx: 0, out: "products/turki-wast.jpg", w: 880, h: 704 },
  { json: "beans-spices", idx: 0, out: "products/mawagoj-makhsos.jpg", w: 880, h: 704 },
  { json: "beans-burlap", idx: 0, out: "products/brazil.jpg", w: 880, h: 704 },
  { json: "beans-light", idx: 0, out: "products/colombia.jpg", w: 880, h: 704 },
  { json: "espresso", idx: 0, out: "products/espresso-italiano.jpg", w: 880, h: 704 },
  { json: "arabic-dallah", idx: 0, out: "products/arabic-qahwa.jpg", w: 880, h: 704 },
  { json: "beans-light", idx: 1, out: "products/light-roast.jpg", w: 880, h: 704 },
  { json: "beans-dark", idx: 0, out: "products/dark-roast.jpg", w: 880, h: 704 },
  { json: "dallah-copper", idx: 0, out: "products/dallah-copper.jpg", w: 880, h: 704 },
  { json: "cups-ornate", idx: 0, out: "products/cups-set.jpg", w: 880, h: 704 },
  { json: "grinder", idx: 0, out: "products/hand-grinder.jpg", w: 880, h: 704 },
  // categories (4:3 → 900×675)
  { json: "turkish-cup", idx: 1, out: "categories/turkish.jpg", w: 900, h: 675 },
  { json: "turkish-card", idx: 1, out: "categories/mawagoj.jpg", w: 900, h: 675 },
  { json: "beans-dark", idx: 1, out: "categories/plain.jpg", w: 900, h: 675 },
  { json: "coffee-hands", idx: 0, out: "categories/arabic.jpg", w: 900, h: 675 },
  { json: "espresso", idx: 1, out: "categories/espresso.jpg", w: 900, h: 675 },
  { json: "cups-ornate", idx: 1, out: "categories/accessories.jpg", w: 900, h: 675 },
  // story
  { json: "roastery", idx: 0, out: "story/roastery.jpg", w: 880, h: 1100 },
  { json: "coffee-house", idx: 0, out: "story/hands.jpg", w: 640, h: 640 },
];

async function fetchWithRetry(url, tries = 3) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(30000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 2000) throw new Error("too small");
      return buf;
    } catch (e) {
      if (i === tries - 1) throw e;
      await new Promise((r) => setTimeout(r, 1500 * (i + 1)));
    }
  }
}

const report = [];
for (const dir of ["products", "categories", "story"]) {
  mkdirSync(`${OUT}/${dir}`, { recursive: true });
}

for (const job of jobs) {
  const outPath = `${OUT}/${job.out}`;
  if (existsSync(outPath)) {
    report.push(`SKIP ${job.out}`);
    continue;
  }
  try {
    const data = JSON.parse(readFileSync(`${JSON_DIR}/${job.json}.json`, "utf8"));
    const result = data.results[job.idx] ?? data.results[0];
    if (!result) throw new Error("no result");
    const raw = await fetchWithRetry(result.original_url);
    await sharp(raw)
      .resize(job.w, job.h, { fit: "cover", position: "attention" })
      .jpeg({ quality: 76, mozjpeg: true, chromaSubsampling: "4:4:4" })
      .toFile(outPath);
    report.push(`OK   ${job.out}  (${result.source})`);
  } catch (e) {
    report.push(`FAIL ${job.out}  ${e.message}`);
  }
}

writeFileSync(
  "/home/z/my-project/scripts/image-report.txt",
  report.join("\n")
);
console.log(report.join("\n"));
