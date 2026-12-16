try {
  if (sessionStorage.getItem("still") === "1")
    document.documentElement.classList.add("still");
} catch {}
const $ = (selector) => document.querySelector(selector);
const all = (selector) => Array.from(document.querySelectorAll(selector));
const menu = $("#menu"),
  nav = $("nav");
function toggleMenu(open) {
  nav.classList.toggle("show", open);
  menu.setAttribute("aria-expanded", open);
}
menu.onclick = () => toggleMenu(!nav.classList.contains("show"));
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target)) toggleMenu(false);
});
const anchors = all("nav a,.tools a");
const sections = anchors.map((a) => document.getElementById(a.hash.slice(1)));
function active() {
  let index = sections.findLastIndex(
    (s) => s && s.getBoundingClientRect().top < innerHeight * 0.36,
  );
  anchors.forEach((a, i) => a.classList.toggle("active", i === index));
}
addEventListener("scroll", active, { passive: true });
active();
const timeLabels = all("#clock, .location time, .contactClock");
if (timeLabels.length) {
  const ist = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  let timer;
  function tick() {
    clearTimeout(timer);
    const now = new Date();
    const stamp = ist.format(now) + " IST";
    timeLabels.forEach((label) => (label.textContent = stamp));
    if (!document.hidden)
      timer = setTimeout(tick, 1000 - now.getMilliseconds());
  }
  tick();
  document.addEventListener("visibilitychange", tick);
  addEventListener("pageshow", tick);
}
const quick = $("#quick"),
  detail = $("#detail"),
  query = $("#quick input"),
  results = $("#quick div");
all("dialog").forEach((d) => {
  d.querySelector(".close").onclick = () => d.close();
  d.onclick = (e) => {
    if (e.target === d) {
      const r = d.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        d.close();
    }
  };
});
const commands = anchors.map((a) => [a.textContent.trim(), () => a.click()]);
if ($(".outline[download]"))
  commands.push(["Download resume", () => $(".outline[download]").click()]);
