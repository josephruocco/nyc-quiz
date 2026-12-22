// Builds dist/ — the folder Netlify publishes.
//   node build_map_data.js nta.geojson > map_data.json
//   node build_subway_data.js > subway_data.json
//   node build.js
// *.template.html get their data inlined at the markers below; the pages must stay
// self-contained single files, so the data is embedded, not fetched. A template may
// use more than one marker (the subway page draws the neighbourhoods as a backdrop).
// Every other root .html (index, name-them-all) is copied through as-is.
//
const fs = require("fs");
const { quizMetadata, appleBanner } = require("./metadata");

const OUT = "dist";
const STATIC = ["index.html", "name-them-all.html"];

const BLOBS = {
  "/*DATA*/": "map_data.json",
  "/*SUBWAY*/": "subway_data.json",
};

const WITH_EGG = process.env.PENGUIN !== "0";

const wrap = f => `\n<script>\n${fs.readFileSync(f, "utf8")}</script>\n`;
const design = `\n<style>\n${fs.readFileSync("design.css", "utf8")}</style>\n`;
const signFont = `<style>@font-face { font-family:"Overpass"; src:url(data:font/woff2;base64,${fs.readFileSync("fonts/overpass-latin.woff2").toString("base64")}) format("woff2"); font-weight:400 800; font-display:swap; unicode-range:U+0020-00B6,U+00B8-FFFF; }</style>`; // the middle dot is drawn by the fallback font, Overpass sets it too tight
const theme = wrap("theme.js").replace('"/*STREETSCAPE*/"', () => JSON.stringify(fs.readFileSync("streetscape.svg", "utf8")));                      // every page
const egg = WITH_EGG ? wrap("penguin.js") : "";

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT);
fs.cpSync("gameplay", `${OUT}/gameplay`, { recursive: true });

const EGG_PAGE = "pinpoint.html";   // the easter egg lives on exactly one page

const write = (name, html) => {
  if (name === "index.html") html = quizMetadata(html);
  html = appleBanner(html);
  fs.writeFileSync(`${OUT}/${name}`, html + theme + design + signFont + (name === "index.html" ? wrap("headline.js") + wrap("previews.js") : "") + (name === EGG_PAGE && WITH_EGG ? egg : ""));
  console.log(`${OUT}/${name}  ${(fs.statSync(`${OUT}/${name}`).size / 1024).toFixed(0)}K`);
};

for (const f of fs.readdirSync(".").filter(f => f.endsWith(".template.html"))) {
  let src = fs.readFileSync(f, "utf8");
  const used = Object.keys(BLOBS).filter(m => src.includes(m));
  if (!used.length) { console.error(`${f}: no data marker, skipped`); continue; }
  for (const marker of used) src = src.replace(marker, () => fs.readFileSync(BLOBS[marker], "utf8"));
  write(f.replace(".template", ""), src);
}

for (const f of STATIC) write(f, fs.readFileSync(f, "utf8"));

console.log(WITH_EGG ? "penguin: in (pinpoint only)" : "penguin: out (PENGUIN=0)");

const built = fs.readFileSync(`${OUT}/${EGG_PAGE}`, "utf8");
if (built.includes("peng-waddle") !== WITH_EGG) {
  console.error(`${EGG_PAGE}: penguin ${WITH_EGG ? "missing from" : "leaked into"} the build`);
  process.exit(1);
}
if (fs.readdirSync(OUT).filter(f => f.endsWith(".html") && f !== EGG_PAGE).some(f => fs.readFileSync(`${OUT}/${f}`, "utf8").includes("peng-waddle"))) {
  console.error("penguin leaked into a page other than " + EGG_PAGE);
  process.exit(1);
}
