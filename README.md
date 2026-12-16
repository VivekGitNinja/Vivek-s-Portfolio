# Vivek Kumar Verma · Portfolio

This copy runs on the local machine. No GitHub write or deployment is required. The prepared Mac folder includes the model and native runtime. Double-click Start-local.command to restart it when needed, then visit http://127.0.0.1:4173/. Stop it with Ctrl+C in the server terminal.

## Running the portable source ZIP

The source archive excludes node_modules and the 1.12 GB model. With Node.js 22 or newer installed, run these commands from the unzipped portfolio folder.

```sh
npm ci
node download-model.mjs
npm start
```

The downloader fetches [Qwen2.5 1.5B Instruct Q4_K_M](https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct-GGUF) and checks SHA-256. Re-run it to resume an interrupted transfer. For a CPU-only build, install CMake and a C++ toolchain and run `CPU_ONLY=1 npm start`. Use `PORT` to choose another localhost port. Run `npm test` to validate page links, technology filters and retrieval.

## Ask AI

The snapshot covers all 30 repositories public on [VivekGitNinja](https://github.com/VivekGitNinja) when the index was built, including supporting materials, forks and empty entries. The 219 source records combine personal profile facts, project summaries and selected sections of public READMEs. They do not cover every source file or private project. Edit knowledge.js to update the snapshot and restart the server. There is no automatic GitHub sync.

retrieve.js scores terms against these records, recognizes project names and uses the previous project for short follow-ups. server.mjs retrieves the evidence again on the server and passes it to local Qwen via node-llama-cpp. The answer includes clickable references in the browser. Verify claims against the sources. No conversation database or external AI API is used. The browser keeps messages only until cleared or reloaded.

Static hosting supports browsing and source search. Running generative answers publicly requires an inference backend. The included server listens on loopback only. During model startup, queue overflow or an error, the chat shows matching source excerpts. Keep model files, node_modules and any credentials out of public hosting.

## Editing

- Edit index.html, about/index.html, projects/index.html, nx-913/index.html and the individual projects/*/index.html pages. Update knowledge.js when facts change.
- script.js handles navigation, the gallery, project search, the team enquiry form and the assistant. Ctrl/Cmd + K opens quick search.
- style.css defines a single architectural gallery design, breakpoints and reduced-motion behavior.
- The nine service offerings are proposals based on portfolio work. Review deliverables and availability with the team before publishing.
- Meeting requests use a private email draft. Visitors choose Gmail or their email app and send the draft themselves. The site stores no enquiries and exposes no calendar or public booking endpoint. Confirm the proposed time by replying and sending a calendar invite manually.

## Image provenance

The portrait is the live site’s assets/Vivek1.jpeg. The architectural background atrium.webp is original AI-generated scenery. Canvas renders seven interactive particle sculptures, rotating every six seconds while the gallery is visible. Swipe the particles to advance the animation manually. Use the motion control to pause. The project list below previews nine real screenshots. Medical Diagnosis shows the Streamlit interface rendered locally from the repository’s app.py with the original default fields. Inference and external API calls were excluded during capture. All project images are real captures. Browser captures came from Apex Luxury Automobiles, NX-913, Veda AI, Speed Formula, Lyra, AirWise, Cricket Legends Hub, Movie Buff Central and Libra, linked on the corresponding pages. DispatchDesk and Bill Splitter use the repository screenshots [dashboard](https://github.com/VivekGitNinja/dispatchdesk-sales-inbox-router/blob/master/docs/screenshots/dashboard.png) and [home](https://github.com/VivekGitNinja/bill-splitter/blob/main/docs/screenshots/01-home-dashboard.png). Project views without a verified screenshot use text and links.

Fonts and Lucide icons are bundled with license notices. Technology icons come from Simple Icons. Trademarks belong to their owners.

## Organization marks

These are local copies of official site graphics, including site icons. They identify the organizations and programs. OpenCode uses the current event mark.

- [devnovate](https://devnovate.co/DEVNOVATE.png)
- [techxoetic](https://techxoetic.com/wp-content/uploads/2026/02/cropped-Group-1597883194-scaled-1-192x192.jpg)
- [techsaksham](https://www.techsaksham.org/images/brand/techsaksham-logo.png)
- [shaastra](https://shaastra.org/favicon.png)
- [motioncut](https://motioncut.in/wp-content/uploads/2026/02/cropped-MOTIONCUT-FAVICON-192x192.png)
- [hackwithindia](https://hackwithindia.in/favicon.ico)
- [opencode](https://events.geekhaven.in/apple-touch-icon.png)
