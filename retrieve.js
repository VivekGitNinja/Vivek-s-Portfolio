// The browser and local inference server use the same public evidence index.
(() => {
  const data = globalThis.portfolioSources;
  const norm = (s) =>
    s
      .toLowerCase()
      .replace(
        /\b(?:apex(?! luxury)|automobiles? ?showroom|car showroom)\b/g,
        "automobile showroom",
      )
      .replace(/nx[ -]?913/g, "nx913")
      .replace(/node\.js/g, "nodejs")
      .replace(/next\.js/g, "nextjs")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  const stop = new Set(
    "i a an does do about what is of me by this that the with use used uses his him her he it my tell know can how which who and for show all work works did where on in at to you your has have was are was some details more vivek kumar verma give please ka ke ki hai kya".split(
      " ",
    ),
  );
  const tokens = (s) => [
    ...new Set(
      norm(s)
        .split(" ")
        .filter((t) => t.length > 1 && !stop.has(t))
        .map((t) => t.replace(/s$/, "").replace(/^node$/, "nodej")),
    ),
  ];
  const docs = data.map((d, i) => ({
    ...d,
    i,
    terms: tokens(d.text + " " + d.title + " " + d.tags),
    key: norm(d.title),
    repo: d.url.startsWith("https://"),
    readme: d.url.endsWith("#readme"),
  }));
  const weights = new Map();
  for (let d of docs)
    for (let word of d.terms) weights.set(word, (weights.get(word) || 0) + 1);
  const intent = [
    [
      /\b(hire|hiring|e ?mail|contact|reach|rate|cost|budget|price|charge|pricing|available|availability|resume|freelance|get in touch)\b/,
      2,
    ],
    [
      /\b(education|college|studying|study|graduat\w*|degree|university|b tech)\b/,
      1,
    ],
    [/\b(certifications?|certified|credentials)\b/, 24],
    [/\b(community|leadership|volunteer\w*|gdg)\b/, 25],
    [/\b(services?|offerings?|offer|agency|team)\b/, 5],
    [
      /\b(experience|worked|employ\w*|career|internships?|companies|jobs|roles?)\b/,
      4,
    ],
    [/\b(stack|skills?|languages?|technologies|expertise|tools)\b/, 3],
    [/\b(projects?|repos?|repositories|github|portfolio)\b/, 6],
    [
      /\b(intro\w*|bio|profile|based|location|live|lives|from|kaun|background|summary)\b|^(hi|hey|hello|anything|about|who are you|who (made|built|created) this portfolio|who is (he|vivek.*|this)|tell me about (yourself|him|vivek.*)|vivek( kumar verma)?|what does (vivek|he) do|where is vivek)$/,
      0,
    ],
  ];
  globalThis.retrieve = (question, previous = "") => {
    const q = norm(question),
      words = tokens(q);
    const names = docs
      .filter((d) => d.repo && !d.readme)
      .sort((a, b) => b.key.length - a.key.length);
    const matches = (s, k) => (" " + s + " ").includes(" " + k + " ");
    const projects = names.filter(
      (d) =>
        (d.title !== "Portfolio" ||
          q === "tell me about portfolio" ||
          q === "portfolio repository") &&
        (d.title !== "NX-913 website" || q.includes("website")) &&
        ((d.title === "Multi-Disease Prediction" &&
          /\bmedical(?: diagnosis| project| ai)?\b/.test(q)) ||
          (d.title === "DispatchDesk" && matches(q, "dispatch desk")) ||
          matches(q, d.key) ||
          matches(q, norm(d.tags.split(" ")[0]))),
    );
    let chosen = [...new Set(projects.map((d) => d.title))];
    if (
      !chosen.length &&
      previous &&
      (/\b(it|its|that project|this app|that app|this project|its stack)\b/.test(
        q,
      ) ||
        /^(and |what about )?(tech stack|features|architecture|more|details|tell me more|what else|aur batao|what (tech )?stack did (he|vivek) use|what technologies did he use)$/.test(
          q,
        ))
    )
      chosen = [previous];
    const topic = docs
      .slice(7, 26)
      .find(
        (d) =>
          matches(q, d.key) ||
          (matches(q, d.key.split(" ")[0]) && d.key.split(" ")[0].length > 5),
      );
    const pick = intent.find(([re]) => re.test(q))?.[1];
    const tech =
      /\b(ai|python|typescript|swift|java|javascript|macos|react|nextjs|nodejs|redis|gemini|mongodb|rag|machine learning|docker|fastapi|css|sql)\b/.exec(
        q,
      )?.[0];
    const results = (rows, subject = "") => ({
      rows: [...new Set(rows)].slice(0, 5).map((d) => data[d.i]),
      subject,
    });
    if (
      /\b(salary|gpa|cgpa|private|phone|birthday|age|whatsapp|married|religion|family|height|weight|dob|net worth|password|home address)\b/.test(
        q,
      )
    )
      return results([]);
    if (!chosen.length) {
      if (
        /^(anything|hi|hello|hey|about|who are you|who (made|built|created) this portfolio|vivek kya karta hai)$/.test(
          q,
        )
      )
        return results([docs[0]]);
      if (/what (has he|has vivek|have you) (built|made)|kya banaya/.test(q))
        return results([docs[6]]);
      if (/why.*hire|fit for|recommend vivek/.test(q))
        return results([docs[0], docs[4], docs[6], docs[2]]);
      if (
        /linkedin|leetcode|social|github (profile|handle|username)|his github$/.test(
          q,
        )
      )
        return results([docs[23]]);
      if (/where.*work|current role|current job|employer/.test(q))
        return results([docs[0], docs[7]]);
      if (
        /about (him|yourself)|who s vivek|vivek ke baare|vivek kon|^vivek verma$/.test(
          q,
        )
      )
        return results([docs[0]]);
      if (/databases?|programming language/.test(q)) return results([docs[3]]);
      if (topic && !tech) return results([topic]);
      if (tech && pick !== 5 && pick !== 2) {
        const rows = docs.filter(
          (d) =>
            d.repo &&
            !d.readme &&
            (matches(norm(d.text + " " + d.tags), tech) ||
              (tech === "ai" && /Gemini/.test(d.text))),
        );
        if (rows.length) return results(rows);
      }
      if (pick !== undefined && !(tech && pick === 6))
        return results([docs[pick]]);
    }
    if (
      chosen.length === 1 &&
      chosen[0] === "NX-913" &&
      /^(how does nx913 work|what is nx913|tell me about nx913)$/.test(q)
    )
      return results([names.find((d) => d.title === "NX-913")], "NX-913");
    const ranked = docs
      .filter((d) => !chosen.length || chosen.includes(d.title))
      .map((d) => {
        let score = 0;
        for (let word of words)
          if (d.terms.includes(word))
            score +=
              Math.log(1 + docs.length / (weights.get(word) || 1)) *
              (d.key.includes(word) ? 2 : 1);
        return { d, score: score * (d.readme ? 0.81 : 1) };
      })
      .filter((o) => o.score > 1.45)
      .sort((a, b) => b.score - a.score);
    if (chosen.length) {
      const main = chosen
        .map((c) => docs.find((d) => d.title === c))
        .filter(Boolean);
      return results(
        [...main, ...ranked.filter((o) => o.d.readme).map((o) => o.d)].slice(
          0,
          3,
        ),
        chosen[0],
      );
    }
    if (!ranked.length || ranked[0].score < 2.3) return results([]);
    const first = ranked[0].d;
    return results(
      [
        first,
        ...ranked.filter((o) => o.d.title === first.title).map((o) => o.d),
      ].slice(0, 2),
      first.repo ? first.title : "",
    );
  };
  globalThis.extractAnswer = ({ rows }) => {
    if (!rows.length)
      return "I couldn’t find that in Vivek’s portfolio or public project notes. Try a project name, a skill or a question about hiring.";
    if (new Set(rows.map((d) => d.title)).size > 1)
      return rows
        .map((d) => d.title + " — " + d.text.split(". ")[0] + ".")
        .join("\n\n");
    return rows[0].text + (rows[1] ? "\n\n" + rows[1].text : "");
  };
})();
