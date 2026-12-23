// Draws the Pinterest images in public/pins from src/data/pins.json.
// Needs Playwright with Chromium, which is not a dependency of this site.
// Usage: node scripts/make-pins.cjs [slug ...]   (no slug: only missing images)
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const pinsPath = path.join(root, "src/data/pins.json");
const pins = JSON.parse(fs.readFileSync(pinsPath, "utf8"));
const font = (f) =>
  "data:font/woff2;base64," + fs.readFileSync(path.join(__dirname, "pin-fonts", f)).toString("base64");

const css = `
@font-face{font-family:S;font-weight:700;src:url(${font("source-serif-4-latin-700-normal.woff2")})}
@font-face{font-family:I;font-weight:500;src:url(${font("inter-latin-500-normal.woff2")})}
@font-face{font-family:I;font-weight:700;src:url(${font("inter-latin-700-normal.woff2")})}
*{box-sizing:border-box;margin:0;padding:0}body{width:1000px;height:1500px;font:500 38px/1.4 I;color:#17201C}
.pin{width:1000px;height:1500px;padding:76px 76px 170px;position:relative;display:flex;flex-direction:column;overflow:hidden}
h1{font:700 88px/1.05 S;letter-spacing:-.015em;text-wrap:balance}
.pet{width:150px;height:140px;margin-bottom:26px;flex:none}
.main{flex:1;display:flex;flex-direction:column;justify-content:space-evenly}
.note{font-size:40px;line-height:1.38;text-wrap:pretty}
.src{font-size:26px;margin-top:18px}
.foot{position:absolute;left:76px;right:76px;bottom:60px;display:flex;justify-content:space-between;font-weight:700;font-size:32px}`;

const cat = (body, face) => `<svg class="pet" viewBox="0 0 150 140"><path d="M18 8 L58 34 Q75 30 92 34 L132 8 Q140 50 134 82 Q122 134 75 134 Q28 134 16 82 Q10 50 18 8Z" fill="${body}"/><circle cx="52" cy="78" r="8" fill="${face}"/><circle cx="98" cy="78" r="8" fill="${face}"/><path d="M67 96h16l-8 9z" fill="${face}"/></svg>`;
const dog = (body, face) => `<svg class="pet" viewBox="0 0 150 140"><path d="M34 40 Q40 12 75 12 Q110 12 116 40 L118 90 Q112 134 75 134 Q38 134 32 90Z" fill="${body}"/><path d="M40 22 Q8 20 6 62 Q6 92 24 92 Q36 90 38 60Z M110 22 Q142 20 144 62 Q144 92 126 92 Q114 90 112 60Z" fill="${body}" stroke="${face}" stroke-width="5" stroke-linejoin="round"/><circle cx="56" cy="66" r="8" fill="${face}"/><circle cx="94" cy="66" r="8" fill="${face}"/><ellipse cx="75" cy="92" rx="14" ry="10" fill="${face}"/></svg>`;
const pet = (pin, body, face) => (pin.animal === "cat" ? cat : dog)(body, face);
const source = (pin, color) => `<p class="src" style="color:${color}">Source: ${pin.source}</p>`;
const foot = (color) => `<div class="foot" style="color:${color}"><span>Check a label free</span><span>pet.neatchecks.com</span></div>`;