function filter() {
  results.replaceChildren();
  for (const [title, run] of commands) {
    if (
      !title
        .toLowerCase()
        .replace(/[ -]/g, "")
        .includes(query.value.trim().toLowerCase().replace(/[ -]/g, ""))
    )
      continue;
    let option = document.createElement("button");
    option.textContent = title;
    option.onclick = () => {
      quick.close();
      run();
    };
    results.append(option);
  }
  if (!results.childElementCount)
    results.textContent = "No matches. Try “work” or “about”.";
}
query.oninput = filter;
quick.onkeydown = (e) => {
  const options = [query, ...results.children],
    idx = options.indexOf(e.target);
  if (e.key === "Enter" && idx === 0) {
    e.preventDefault();
    results.firstElementChild?.click();
  }
  if (idx >= 0 && ["ArrowUp", "ArrowDown"].includes(e.key)) {
    e.preventDefault();
    options[
      (idx + (e.key === "ArrowUp" ? -1 : 1) + options.length) % options.length
    ].focus();
  }
};
$("#search").onclick = () => {
  query.value = "";
  filter();
  quick.showModal();
  query.focus();
};
addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    detail.close();
    $("#search").click();
  }
  if (e.key === "Escape") toggleMenu(false);
});
function openHash() {
  const el = document.getElementById(location.hash.slice(1));
  if (el?.matches("details")) el.open = true;
}
addEventListener("hashchange", openHash);
openHash();
const form = $("#contact-form");
if (form) {
  const copy = $("#copy"),
    email = $(".email a").textContent;
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(email);
      copy.nextElementSibling.textContent = "Copied";
    } catch {
      copy.nextElementSibling.textContent = "Select the address to copy it.";
    }
    setTimeout(() => (copy.nextElementSibling.textContent = ""), 3000);
  };
  const { topic, sender, message } = form.elements;
  topic.onchange = () => {
    $("#scope").hidden = topic.selectedIndex !== 0;
    if (topic.selectedIndex !== 0 && message.value === message.dataset.draft)
      message.value = "";
    message.placeholder = [
      "What are you building, and when do you need it?",
      "Tell me about the team, role and location.",
      "Tell me about your idea or event.",
    ][topic.selectedIndex];
  };
  all("[data-service]").forEach(
    (a) =>
      (a.onclick = () => {
        topic.selectedIndex = 0;
        topic.onchange();
        message.placeholder = "What do you need help with?";
        if (!message.value.trim() || message.value === message.dataset.draft) {
          message.value = message.dataset.draft =
            "I’d like to discuss " + a.dataset.service + ". ";
        }
      }),
  );
  message.oninput = () => message.setCustomValidity("");
  const status = $("#contactResult"),
    preferred = form.elements.preferred;
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  let meeting = false;
  function clearDraft() {
    status.replaceChildren();
    preferred.setCustomValidity("");
  }
  function selectMode(book) {
    meeting = book;
    clearDraft();
    $("#calendar").hidden = !book;
    preferred.disabled = !book;
    $("#zone").textContent = "Timezone · " + zone;
    $("#bookTab").setAttribute("aria-pressed", String(book));
    $("#writeTab").setAttribute("aria-pressed", String(!book));
    topic.onchange();
    $("#scope").hidden = book || topic.selectedIndex !== 0;
    if (book) message.placeholder = "What would you like to discuss?";
  }
  form.addEventListener("input", clearDraft);
  $("#writeTab").onclick = () => selectMode(false);
  $("#bookTab").onclick = () => selectMode(true);
  topic.addEventListener("change", () => {
    if (meeting) $("#scope").hidden = true;
  });
  all("[data-service]").forEach((a) =>
    a.addEventListener("click", () => selectMode(false)),
  );
  form.onsubmit = (e) => {
    e.preventDefault();
    if (!message.value.trim()) {
      message.setCustomValidity("Please enter your message.");
      message.reportValidity();
      return;
    }
    const date = new Date(preferred.value);
    if (meeting && !(date.getTime() > Date.now())) {
      preferred.setCustomValidity("Choose a future date and time.");
      preferred.reportValidity();
      return;
    }
    const subject =
      (meeting ? "Meeting request · " : "Portfolio · ") + topic.value;
    const body = [
      "Hi Vivek,",
      meeting
        ? "Could we schedule a 30-minute call?\nPreferred time: " +
          date.toLocaleString("en-GB", {
            dateStyle: "full",
            timeStyle: "short",
          }) +
          " (" +
          zone +
          ")\nUTC: " +
          date.toISOString()
        : "",
      message.value.trim(),
      !meeting && !topic.selectedIndex
        ? "Timeline: " +
          form.elements.timeline.value +
          (form.elements.budget.value.trim()
            ? "\nBudget: " + form.elements.budget.value.trim()
            : "")
        : "",
      sender.value.trim() + "\n" + form.elements.email.value.trim(),
    ]
      .filter(Boolean)
      .join("\n\n");
    status.textContent =
      "Press Send in your email app to finish. " +
      (meeting ? "Your call is pending my reply. " : "");
    const copyText = document.createElement("button");
    copyText.type = "button";
    copyText.textContent = "Copy request";
    copyText.onclick = async () => {
      try {
        await navigator.clipboard.writeText(subject + "\n\n" + body);
        copyText.textContent = "Copied";
      } catch {
        const field = document.createElement("textarea");
        field.value = body;
        field.readOnly = true;
        status.append(field);
        field.select();
      }
    };
    status.append(copyText);
    if (e.submitter?.id === "mailApp")
      location.href =
        "mailto:" +
        email +
        "?subject=" +
        encodeURIComponent(subject) +
        "&body=" +
        encodeURIComponent(body);
    else
      window.open(
        "https://mail.google.com/mail/?" +
          new URLSearchParams({
            view: "cm",
            fs: "1",
            to: email,
            su: subject,
            body,
          }),
        "_blank",
        "noopener,noreferrer",
      );
  };
}

const paths = {
  IBVAP: "projects/ibvap/index.html",
  MediAI: "projects/medical-diagnosis-using-ai-main/index.html",
  "NX-913": "nx-913/index.html",
  "Speed Formula": "projects/speed-formula/index.html",
  "Veda AI": "projects/veda-ai/index.html",
  Lyra: "projects/lyra/index.html",
  DispatchDesk: "projects/dispatchdesk-sales-inbox-router/index.html",
  "Bill Splitter": "projects/bill-splitter/index.html",
  AirWise: "projects/airwise/index.html",
  "Cricket Legends Hub": "projects/cricket-legends-hub/index.html",
  "Movie Buff Central": "projects/movie-buff-central/index.html",
  Libra: "projects/faculty-book-system/index.html",
  Lumina: "projects/lumina/index.html",
  "TradeJack AI": "projects/tradejack/index.html",
  "Apex Luxury Automobiles": "projects/automobile-showroom/index.html",
  "TRAP UI": "projects/trap-ui/index.html",
  SentinelAI: "projects/sentinelai/index.html",
  "Library Management System": "projects/library-management-system/index.html",
  "Multi-Disease Prediction":
    "projects/medical-diagnosis-using-ai-main/index.html",
  "Multivendor Store": "projects/ecommerce-multivendor/index.html",
};
const base = document.body.dataset.root;
commands.push([
  "Automobile Showroom",
  () => (location.href = base + paths["Apex Luxury Automobiles"]),
]);
for (const [name, url] of Object.entries(paths))
  commands.push([name, () => (location.href = base + url)]);
