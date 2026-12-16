import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import "./knowledge.js";
import "./retrieve.js";
const cases = [
  ["What can his team build?", "Team services"],
  ["How does NX-913 work?", "NX-913"],
  ["Medical Diagnosis", "Multi-Disease Prediction"],
  ["tell me about dispatch desk", "DispatchDesk"],
  ["automobileshowroom", "Apex Luxury Automobiles"],
  ["Tell me about Apex", "Apex Luxury Automobiles"],
  ["anything", "About Vivek"],
  ["vivek ke projects btao", "Project directory"],
  ["who made this portfolio", "About Vivek"],
  ["what has he built", "Project directory"],
  ["vivek kon hai", "About Vivek"],
  ["Who is Vivek?", "About Vivek"],
  ["What projects use Swift?", "Lyra"],
  ["Tell me about NX-913", "NX-913"],
  ["Who founded NX913?", "NX-913"],
  ["What does his team offer?", "Team services"],
  ["How can I hire Vivek?", "Contact Vivek"],
  ["His education?", "Education"],
  ["How does Veda AI generate papers?", "Veda AI"],
  ["Where does he work?", "About Vivek"],
  ["How do I contact him?", "Contact Vivek"],
  ["What is his phone number?", undefined],
  ["What is his salary?", undefined],
  ["What is his GPA?", undefined],
  ["What is the weather?", undefined],
  ["Certifications", "Certifications"],
  ["His LinkedIn", "Profiles"],
  ["Which projects use RAG?", "NX-913"],
  ["His community work", "Community"],
];
for (let [q, title] of cases)
  assert.equal(retrieve(q).rows[0]?.title, title, q);
assert.equal(retrieve("What about its stack?", "Lyra").subject, "Lyra");
assert.equal(retrieve("tell me more", "Lyra").subject, "Lyra");
const repos = portfolioSources.filter(
  (x) => x.url.startsWith("https:") && !x.url.includes("#"),
);
assert.equal(repos.length, 30);
for (const r of repos)
  assert.ok(
    retrieve("Tell me about " + r.title).rows.some((d) => d.title === r.title),
    r.title,
  );
const read = (f) => readFileSync(f, "utf8");
const home = read("index.html"),
  projects = read("projects/index.html");
const featured = [
  "nx-913/index.html",
  "projects/lyra/index.html",
  "projects/dispatchdesk-sales-inbox-router/index.html",
  "projects/automobile-showroom/index.html",
  "projects/medical-diagnosis-using-ai-main/index.html",
  "projects/ibvap/index.html",
  "projects/sentinelai/index.html",
  "projects/bill-splitter/index.html",
  "projects/cricket-legends-hub/index.html",
  "projects/airwise/index.html",
  "projects/speed-formula/index.html",
  "projects/trap-ui/index.html",
  "projects/tradejack/index.html",
  "projects/movie-buff-central/index.html",
  "projects/faculty-book-system/index.html",
];
assert.deepEqual(
  [...home.matchAll(/href="([^"]+)"\s+data-img=/g)].map((m) => m[1]),
  featured,
);
assert.deepEqual(
  [...projects.matchAll(/class="repo"[^>]*?href="\.\.\/([^"]+)"/g)]
    .slice(0, featured.length)
    .map((m) => m[1]),
  featured,
);
assert.doesNotMatch(
  home.split('id="home"')[1].split("</section>")[0],
  /NX-913|DispatchDesk|Lyra|Veda AI|AirWise|Apex|Speed Formula/,
);

for (const [, image] of home.matchAll(/data-img="([^"]+)"/g))
  assert.ok(existsSync(image), image);
const techs = [...home.matchAll(/\?tech=([^"]+)/g)];
for (let [, t] of techs)
  assert.ok(
    [...projects.matchAll(/data-tech="([^"]*)"/g)].some((m) =>
      m[1].split(" · ").includes(decodeURIComponent(t)),
    ),
    t,
  );
for (const page of [home, read("about/index.html")]) {
  assert.equal(
    new Set([...page.matchAll(/assets\/org-([a-z]+)\.png/g)].map((m) => m[1]))
      .size,
    7,
  );
}
assert.equal([...home.matchAll(/data-kit="/g)].length, 6);
const tiles = [...home.matchAll(/\?tech=([^"]+)"[^>]*data-total="(\d+)"/g)];
assert.equal(tiles.length, techs.length);
for (const [, tech, total] of tiles) {
  assert.equal(
    Number(total),
    [...projects.matchAll(/data-tech="([^"]*)"/g)].filter((m) =>
      m[1].split(" · ").includes(decodeURIComponent(tech)),
    ).length,
  );
}
let count = 0;
for (const root of [
  ".",
  "projects",
  "about",
  "nx-913",
  ...readdirSync("projects")
    .filter((k) => !k.includes("."))
    .map((k) => "projects/" + k),
]) {
  const file = resolve(root, "index.html"),
    s = read(file);
  if (root === "nx-913" || root.startsWith("projects/")) {
    assert.ok(s.includes('href="#case-study"'), file);
    const diagram = s
      .split(/<ol aria-label="(?:Architecture|User flow)">/)[1]
      ?.split("</ol>")[0];
    assert.equal(diagram?.match(/<li>/g)?.length, 4, file);
  }
  for (let [, link] of s.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (link.startsWith("http") || link.startsWith("mailto:")) continue;
    const [p, frag] = link.split("#"),
      f = p ? resolve(dirname(file), p.split("?")[0]) : file;
    assert.ok(existsSync(f), f);
    if (frag) assert.ok(read(f).includes('id="' + frag + '"'), file + link);
  }
  count++;
}
console.log(
  count +
    " pages, " +
    repos.length +
    " repositories, " +
    techs.length +
    " technology filters and " +
    cases.length +
    " assistant checks passed.",
);
assert(home.includes("https://zcal.co/ivermaviv1/30min"));
const catalog = [
  ...home.matchAll(/data-img="assets\/([^"]+)"\s+data-live="([^"]+)"/g),
];
assert.equal(catalog.length, 15);
assert.equal(new Set(catalog.map((m) => m[1])).size, 15);
for (const [i, [, shot, url]] of catalog.entries()) {
  const page = read(featured[i]);
  assert(page.includes('data-shot="' + shot + '"'), shot);
  assert(page.includes('href="' + url + '"'), url);
  assert(page.includes("assets/" + shot + '"'), shot);
}
const sitemap = read("sitemap.xml");
for (const [, url] of sitemap.matchAll(/<loc>(.*?)<\/loc>/g)) {
  const page = read(url.replace("https://vivekverma.dev/", "") + "index.html");
  const schema = JSON.parse(
    page.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1],
  );
  assert.equal(schema.url, url);
  assert(page.includes('href="' + url + '"'));
  assert(page.includes('name="twitter:card"'));
  assert(!page.split("</header>")[0].includes("<ellipse"));
}