const templates = {
  // Names to look for on a label.
  names: (pin) => `<div class="pin" style="background:#154D39;color:#fff">${pet(pin, "#B0DBC5", "#154D39")}<h1>${pin.headline}</h1>
<div class="main"><div style="background:#fff;color:#17201C;border-radius:20px;padding:42px 50px 46px"><p style="font-size:30px;font-weight:700;color:#1C6349">Names to look for</p>${pin.items
    .map((x) => `<p style="font:700 ${pin.items.length > 3 ? 58 : 70}px/1.25 S;margin-top:8px">${x}</p>`)
    .join("")}</div><div><p class="note">${pin.note}</p>${source(pin, "#B0DBC5")}</div></div>${foot("#fff")}</div>`,
  // A plain list of things to avoid.
  list: (pin) => {
    const two = pin.items.length > 6;
    return `<div class="pin" style="background:#F7FAF8">${pet(pin, "#247A5B", "#F7FAF8")}<h1>${pin.headline}</h1>
<div class="main"><div style="display:grid;grid-template-columns:${two ? "1fr 1fr" : "1fr"};column-gap:48px;border-top:3px solid #B0DBC5">${pin.items
      .map((x) => `<p style="font-weight:700;font-size:${two ? 42 : 48}px;padding:${two ? 19 : 17}px 0;border-bottom:3px solid #D7EDE1">${x}</p>`)
      .join("")}</div><div><p class="note">${pin.note}</p>${source(pin, "#3C4B44")}</div></div>${foot("#1C6349")}</div>`;
  },
  // One big number out of another. Items are "number|what it counts".
  tally: (pin) => `<div class="pin" style="background:#17201C;color:#fff">${pet(pin, "#F6D9DC", "#17201C")}<h1>${pin.headline}</h1>
<div class="main"><div style="background:#fff;color:#17201C;border-radius:20px;padding:20px 50px">${pin.items
    .map((x, i) => {
      const [n, what] = x.split("|");
      return `<div style="display:flex;align-items:center;gap:40px;padding:34px 0;${i ? "border-top:3px solid #F6D9DC" : ""}"><p style="font:700 150px/1 S;color:#7A1F2B;width:290px;flex:none">${n}</p><p style="font-weight:700;font-size:42px;line-height:1.25">${what}</p></div>`;
    })
    .join("")}</div><div><p class="note">${pin.note}</p>${source(pin, "#F6D9DC")}</div></div>${foot("#fff")}</div>`,
  // How long each poison can take to show. Items are "name|time".
  clock: (pin) => `<div class="pin" style="background:#7A1F2B;color:#fff">${pet(pin, "#F6D9DC", "#7A1F2B")}<h1>${pin.headline}</h1>
<div class="main"><div><p style="font-size:34px;font-weight:700;color:#F6D9DC;margin-bottom:18px">When serious signs can show up</p><div style="background:#fff;color:#17201C;border-radius:20px;padding:12px 44px">${pin.items
    .map((x, i) => {
      const [name, time] = x.split("|");
      return `<div style="display:flex;justify-content:space-between;align-items:baseline;gap:24px;padding:22px 0;${i ? "border-top:3px solid #F6D9DC" : ""}"><p style="font-weight:700;font-size:38px;line-height:1.2">${name}</p><p style="font:700 48px/1.1 S;color:#7A1F2B;white-space:nowrap">${time}</p></div>`;
    })
    .join("")}</div></div><div><p class="note">${pin.note}</p>${source(pin, "#F6D9DC")}</div></div>${foot("#fff")}</div>`,
  // Short points in full sentences.
  do: (pin) => `<div class="pin" style="background:#D7EDE1">${pet(pin, "#1C6349", "#D7EDE1")}<h1>${pin.headline}</h1>
<div class="main"><div style="background:#fff;border-radius:20px;padding:20px 48px">${pin.items
    .map((x, i) => `<p style="font-weight:700;font-size:${pin.items.length > 4 ? 39 : 42}px;line-height:1.3;padding:${pin.items.length > 4 ? 21 : 32}px 0;${i ? "border-top:3px solid #D7EDE1" : ""}">${x}</p>`)
    .join("")}</div><div><p class="note">${pin.note}</p>${source(pin, "#154D39")}</div></div>${foot("#154D39")}</div>`,
};

(async () => {
  const only = process.argv.slice(2);
  const file = (pin) => path.join(root, "public/pins", `${pin.slug}.png`);
  const todo = pins.filter((p) => (only.length ? only.includes(p.slug) : !fs.existsSync(file(p))));
  fs.mkdirSync(path.join(root, "public/pins"), { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1000, height: 1500 } });
  for (const pin of todo) {
    await page.setContent(`<style>${css}</style>${templates[pin.template](pin)}`);
    await page.evaluate(() => document.fonts.ready);
    const clash = await page.evaluate(() => {
      const top = document.querySelector(".foot").getBoundingClientRect().top;
      const main = document.querySelector(".main");
      if (main.scrollHeight > main.clientHeight + 1) return true;
      return [...document.querySelectorAll("p,h1")].some((e) => {
        const r = e.getBoundingClientRect();
        return r.bottom > top - 16 || r.right > 930 || e.scrollWidth > e.clientWidth + 1;
      });
    });
    if (clash) throw new Error(`Text does not fit in ${pin.slug}`);
    await page.screenshot({ path: file(pin) });
    console.log("drew", pin.slug);
  }
  await browser.close();
  for (const pin of pins) pin.bytes = fs.statSync(file(pin)).size;
  fs.writeFileSync(pinsPath, JSON.stringify(pins, null, 2) + "\n");
})();