commands.push(
  ["All projects", () => (location.href = base + "projects/index.html")],
  ["Ask AI", () => $("[data-chat]").click()],
);
all("[data-shot]").forEach(
  (b) =>
    (b.onclick = () => {
      const img = $("#detail img");
      img.src = base + "assets/" + b.dataset.shot;
      img.alt = b.querySelector("img").alt;
      detail.showModal();
      detail.scrollTop = 0;
    }),
);
all(".tabs button").forEach(
  (btn, n) =>
    (btn.onclick = () => {
      all(".tabs button").forEach((b) =>
        b.setAttribute("aria-pressed", b === btn),
      );
      all(".job").forEach((j) => (j.hidden = Number(j.dataset.group) !== n));
    }),
);
const find = $("#find"),
  category = $("#category");
if (find) {
  function apply() {
    let count = 0;
    for (const a of all(".repo")) {
      const keyword = find.value
        .trim()
        .toLowerCase()
        .replace(/automobile[ -]?showroom/g, "automobile-showroom")
        .replace(/dispatch desk/g, "dispatchdesk");
      const matches =
        keyword === selectedTech.toLowerCase() && keyword
          ? a.dataset.tech.toLowerCase().split(" · ").includes(keyword)
          : (a.dataset.tech + " " + a.dataset.key + " " + a.textContent)
              .toLowerCase()
              .includes(keyword);
      const keep =
        (!category.selectedIndex || category.value === a.dataset.cat) &&
        matches;
      a.hidden = !keep;
      if (keep) count++;
    }
    $("output").textContent = count
      ? count + " result" + (count === 1 ? "" : "s")
      : "No matches. Try another filter.";
  }
  const selectedTech = new URLSearchParams(location.search).get("tech") || "";
  find.value =
    selectedTech || new URLSearchParams(location.search).get("q") || "";
  find.oninput = category.onchange = apply;
  apply();
}
const chat = $("#chat"),
  log = $(".log"),
  ask = $("#ask"),
  input = $("#ask input"),
  send = $("#ask button"),
  mode = $("#mode");
const globe = document.createElement("div");
globe.className = "aiGlobe";
globe.setAttribute("aria-hidden", "true");
for (let i = 0; i < 18; i++) {
  const ring = document.createElement("i");
  ring.style.setProperty("--longitude", i * 10 + "deg");
  globe.append(ring);
}
$(".welcome").prepend(globe);
$(".welcome h3").textContent = "Ask me about Vivek";
$(".welcome p").textContent =
  "Explore his experience, team services and 30 public repositories.";
let previous = "",
  pending;
