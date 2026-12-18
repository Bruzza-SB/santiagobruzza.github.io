/*
	Renders the interview portfolio from window.PORTFOLIO and window.ICONS.
	Plain JS, no build step, no fetch (works from disk and on GitHub Pages).

	- Hero, capabilities, industries
	- Featured projects + "More projects"
	- Project overlay: Context → Action → Result, architecture diagram, demo
	  (deep link #p/<id>, ← → between projects, D for demo, Esc to close)
	- Career Gantt with a role card
	- Tech stack logos, education, certifications
	- Presenter keys: ← → move between sections, 1–3 open featured projects
*/
(function () {
	"use strict";
	const P = window.PORTFOLIO, ICONS = window.ICONS || {};
	const $ = (s, r = document) => r.querySelector(s);
	const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
	const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

	/* ---------- Icons ---------- */
	function icon(key, cls = "") {
		const ic = ICONS[key];
		if (!ic) return `<span class="ic ${cls}" aria-hidden="true"></span>`;
		if (ic.b) return `<svg class="ic brand ${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="${ic.c}"><path d="${ic.d}"/></svg>`;
		return `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ic.s}</svg>`;
	}
	const tool = (id) => P.tools[id] || { n: id, i: id };
	const logo = (id, cls = "") => { const t = tool(id); return `<span class="logo ${cls}" title="${esc(t.n)}">${icon(t.i)}<span class="sr">${esc(t.n)}</span></span>`; };

	/* ---------- Order of projects (featured first) ---------- */
	const featured = P.projects.filter((p) => p.featured);
	const rest = P.projects.filter((p) => !p.featured);
	const ordered = [...featured, ...rest];
	const byId = Object.fromEntries(P.projects.map((p) => [p.id, p]));

	/* ---------- Hero ---------- */
	function renderHero() {
		const pr = P.profile;
		$("#hero-name").textContent = pr.name;
		$("#hero-role").textContent = pr.role;
		const years = new Date().getFullYear() - pr.experienceStartYear + 1;
		$("#hero-pitch").textContent = pr.pitch.replace("{years}", years);
		$("#hero-facts").innerHTML = pr.facts.map((f) => `<li>${icon(f.i)}<span>${esc(f.t)}</span></li>`).join("");
		const contact = `
			<a class="btn btn-primary" href="mailto:${pr.email}">${icon("mail")}<span>${pr.email}</span></a>
			<a class="btn" href="${pr.linkedin}" target="_blank" rel="noopener">${icon("linkedin-mark")}<span>LinkedIn</span></a>
			<a class="btn" href="${pr.github}" target="_blank" rel="noopener">${icon("github-mark")}<span>GitHub</span></a>
			<a class="btn" href="${pr.whatsapp}" target="_blank" rel="noopener">${icon("phone")}<span>WhatsApp</span></a>`;
		$("#hero-contact").innerHTML = contact;
		$("#footer-contact").innerHTML = contact;
		$("#top-contact").href = `mailto:${pr.email}`;

		/* Tool logos placed around the portrait */
		const ring = ["python", "sql", "claude", "gemini", "sklearn", "databricks", "gcp", "github"];
		$("#orbit").insertAdjacentHTML("beforeend", ring.map((id, k) => {
			const a = (k / ring.length) * Math.PI * 2 - Math.PI / 2;
			return `<span class="orbit-logo" style="--x:${(50 + 50 * Math.cos(a)).toFixed(2)}%;--y:${(50 + 50 * Math.sin(a)).toFixed(2)}%">${logo(id)}</span>`;
		}).join(""));

		$("#caps").innerHTML = P.capabilities.map((c) => `
			<button class="cap" type="button" role="listitem" data-cap="${c.id}">
				<span class="cap-ic">${icon(c.i)}</span>
				<span class="cap-t">${esc(c.t)}</span>
			</button>`).join("");

		$$(".cap").forEach((b) => b.addEventListener("click", () => highlightCap(b.dataset.cap)));
	}

	function highlightCap(cap) {
		const on = $(".cap.on")?.dataset.cap === cap ? null : cap;
		$$(".cap").forEach((b) => b.classList.toggle("on", b.dataset.cap === on));
		$$("[data-pid]").forEach((el) => {
			const p = byId[el.dataset.pid];
			el.classList.toggle("dim", !!on && p.cat !== on);
			el.classList.toggle("lit", !!on && p.cat === on);
		});
		if (on && rest.some((p) => p.cat === on)) setMore(true);
		if (on) document.getElementById("projects").scrollIntoView({ behavior: smooth() });
	}

	/* ---------- Projects ---------- */
	function chain(p, n) {
		const ids = p.logos.slice(0, n);
		return `<div class="chain" aria-label="Built with ${esc(ids.map((i) => tool(i).n).join(", "))}">` +
			ids.map((id, k) => (k ? `<span class="chain-link" style="--k:${k}"></span>` : "") + logo(id)).join("") + `</div>`;
	}

	function renderProjects() {
		$("#featured").innerHTML = featured.map((p, k) => `
			<button class="feat" type="button" data-open="${p.id}" data-pid="${p.id}">
				<span class="feat-key" aria-hidden="true">${k + 1}</span>
				<span class="feat-where">${esc(p.where)}, ${esc(p.when)}</span>
				<span class="feat-title">${esc(p.title)}</span>
				<span class="kpi"><span class="kpi-v">${esc(p.kpi.v)}</span><span class="kpi-l">${esc(p.kpi.l)}</span></span>
				${chain(p, 6)}
				<span class="open-hint">${p.media ? icon("monitor-play") + "Architecture + demo" : icon("network") + "Architecture"}</span>
			</button>`).join("");

		$("#more").innerHTML = rest.map((p) => `
			<button class="tile" type="button" data-open="${p.id}" data-pid="${p.id}">
				<span class="tile-top">
					<span class="tile-cat">${icon(P.capabilities.find((c) => c.id === p.cat).i)}</span>
					${p.media ? `<span class="tile-demo" title="Has a demo">${icon("play")}</span>` : ""}
				</span>
				<span class="tile-title">${esc(p.title)}</span>
				<span class="tile-kpi"><b>${esc(p.kpi.v)}</b> ${esc(p.kpi.l)}</span>
				<span class="tile-logos">${p.logos.slice(0, 4).map((id) => logo(id)).join("")}</span>
			</button>`).join("");

		$$("[data-open]").forEach((b) => b.addEventListener("click", () => openProject(b.dataset.open, b)));
		$("#more-toggle").addEventListener("click", () => setMore(!isMoreOpen()));
		setMore(false);
	}
	const isMoreOpen = () => !$("#more").hidden;
	function setMore(open) {
		$("#more").hidden = !open;
		const b = $("#more-toggle");
		b.setAttribute("aria-expanded", String(open));
		b.innerHTML = `<span>${open ? "Hide" : "More"} projects</span><span class="count">${rest.length}</span>${icon("chevron-down", open ? "flip" : "")}`;
	}

	/* ---------- Overlay ---------- */
	let current = -1, lastFocus = null, tab = "arch";

	function diagramHTML(p) {
		const d = p.diagram;
		let step = 0;
		const zones = d.zones.map((z, zi) => {
			const stages = z.stages.map((s, si) => {
				const link = si ? `<span class="link" style="--k:${step++}" aria-hidden="true"></span>` : "";
				return link + `<div class="stage">
					<p class="stage-t">${esc(s.t)}</p>
					<div class="stage-nodes">${s.n.map((n) => `<div class="node">${icon(n.i)}<span>${esc(n.l)}</span></div>`).join("")}</div>
				</div>`;
			}).join("");
			const zlink = zi ? `<span class="link link-zone" style="--k:${step++}" aria-hidden="true"></span>` : "";
			return zlink + `<div class="zone z${zi}">${z.t ? `<p class="zone-t">${esc(z.t)}</p>` : ""}<div class="stages">${stages}</div></div>`;
		}).join("");
		const chips = d.chips ? `<ul class="chips">${d.chips.map((c) => `<li>${icon(c.i)}${esc(c.l)}</li>`).join("")}</ul>` : "";
		return `<div class="diagram" style="--steps:${step}">${zones}</div>${chips}`;
	}

	function mediaHTML(m) {
		const badge = m.illustrative ? `<span class="badge-illustrative">Illustrative · not real data</span>` : "";
		let body = "";
		if (m.type === "video") body = `<video src="${m.src}" controls muted playsinline preload="metadata"></video>`;
		if (m.type === "image") body = `<img src="${m.src}" alt="${esc(m.caption)}" loading="lazy" />`;
		if (m.type === "iframe") body = `<iframe src="${m.src}" title="${esc(m.caption)}" loading="lazy"></iframe>`;
		const ext = m.type === "iframe" ? `<a class="ext" href="${m.src}" target="_blank" rel="noopener">${icon("external-link")}Open full screen</a>` : "";
		return `<figure class="media media-${m.type}">${body}<figcaption>${badge}<span>${esc(m.caption)}</span>${ext}</figcaption></figure>`;
	}

	function carHTML(p) {
		const li = (arr) => `<ul>${arr.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`;
		const r = p.car;
		return `<div class="car">
			<section class="car-col car-c"><h3>${icon("target")}Context</h3>${li(r.c)}</section>
			<span class="car-arrow" aria-hidden="true">${icon("chevron-right")}</span>
			<section class="car-col car-a"><h3>${icon("hammer")}Action</h3>${li(r.a)}</section>
			<span class="car-arrow" aria-hidden="true">${icon("chevron-right")}</span>
			<section class="car-col car-r"><h3>${icon("trophy")}Result</h3>
				<div class="nums">${r.r.map((x) => `<div class="num"><span class="num-v">${esc(x.v)}</span><span class="num-l">${esc(x.l)}</span></div>`).join("")}</div>
				${r.n ? li(r.n) : ""}
			</section>
		</div>`;
	}

	function renderOverlay() {
		const p = ordered[current];
		$("#ov-meta").textContent = `${p.where} · ${p.role} · ${p.when}`;
		$("#ov-title").textContent = p.title;
		$("#ov-count").textContent = `${current + 1} / ${ordered.length}`;
		if (!p.media) tab = "arch";
		const tabs = p.media ? `<div class="tabs" role="tablist">
			<button role="tab" type="button" data-tab="arch" aria-selected="${tab === "arch"}">${icon("network")}Architecture</button>
			<button role="tab" type="button" data-tab="demo" aria-selected="${tab === "demo"}">${icon("monitor-play")}Demo <kbd>D</kbd></button>
		</div>` : `<p class="tabs-solo">${icon("network")}Architecture</p>`;
		$("#ov-body").innerHTML = carHTML(p) + `<div class="arch">${tabs}
			<div class="tab-pane" data-pane="arch" ${tab === "arch" ? "" : "hidden"}>${diagramHTML(p)}</div>
			${p.media ? `<div class="tab-pane" data-pane="demo" ${tab === "demo" ? "" : "hidden"}>${mediaHTML(p.media)}</div>` : ""}
		</div>`;
		$$("#ov-body [data-tab]").forEach((b) => b.addEventListener("click", () => setTab(b.dataset.tab)));
		$("#ov-body").scrollTop = 0;
	}

	function setTab(t) {
		const p = ordered[current];
		if (!p.media) return;
		tab = t;
		$$("#ov-body [data-tab]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === t)));
		$$("#ov-body [data-pane]").forEach((x) => { x.hidden = x.dataset.pane !== t; });
		const v = $("#ov-body video");
		if (v) { if (t === "demo") v.play().catch(() => {}); else v.pause(); }
	}

	function openProject(id, from) {
		const k = ordered.findIndex((p) => p.id === id);
		if (k < 0) return;
		const wasOpen = !$("#overlay").hidden;
		if (!wasOpen) lastFocus = from || document.activeElement;
		current = k; tab = "arch";
		renderOverlay();
		$("#overlay").hidden = false;
		document.body.classList.add("locked");
		if (!wasOpen) $(".ov-panel").focus();
		history.replaceState(null, "", `#p/${id}`);
	}

	function closeProject() {
		if ($("#overlay").hidden) return;
		$("#ov-body video")?.pause();
		$("#overlay").hidden = true;
		$("#ov-body").innerHTML = "";
		document.body.classList.remove("locked");
		history.replaceState(null, "", location.pathname + location.search + "#projects");
		if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
	}
	const step = (d) => openProject(ordered[(current + d + ordered.length) % ordered.length].id);

	function wireOverlay() {
		$("#ov-prev").innerHTML = icon("chevron-left");
		$("#ov-next").innerHTML = icon("chevron-right");
		$("#ov-close").innerHTML = icon("x");
		$("#ov-prev").addEventListener("click", () => step(-1));
		$("#ov-next").addEventListener("click", () => step(1));
		$$("#overlay [data-close]").forEach((el) => el.addEventListener("click", closeProject));
		/* Focus trap */
		$("#overlay").addEventListener("keydown", (e) => {
			if (e.key !== "Tab") return;
			const f = $$("#overlay button, #overlay a[href], #overlay video, #overlay iframe").filter((x) => !x.closest("[hidden]"));
			if (!f.length) return;
			const first = f[0], last = f[f.length - 1];
			if (e.shiftKey && (document.activeElement === first || document.activeElement === $(".ov-panel"))) { e.preventDefault(); last.focus(); }
			else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
		});
	}

	/* ---------- Career ---------- */
	const ym = (s) => { const [y, m] = s.split("-").map(Number); return y + (m - 1) / 12; };
	function renderCareer() {
		const now = new Date(), nowY = now.getFullYear() + now.getMonth() / 12;
		const min = 2021, max = Math.max(2027, Math.ceil(nowY));
		const pct = (v) => ((v - min) / (max - min)) * 100;
		const years = [];
		for (let y = min; y <= max; y++) years.push(y);
		$("#gantt").innerHTML = `
			<div class="g-axis" aria-hidden="true">${years.map((y) => `<span style="left:${pct(y)}%">${y}</span>`).join("")}</div>
			<div class="g-rows">${P.experience.map((e) => {
				const s = ym(e.start), f = e.end ? ym(e.end) : nowY;
				return `<button class="g-row" type="button" data-exp="${e.id}" aria-pressed="false">
					<span class="g-label"><span class="g-ic">${icon(e.i)}</span><span><b>${esc(e.title)}</b><small>${esc(e.org)}</small></span></span>
					<span class="g-track"><span class="g-bar${e.end ? "" : " live"}" style="left:${pct(s)}%;width:${Math.max(pct(f) - pct(s), 1.5)}%"></span></span>
				</button>`;
			}).join("")}</div>`;
		$$(".g-row").forEach((b) => b.addEventListener("click", () => selectRole(b.dataset.exp)));
		selectRole(P.experience[0].id);
	}

	const fmt = (s) => { if (!s) return "Present"; const [y, m] = s.split("-"); return `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][+m - 1]} ${y}`; };
	function selectRole(id) {
		const e = P.experience.find((x) => x.id === id);
		$$(".g-row").forEach((b) => { const on = b.dataset.exp === id; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
		$("#role-card").innerHTML = `
			<div class="rc-head"><span class="rc-ic">${icon(e.i)}</span><div><h3>${esc(e.title)}</h3><p>${esc(e.org)}</p></div></div>
			<p class="rc-when">${fmt(e.start)} – ${fmt(e.end)} <span>${esc(e.place)}</span></p>
			<ul class="rc-points">${e.points.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
			${e.projects.length ? `<div class="rc-projects">${e.projects.map((pid) => `<button type="button" class="pill" data-open="${pid}">${icon("arrow-right")}${esc(byId[pid].title)}</button>`).join("")}</div>` : ""}`;
		$$("#role-card [data-open]").forEach((b) => b.addEventListener("click", () => openProject(b.dataset.open, b)));
	}

	/* ---------- Stack, education ---------- */
	function renderStack() {
		$("#stack-grid").innerHTML = P.stack.map((g) => `
			<div class="sg"><h3>${esc(g.t)}</h3>
				<ul>${g.tools.map((id) => { const t = tool(id); return `<li>${icon(t.i)}<span>${esc(t.n)}</span></li>`; }).join("")}</ul>
			</div>`).join("");
	}
	function renderEducation() {
		$("#edu").innerHTML = P.education.map((e) => `
			<div class="edu-card"><span class="edu-ic">${icon(e.i)}</span>
				<div><h3>${esc(e.t)}</h3><p>${esc(e.s)}</p><p class="edu-meta"><span class="yr">${esc(e.w)}</span> ${esc(e.d)}</p></div>
			</div>`).join("");
		$("#certs").innerHTML = P.certifications.map((c) => {
			const inner = `${icon("award")}<span><b>${esc(c.t)}</b><small>${esc(c.o)}${c.w ? `, ${c.w}` : ""}</small></span>`;
			return `<li>${c.url ? `<a href="${c.url}" target="_blank" rel="noopener">${inner}</a>` : `<span class="cert">${inner}</span>`}</li>`;
		}).join("");
	}

	/* ---------- Presenter keys ---------- */
	const smooth = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");
	function sectionStep(d) {
		const secs = $$("[data-section]");
		const y = window.scrollY + 90;
		let k = secs.findIndex((s, i) => i === secs.length - 1 || secs[i + 1].offsetTop > y);
		k = Math.min(Math.max(k + d, 0), secs.length - 1);
		secs[k].scrollIntoView({ behavior: smooth() });
	}
	function wireKeys() {
		document.addEventListener("keydown", (e) => {
			if (e.metaKey || e.ctrlKey || e.altKey) return;
			const tag = (e.target.tagName || "").toLowerCase();
			if (["input", "textarea", "select"].includes(tag)) return;
			const open = !$("#overlay").hidden;
			if (open) {
				if (e.key === "Escape") { e.preventDefault(); closeProject(); }
				else if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
				else if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
				else if (e.key.toLowerCase() === "d") setTab(tab === "demo" ? "arch" : "demo");
				return;
			}
			if (tag === "video") return;
			if (e.key === "ArrowRight") { e.preventDefault(); sectionStep(1); }
			else if (e.key === "ArrowLeft") { e.preventDefault(); sectionStep(-1); }
			else if (/^[1-9]$/.test(e.key) && featured[+e.key - 1]) openProject(featured[+e.key - 1].id);
			else if (e.key.toLowerCase() === "m") setMore(!isMoreOpen());
			else if (e.key === "?") toggleKeys();
			else if (e.key === "Escape") toggleKeys(false);
		});
		const kb = $("#keys-btn");
		kb.innerHTML = icon("keyboard") + `<span class="sr">Keyboard shortcuts</span>`;
		kb.addEventListener("click", () => toggleKeys());
	}
	function toggleKeys(force) {
		const panel = $("#keys-panel"), show = force ?? panel.hidden;
		panel.hidden = !show;
		$("#keys-btn").setAttribute("aria-expanded", String(show));
	}

	/* Active section in the nav */
	function wireNav() {
		const links = $$(".nav a");
		const io = new IntersectionObserver((ents) => ents.forEach((en) => {
			if (!en.isIntersecting) return;
			links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${en.target.id}`));
		}), { rootMargin: "-45% 0px -50% 0px" });
		$$("[data-section]").forEach((s) => io.observe(s));
	}

	/* Deep links: #p/<id> opens a project (old case-study pages redirect here) */
	function fromHash() {
		const m = location.hash.match(/^#p\/([\w-]+)/);
		if (m && byId[m[1]]) openProject(m[1]);
		else if (!$("#overlay").hidden) closeProject();
	}

	renderHero();
	renderProjects();
	renderCareer();
	renderStack();
	renderEducation();
	wireOverlay();
	wireKeys();
	wireNav();
	window.addEventListener("hashchange", fromHash);
	fromHash();
})();