function append(text, css) {
  const el = document.createElement("div");
  el.className = css;
  el.textContent = text;
  log.append(el);
  log.scrollTop = log.scrollHeight;
  return el;
}
async function checkModel() {
  let label = "Source search · Start the local server for AI";
  if (location.protocol.startsWith("http")) {
    try {
      const r = await fetch(base + "api/status", { cache: "no-store" });
      const { state } = await r.json();
      if (state === "ready") label = "Local AI ready · 30 public repositories";
      if (state === "loading") label = "AI loading · Source search available";
    } catch {}
  }
  if (!pending && !previous) mode.textContent = label;
}
async function respond(q) {
  q = q.trim();
  if (!q || pending) return;
  $(".welcome").hidden = true;
  const found = retrieve(q, previous);
  append(q, "bubble me");
  const line = append(
    "Searching portfolio and GitHub notes…",
    "bubble reading",
  );
  input.value = "";
  send.disabled = true;
  const controller = new AbortController();
  pending = controller;
  const timer = setTimeout(() => controller.abort(), 25000);
  let result = { text: extractAnswer(found), ai: false };
  try {
    if (location.protocol.startsWith("http") && found.rows.length) {
      const r = await fetch(base + "api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ q, previous }),
        signal: controller.signal,
      });
      if (r.ok && r.headers.get("content-type")?.includes("application/json"))
        result = await r.json();
    }
  } catch {}
  clearTimeout(timer);
  if (pending !== controller) return;
  previous = found.subject;
  line.classList.remove("reading");
  line.textContent = result.text;
  const refs = append("", "refs");
  const seen = new Set();
  for (let d of found.rows) {
    if (seen.has(d.url)) continue;
    seen.add(d.url);
    const a = document.createElement("a");
    a.textContent =
      d.title + (d.url.endsWith("#readme") ? " README" : "") + " ↗";
    a.href = d.url.startsWith("https://") ? d.url : base + d.url;
    a.target = "_blank";
    a.rel = "noopener";
    refs.append(a);
  }
  if (found.subject && paths[found.subject]) {
    const a = document.createElement("a");
    a.href = base + paths[found.subject];
    a.textContent = "View project →";
    refs.append(a);
  }
  if (found.rows[0]?.title === "Contact Vivek") {
    const a = document.createElement("a");
    a.href = base + "assets/vivek-kumar-verma-resume.pdf";
    a.download = "";
    a.textContent = "Download résumé";
    refs.append(a);
  }
  mode.textContent =
    (result.ai ? "Local Qwen · AI can make mistakes" : "Source search") +
    " · No chat history saved";
  pending = null;
  send.disabled = false;
  log.scrollTop = log.scrollHeight;
}
ask.onsubmit = (e) => {
  e.preventDefault();
  respond(input.value);
};
all("[data-chat]").forEach(
  (b) =>
    (b.onclick = () => {
      chat.showModal();
      checkModel();
      input.focus();
      if (b.dataset.chat) respond(b.dataset.chat);
    }),
);
all(".suggest button").forEach(
  (b) => (b.onclick = () => respond(b.textContent)),
);
$("#clear").onclick = () => {
  pending?.abort();
  pending = null;
  previous = "";
  input.value = "";
  send.disabled = false;
  log.replaceChildren($(".welcome"));
  $(".welcome").hidden = false;
  checkModel();
  input.focus();
};
if ($("#cloud")) {
  const mobile = matchMedia("(max-width:650px)"),
    reduced = matchMedia("(prefers-reduced-motion:reduce)");
  let paused =
    reduced.matches || document.documentElement.classList.contains("still");
  const pause = $("#pause"),
    refresh = [];
  function pauseState() {
    document.documentElement.classList.toggle("still", paused);
    try {
      sessionStorage.setItem("still", paused ? "1" : "0");
    } catch {}
    pause.innerHTML = paused ? "▷ &nbsp;Motion off" : "Ⅱ &nbsp;Motion on";
    pause.setAttribute("aria-label", paused ? "Play motion" : "Pause motion");
  }
  pauseState();
  pause.onclick = () => {
    paused = !paused;
    pauseState();
    refresh.forEach((f) => f());
  };
  const moved = () => document.body.classList.toggle("past", scrollY > 60);
  moved();
  addEventListener("scroll", moved, { passive: true });
  function animate(el, draw, scale = 1.5) {
    const c = el.getContext("2d");
    let last = 0,
      w,
      h,
      inView = false,
      id,
      elapsed = 0;
    function render(now) {
      if (!inView) return;
      if (now - last >= 32) {
        elapsed += Math.min(0.06, (now - last) / 1000);
        last = now;
        draw(c, w, h, elapsed);
      }
      if (!paused) id = requestAnimationFrame(render);
    }
    function refreshFrame() {
      cancelAnimationFrame(id);
      if (inView) {
        draw(c, w, h, elapsed);
        if (!paused) id = requestAnimationFrame(render);
      }
    }
    refresh.push(refreshFrame);
    new ResizeObserver(() => {
      w = el.clientWidth;
      h = el.clientHeight;
      let d = Math.min(devicePixelRatio, scale);
      el.width = w * d;
      el.height = h * d;
      c.setTransform(d, 0, 0, d, 0, 0);
      refreshFrame();
    }).observe(el);
    new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      refreshFrame();
    }).observe(el);
    return refreshFrame;
  }
  const rnd = Math.random,
    sin = Math.sin,
    cos = Math.cos,
    tau = Math.PI * 2;
  const count = mobile.matches ? 10000 : 19000;
  const points = new Float32Array(count * 6);
  for (let i = 0; i < points.length; i += 6) {
    points[i] = tau * rnd();
    points[i + 1] = rnd() * 2 - 1;
    points[i + 2] = rnd();
    points[i + 3] = Math.pow(rnd(), 4) * 2 + 0.25;
    points[i + 4] = rnd() - 0.5;
    points[i + 5] = rnd();
  }
  let mode = 0,
    changed = -2,
    prev = 0,
    goal = 0,
    tilt = 0;
  const shapes = [
    (u, v, n, t, noise) => {
      // Flow along a fan of curved streamlines, with a falling outer edge.
      const f = (u / tau + t * 0.052) % 1,
        l = f * 1.95 - 0.95,
        k = Math.sin(Math.PI * f),
        d = v * 0.42 + 0.09 * sin(v * 12 + t * 0.6),
        bend = 0.55 + 0.28 * sin(3 * v + t * 0.53),
        theta = l * 1.78 + v * 0.24 + 0.15 * sin(2 * t + l * 3),
        r = (0.86 + d + 0.06 * noise + 0.12 * n) * (0.5 + 0.5 * k),
        drift = 0.085 * sin(11 * l + v * 3 - t * 1.2) * k,
        x = r * sin(theta) + 0.2 * l - 0.19 + drift,
        y =
          0.23 +
          l * bend -
          0.76 * k +
          0.17 * v -
          0.16 * cos(4 * v + t) * f +
          0.12 * noise * k;
      return [x, y, v * 0.68 + cos(theta) * 0.3];
    },
    (u, v, n, t, a) => {
      let r =
          0.82 +
          0.12 * sin(3 * u + v * 5 + t) +
          0.1 * sin(7 * v - t * 1.7 + 2 * u) +
          0.1 * (n - 0.5) +
          0.16 * a,
        angle = u + t * 0.21 + v * 0.32,
        x = r * cos(angle) * Math.sqrt(1 - v * v),
        z = r * sin(angle) * Math.sqrt(1 - v * v),
        y = v * 0.89 + 0.11 * sin(3 * angle + t) * n + 0.17 * x;
      return [x, y, z];
    },
    (u, v, n, t) => {
      let r = 0.28 + 0.72 * n,
        theta = u + t * (1.3 - n) * 0.87;
      return [
        r * cos(theta),
        0.48 * r * sin(theta) + v * 0.085 + 0.17 * r * cos(theta),
        r * sin(theta),
      ];
    },
    (u, v, n, t) => {
      let a = u + t * 0.23,
        r = 0.58 + 0.33 * cos(5 * u + v * 2 + t * 0.6) + v * 0.08 + 0.12 * n;
      return [r * cos(a), r * sin(a), v * 0.67];
    },
    (u, v, n, t) => [
      v * 1.1,
      0.32 * sin(v * 4 + t + cos(u) * 2) +
        cos(u * 2 + t) * 0.21 +
        (n - 0.5) * 0.11,
      sin(u),
    ],
    // A rotating wheel with a tire, spokes, hub and a shallow rim.
    (u, v, n, t) => {
      const spoke = n < 0.42,
        hub = n < 0.08;
      const r = hub
        ? 0.15 * Math.sqrt(n / 0.08)
        : spoke
          ? 0.14 + 0.63 * (v + 1) * 0.5
          : 0.84 + 0.115 * cos(v * Math.PI);
      const theta =
        (spoke && !hub
          ? (Math.floor((u * 10) / tau) * tau) / 10 +
            0.22 * r +
            0.052 * sin(81 * u)
          : u) +
        t * 0.53;
      const yaw = 0.49 + 0.21 * sin(t * 0.68),
        x = r * cos(theta),
        z = spoke ? 0.065 * cos(54 * u) : 0.18 * sin(v * Math.PI);
      return [
        x * cos(yaw) + z * sin(yaw),
        r * sin(theta),
        z * cos(yaw) - x * sin(yaw),
      ];
    },
    // Racing lines wrap a continuously twisting figure eight.
    (u, v, n, t) => {
      const a = u + t * 0.49,
        radius = 0.095 * Math.sqrt(n),
        twist = v * Math.PI + 3 * a + t;
      return [
        1.08 * cos(a) + radius * cos(twist),
        0.54 * sin(2 * a) + radius * sin(twist),
        0.57 * sin(a) + radius * cos(twist),
      ];
    },
  ];
  let cycleTime = 0,
    lastTick = 0;

  const redraw = animate($("#cloud"), (c, w, h, t) => {
    const dt = t - lastTick;
    lastTick = t;
    if (
      !paused &&
      !document.hidden &&
      !$("dialog[open]") &&
      !nav.classList.contains("show")
    ) {
      cycleTime += dt;
      if (cycleTime >= 6) selectScene((mode + 1) % shapes.length);
    }
    const sm = mobile.matches,
      cx = w * 0.5,
      cy = h * (sm ? 0.432 : 0.543),
      s = Math.min(w * (sm ? 0.31 : 0.145), h * (sm ? 0.2 : 0.215));
    c.clearRect(0, 0, w, h);
    tilt += (goal - tilt) * 0.06;
    const a = cos(tilt),
      b = sin(tilt),
      mix = paused
        ? 1
        : Math.min(1, (performance.now() / 1000 - changed) * 1.1);
    c.globalCompositeOperation = "lighter";
    function halo(x, y, r, opacity, sy = 1) {
      c.save();
      c.translate(x, y);
      c.scale(1, sy);
      let g = c.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, "rgba(199,224,255," + opacity + ")");
      g.addColorStop(0.5, "rgba(139,179,231," + opacity * 0.42 + ")");
      g.addColorStop(1, "rgba(110,155,220,0)");
      c.fillStyle = g;
      c.fillRect(-r, -r, 2 * r, 2 * r);
      c.restore();
    }
    halo(cx, cy, s * 1.85, 0.26);
    halo(cx - s * 0.18, cy - s * 0.45, s * 1.35, 0.26);
    halo(cx, h * 0.837, s * 1.4, 0.15, 0.16);
    c.fillStyle = "#d7e8ff";
    for (let y = 0; y < 19; y++)
      for (let x = -24; x <= 24; x++) {
        const f = y / 19;
        c.globalAlpha =
          0.12 + 0.39 * (sin(x * 0.45 + t) * cos(y * 0.33 + t) + 1) * 0.5;
        c.fillRect(
          cx + x * (sm ? w * 1.6 : w) * (0.0097 - f * 0.004),
          h * (0.194 + 0.161 * f),
          1.6,
          1.15,
        );
      }
    for (let j = 0; j < count * 6; j += 6) {
      const u = points[j],
        v = points[j + 1],
        n = points[j + 2],
        radius = points[j + 3],
        noise = points[j + 4],
        fade = points[j + 5];
      let [x, y, z] = shapes[mode](u, v, n, t, noise);
      if (mix < 1) {
        let old = shapes[prev](u, v, n, t, noise),
          e = mix * mix * (3 - 2 * mix);
        x = old[0] * (1 - e) + x * e + noise * sin(mix * Math.PI);
        y = old[1] * (1 - e) + y * e;
        z = old[2] * (1 - e) + z * e;
      }
      let X = cx + s * (x * a + z * b),
        Y = cy + s * (y - 0.12 * (z * a - x * b)),
        q = radius * Math.min(1.25, s / 138);
      if (fade < 0.065) {
        Y += s * ((t * 0.32 + u) % 1) * 0.65;
        X += noise * s * 0.32;
      }
      c.globalAlpha = Math.min(
        0.94,
        (0.17 + 0.76 * n) *
          (0.64 - 0.45 * y) *
          (0.74 + sin(u + t) * 0.22 + 0.15 * z),
      );
      c.fillRect(X, Y, q, q);
      if (fade > 0.83) {
        c.globalAlpha = 0.07;
        c.fillRect(
          X + sin(u * 3 + t) * 7,
          h * 0.81 + (h * 0.81 - Y) * 0.45,
          q * 2,
          q * 0.75,
        );
      }
      if (fade < 0.014) {
        c.globalAlpha = 0.038;
        c.fillRect(X, Y, 1, (0.1 + 0.9 * n) * ((sm ? 0.63 : 0.74) * h - Y));
      }
    }
    c.globalAlpha = 1;
    if (mode === 0)
      for (let j = 0; j < 34; j++) {
        let a = j * 0.0294,
          xx = cx + s * (a * 1.45 - 0.82),
          yy = cy + s * (-0.48 - 0.18 * sin(a * 3 + t) + a * 0.41);
        halo(xx, yy, s * 0.27, 0.061);
      }
    if (!sm) {
      c.fillStyle = "#e2eeff";
      for (let i = 0; i < 160; i++) {
        let x = cx + points[i * 6 + 1] * s * 0.78,
          y = h * 0.29 + ((points[i * 6 + 2] + t * 0.18) % 1) * h * 0.2;
        c.globalAlpha = points[i * 6 + 5] * 0.42;
        c.fillRect(x, y, 0.65, 1 + points[i * 6 + 3] * 6);
      }
    }
    c.globalAlpha = 1;
    // Illuminated filaments, projector dust and echoes on the wet floor.
    if (mode === 0 || (prev === 0 && mix < 1)) {
      const strength = mode === 0 ? mix : 1 - mix;
      for (let k = 0; k < 54; k++) {
        const v = sin(71 * k) * 0.9,
          n = 0.5 + 0.38 * sin(k * 32);
        c.beginPath();
        for (let j = 0; j <= 62; j++) {
          const u = tau * (((j * 0.0158 + 0.001 - t * 0.052) % 1) + 1);
          const [x, y, z] = shapes[0](u, v, n, t, 0.15 * sin(j * 0.5 + k + t));
          c.lineTo(
            cx + s * (x * a + z * b),
            cy + s * (y - 0.12 * (z * a - x * b)),
          );
        }
        c.strokeStyle = "#dfedff";
        c.lineWidth = 0.55;
        c.globalAlpha = strength * (0.065 + 0.065 * sin(2 * t + k));
        c.stroke();
      }
    }
    c.globalAlpha = 1;
    for (let k = 0; k < 8; k++) {
      const p = (t * 0.39 + k * 0.125) % 1,
        depth = 0.815 + 0.041 * p;
      c.beginPath();
      c.ellipse(
        cx + s * 0.44 * sin(k * 43),
        h * depth,
        s * p * 0.32,
        s * p * 0.026,
        0,
        0,
        tau,
      );
      c.strokeStyle = "rgba(192,223,255," + 0.24 * (1 - p) + ")";
      c.lineWidth = 0.8;
      c.stroke();
    }
    for (let k = 0; k < 180; k++) {
      const x = points[k * 6 + 2] * w + 9 * sin(t + k),
        y = (points[k * 6 + 5] * h + t * (5 + points[k * 6 + 3] * 6)) % h;
      c.globalAlpha = 0.13 + 0.13 * sin(k + t);
      c.fillRect(x, y, 1, 1.6);
    }
    c.globalAlpha = 1;
    if (mix < 1) halo(cx, cy, s * (1 + mix), 0.32 * sin(Math.PI * mix));

    c.globalCompositeOperation = "source-over";
  });
  $("#home").onpointermove = (e) => {
    if (paused) return;
    goal = (e.clientX / innerWidth - 0.5) * 1.4;
    $("#architecture").style.setProperty("--dx", -goal * 9 + "px");
  };
  function selectScene(i) {
    cycleTime = 0;
    prev = mode;
    mode = i;
    changed = performance.now() / 1000;
    if (paused) redraw();
  }
  const cloud = $("#cloud");
  let origin;
  cloud.addEventListener("pointerdown", (e) => (origin = e.clientX));
  cloud.addEventListener("pointerup", (e) => {
    if (origin == null) return;
    const delta = e.clientX - origin;
    origin = null;
    if (Math.abs(delta) > 40)
      selectScene(
        (mode + (delta < 0 ? 1 : -1) + shapes.length) % shapes.length,
      );
  });
  cloud.onpointercancel = () => (origin = null);
  const listings = all(".catalog a"),
    screen = $(".projection"),
    label = $(".caption span");
  function project(item) {
    if (item.hasAttribute("aria-current")) return;
    listings.forEach((a) => a.removeAttribute("aria-current"));
    item.setAttribute("aria-current", "true");
    const image = new Image();
    image.alt = label.textContent = item.lastChild.textContent.trim();
    screen.href = $(".caption a").href = item.href;
    $(".caption .visit").href = item.dataset.live;
    image.src = item.dataset.img;
    screen.replaceChildren(image);
    if (!paused)
      image.animate(
        [
          { clipPath: "inset(0 0 100% 0)", filter: "brightness(2)" },
          { clipPath: "inset(0)", filter: "brightness(1)" },
        ],
        { duration: 440, easing: "ease-out" },
      );
  }
  listings[0].setAttribute("aria-current", "true");
  listings.forEach((item) => {
    item.onmouseenter = () => {
      if (matchMedia("(hover:hover) and (min-width:651px)").matches)
        project(item);
    };
    item.onfocus = () => project(item);
    item.onclick = (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.detail === 0) return;
      e.preventDefault();
      project(item);
    };
  });
}
const reveals = new IntersectionObserver(
  (entries) => {
    for (const e of entries)
      if (e.isIntersecting) {
        reveals.unobserve(e.target);
        if (
          !document.documentElement.classList.contains("still") &&
          !matchMedia("(prefers-reduced-motion:reduce)").matches
        )
          e.target.animate(
            [
              { opacity: 0, transform: "translateY(25px)" },
              { opacity: 1, transform: "translateY(0)" },
            ],
            { duration: 630, easing: "cubic-bezier(.2,.7,.2,1)" },
          );
      }
  },
  { threshold: 0.03 },
);
all(
  ".block h2,.cards article,.stack>div,.job,.projection,.realphoto,.story,.repo",
).forEach((el) => reveals.observe(el));
all(".cards article,.repo").forEach(
  (el) =>
    (el.onpointermove = (e) => {
      if (
        document.documentElement.classList.contains("still") ||
        matchMedia("(prefers-reduced-motion:reduce)").matches
      )
        return;
      const r = el.getBoundingClientRect();
      el.style.setProperty(
        "--spot",
        e.clientX - r.left + "px " + (e.clientY - r.top) + "px",
      );
    }),
);

const serviceFilters = $(".serviceFilters");
if (serviceFilters) {
  const categories = all(".serviceFilters button"),
    offers = all(".offering");
  const choose = (selected, animate) => {
    categories.forEach((b) => b.setAttribute("aria-pressed", b === selected));
    offers.forEach((el, i) => {
      el.hidden = el.dataset.collection !== selected.dataset.category;
      if (
        !el.hidden &&
        animate &&
        !document.documentElement.classList.contains("still") &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        el.animate(
          [
            { opacity: 0, transform: "translateY(12px)" },
            { opacity: 1, transform: "translateY(0)" },
          ],
          {
            duration: 360,
            delay: (i % 3) * 55,
            fill: "backwards",
            easing: "ease-out",
          },
        );
    });
  };
  categories.forEach(
    (b) =>
      (b.onclick = () => {
        if (b.getAttribute("aria-pressed") !== "true") choose(b, true);
      }),
  );
  choose(categories[0], false);
  serviceFilters.hidden = false;
  const visible = new IntersectionObserver(([entry]) => {
    for (const el of offers)
      for (const a of el.getAnimations({ subtree: true }))
        if (a.animationName) entry.isIntersecting ? a.play() : a.pause();
  });
  visible.observe($("#services"));
}

// Track the visitor's reading position along the experience timeline.
const career = $(".timeline");
const motionOK = () =>
  !document.documentElement.classList.contains("still") &&
  !matchMedia("(prefers-reduced-motion: reduce)").matches;
if (career) {
  const jobs = all(".job");
  function progress() {
    const bounds = career.getBoundingClientRect();
    const fraction = motionOK()
      ? Math.max(
          0,
          Math.min(
            1,
            (innerHeight * 0.68 - bounds.top) / Math.max(1, bounds.height),
          ),
        )
      : 1;
    career.style.setProperty("--read", fraction);
  }
  let frame = 0;
  const update = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(progress);
  };
  new ResizeObserver(update).observe(career);
  addEventListener("scroll", update, { passive: true });
  addEventListener("resize", update);
  const observer = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries)
      if (isIntersecting) {
        if (motionOK())
          target.animate(
            [
              { opacity: 0.1, transform: "translateY(16px)" },
              { opacity: 1, transform: "none" },
            ],
            { duration: 470, easing: "ease-out" },
          );
        observer.unobserve(target);
      }
  });
  jobs.forEach((job) => observer.observe(job));
  all("#experience .tabs button").forEach((b) =>
    b.addEventListener("click", () => {
      jobs.filter((j) => !j.hidden).forEach((j) => observer.observe(j));
      update();
    }),
  );
  progress();
}

const kit = $(".kitLayout");
if (kit) {
  const categories = all(".kitFilters button"),
    tiles = all(".kitTiles .tech"),
    panel = $(".kitDisplay"),
    medal = $(".medal");
  const swap = (tile, animate = true) => {
    tiles.forEach((t) => t.setAttribute("aria-current", String(t === tile)));
    const icon = tile.querySelector("img"),
      name = tile.textContent.trim();
    medal.replaceChildren(
      ...Array.from({ length: 6 }, (_, i) => {
        const layer = icon.cloneNode();
        layer.style.transform = "translateZ(" + i * 1.5 + "px)";
        return layer;
      }),
    );
    $(".kitInfo h3").textContent = name;
    const list = $(".examples");
    list.replaceChildren(
      ...Array.from(tile.nextElementSibling.content.querySelectorAll("a"))
        .slice(0, 3)
        .map((el) => el.cloneNode(true)),
    );
    const link = $(".kitAll");
    link.href = tile.href;
    link.textContent =
      tile.dataset.total +
      (tile.dataset.total === "1" ? " project" : " projects") +
      " in library ↗";
    if (animate && motionOK()) {
      $(".hologram").animate(
        [
          { transform: "scale(.72)", opacity: 0.2 },
          { transform: "scale(1)", opacity: 1 },
        ],
        { duration: 430, easing: "ease-out" },
      );
      $(".kitInfo").animate(
        [
          { transform: "translateY(8px)", opacity: 0 },
          { transform: "none", opacity: 1 },
        ],
        { duration: 350 },
      );
    }
  };
  function selectCategory(button, animate = true) {
    categories.forEach((b) =>
      b.setAttribute("aria-pressed", String(button === b)),
    );
    tiles.forEach((t) => (t.hidden = t.dataset.set !== button.dataset.kit));
    swap(
      tiles.find((t) => !t.hidden),
      animate,
    );
  }
  categories.forEach((b) => (b.onclick = () => selectCategory(b)));
  tiles.forEach(
    (tile) =>
      (tile.onclick = (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        swap(tile);
      }),
  );
  $(".kitFilters").hidden = false;
  panel.hidden = false;
  selectCategory(categories[0], false);
  new IntersectionObserver(([entry]) =>
    panel.classList.toggle("inFrame", entry.isIntersecting),
  ).observe(panel);
}
