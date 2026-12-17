"use strict";

(() => {
  const profile = window.PROFILE_DATA;
  if (!profile) return;

  const byId = (id) => document.getElementById(id);
  const SVG_NS = "http://www.w3.org/2000/svg";

  function element(tag, className, ...children) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    node.append(...children);
    return node;
  }

  function link(label, url, className) {
    const node = element("a", className, label);
    node.href = url;
    if (/^https?:\/\//i.test(url)) {
      node.target = "_blank";
      node.rel = "noopener noreferrer";
    }
    return node;
  }

  function button(label, className, action) {
    const node = element("button", className, label);
    node.type = "button";
    node.addEventListener("click", action);
    return node;
  }

  function svgIcon(name, size = 16) {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    svg.setAttribute("fill", name === "github" ? "currentColor" : "none");
    if (name !== "github") {
      svg.setAttribute("stroke", "currentColor");
      svg.setAttribute("stroke-width", "1.9");
      svg.setAttribute("stroke-linecap", "round");
      svg.setAttribute("stroke-linejoin", "round");
    }
    svg.setAttribute("aria-hidden", "true");

    const add = (tag, attrs) => {
      const child = document.createElementNS(SVG_NS, tag);
      Object.entries(attrs).forEach(([k, v]) => child.setAttribute(k, v));
      svg.appendChild(child);
    };

    switch (name) {
      case "sun":
        add("circle", { cx: "12", cy: "12", r: "4" });
        add("path", { d: "M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41" });
        break;
      case "moon":
        add("path", { d: "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" });
        break;
      case "cpu":
        add("rect", { x: "4", y: "4", width: "16", height: "16", rx: "2" });
        add("rect", { x: "9", y: "9", width: "6", height: "6" });
        add("path", { d: "M9 1v3m6-3v3M9 20v3m6-3v3M20 9h3m-3 5h3M1 9h3m-3 5h3" });
        break;
      case "activity":
        add("path", { d: "M22 12h-4l-3 9L9 3l-3 9H2" });
        break;
      case "layers":
        add("polygon", { points: "12 2 2 7 12 12 22 7 12 2" });
        add("polyline", { points: "2 17 12 22 22 17" });
        add("polyline", { points: "2 12 12 17 22 12" });
        break;
      case "check":
        add("circle", { cx: "12", cy: "12", r: "9" });
        add("path", { d: "m9 12 2 2 4-4" });
        break;
      case "wrench":
        add("path", { d: "M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" });
        break;
      case "compass":
        add("circle", { cx: "12", cy: "12", r: "10" });
        add("polygon", { points: "16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" });
        break;
      case "arrow-up-right":
        add("path", { d: "M7 17 17 7" });
        add("path", { d: "M7 7h10v10" });
        break;
      case "expand":
        add("path", { d: "M15 3h6v6" });
        add("path", { d: "M9 21H3v-6" });
        add("path", { d: "m21 3-7 7" });
        add("path", { d: "m3 21 7-7" });
        break;
      case "alert":
        add("path", { d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" });
        add("path", { d: "M12 9v4" });
        add("path", { d: "M12 17h.01" });
        break;
      case "mail":
        add("rect", { x: "2", y: "4", width: "20", height: "16", rx: "2" });
        add("path", { d: "m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" });
        break;
      case "copy":
        add("rect", { x: "9", y: "9", width: "13", height: "13", rx: "2" });
        add("path", { d: "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" });
        break;
      case "github":
        add("path", { d: "M12 2C6.48 2 2 6.58 2 12.24c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.49 0-.24-.01-.88-.01-1.73-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.62.07-.62 1 .07 1.53 1.06 1.53 1.06.9 1.57 2.35 1.12 2.92.86.09-.67.35-1.12.64-1.38-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.31.1-2.72 0 0 .84-.28 2.75 1.05a9.35 9.35 0 0 1 5 0c1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.46.1 2.72.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.6.69.49A10.22 10.22 0 0 0 22 12.24C22 6.58 17.52 2 12 2z" });
        break;
      default:
        break;
    }
    return svg;
  }

  function mediaCard(item, openImage, architecture = false) {
    const image = element("img");
    image.src = item.src;
    image.alt = item.alt;
    if (!architecture) image.loading = "lazy";

    const title = element("span", "media-title mono", item.title);
    const caption = element("span", "media-description", item.caption);
    const expandPill = element("span", "expand-pill mono",
      svgIcon("expand", 13),
      element("span", "", "放大"));

    const card = element(
      "button",
      architecture ? "bento-card media-card architecture reveal" : "bento-card media-card reveal",
      element("span", "media-frame", image),
      element("span", "media-caption", element("span", "", title, caption), expandPill),
    );
    card.type = "button";
    card.setAttribute("aria-haspopup", "dialog");
    card.setAttribute("aria-label", `放大查看 ${item.title}`);
    card.addEventListener("click", () => openImage(item, card));
    return element("figure", "", card);
  }

  const LEVELS = {
    bench: "台架实测",
    host: "主机单测",
    plan: "计划",
  };

  function levelTag(level) {
    return element("span", `level-tag ${level}`, LEVELS[level] || level);
  }

  function renderHeroEvidence(evidenceMeta, gallery, openImage) {
    const host = byId("hero-evidence");
    const item = gallery[evidenceMeta.galleryIndex];
    if (!host || !item) return;

    const image = element("img");
    image.src = evidenceMeta.preview || item.src;
    image.alt = evidenceMeta.preview ? evidenceMeta.title : item.alt;

    const frame = element("button", "hero-evidence-frame", image,
      element("span", "expand-pill mono", svgIcon("expand", 13), element("span", "", "放大")));
    frame.type = "button";
    frame.setAttribute("aria-haspopup", "dialog");
    frame.setAttribute("aria-label", `放大查看 ${item.title}`);
    frame.addEventListener("click", () => openImage(item, frame));

    const stats = element(
      "dl",
      "hero-evidence-stats",
      ...evidenceMeta.stats.map(({ value, label }) =>
        element("div", "", element("dt", "", label), element("dd", "mono", value))),
    );

    host.replaceChildren(
      element("figcaption", "hero-evidence-head",
        levelTag("bench"),
        element("span", "hero-evidence-title", evidenceMeta.title)),
      frame,
      stats,
      element("p", "hero-evidence-note", evidenceMeta.note),
    );
  }

  function renderCases(cases, gallery, openImage) {
    const cards = cases.map(({ code, title, problem, analysis, fix, results, galleryIndex }) => {
      const steps = element(
        "dl",
        "case-steps",
        ...[["问题", problem], ["分析", analysis], ["做法", fix]].map(([label, text]) =>
          element("div", "case-step", element("dt", "", label), element("dd", "", text))),
      );

      const resultRow = element(
        "dl",
        "case-results",
        ...results.map(({ value, label }) =>
          element("div", "", element("dd", "mono", value), element("dt", "", label))),
      );

      const head = element("div", "case-head",
        element("span", "case-code mono", code),
        levelTag("bench"));

      const card = element("article", "bento-card case-card reveal",
        head,
        element("h3", "case-title", title),
        steps,
        resultRow);

      const item = gallery[galleryIndex];
      if (item) {
        const viewBtn = button("", "case-figure-btn", () => openImage(item, viewBtn));
        viewBtn.setAttribute("aria-haspopup", "dialog");
        viewBtn.append(svgIcon("expand", 14), element("span", "", `看图：${item.title}`));
        card.append(viewBtn);
      }
      return card;
    });

    byId("cases-content").replaceChildren(element("div", "case-grid", ...cards));
  }

  function renderHeroAndKpis() {
    const { meta, overview, contact } = profile;
    byId("brand-name").textContent = meta.handle;
    byId("handle").textContent = meta.handle;
    byId("role").textContent = meta.role;
    byId("tagline").textContent = meta.tagline;
    byId("availability").textContent = meta.status;

    const topGithub = byId("topbar-github");
    if (topGithub) topGithub.href = contact.githubUrl;
    const heroGithub = byId("hero-github");
    if (heroGithub) {
      heroGithub.href = contact.githubUrl;
      const span = heroGithub.querySelector("span");
      if (span) span.textContent = contact.githubLabel;
    }

    byId("overview-copy").replaceChildren(
      ...overview.paragraphs.map((text) => element("p", "", text)),
    );

    if (Array.isArray(overview.chips)) {
      byId("hero-chips").replaceChildren(...overview.chips.map((chip) => element("li", "", chip)));
    }

    byId("kpi-grid").replaceChildren(
      ...overview.kpis.map(({ value, label, note, level }) => element(
        "li",
        "bento-card kpi-tile reveal",
        element("span", "kpi-label", label),
        element("span", "kpi-value mono", value),
        element("span", "kpi-note", note),
        levelTag(level || "bench"),
      )),
    );

    const briefHost = byId("interview-strip");
    if (briefHost && overview.quickBrief && Array.isArray(overview.quickBrief.items)) {
      const head = element(
        "div",
        "interview-strip-head",
        element("span", "interview-strip-title", overview.quickBrief.title),
        element("span", "interview-strip-sub", overview.quickBrief.subtitle),
      );
      const list = element(
        "div",
        "interview-strip-grid",
        ...overview.quickBrief.items.map(({ kicker, headline, detail, href }) => {
          const item = href ? link("", href, "interview-item") : element("div", "interview-item");
          item.append(
            element("span", "interview-kicker mono", kicker),
            element("strong", "interview-headline", headline),
            element("span", "interview-detail", detail),
          );
          return item;
        }),
      );
      briefHost.replaceChildren(head, list);
    } else if (briefHost) {
      briefHost.hidden = true;
    }
  }

  function renderFlagship(project, openImage) {
    const docGrid = element(
      "div",
      "doc-grid",
      ...project.docLinks.map(({ label, url }) => {
        const tile = link("", url, "doc-tile");
        if (url.startsWith("demos/")) {
          tile.target = "_blank";
          tile.rel = "noopener noreferrer";
        }
        tile.append(element("span", "", label), svgIcon("arrow-up-right", 15));
        return tile;
      }),
    );

    const heading = element("h3", "project-name mono", link(project.name, project.repoUrl));
    const banner = element(
      "article",
      "bento-card flagship-banner reveal",
      element(
        "div",
        "",
        element("div", "badge-row",
          element("span", "badge active mono", project.status),
          element("span", "badge teal mono", project.license)),
        heading,
        element("p", "project-subtitle", project.subtitle),
        element("p", "project-summary", project.summary),
      ),
      docGrid,
    );

    const hardwareList = element(
      "dl",
      "spec-list",
      ...project.hardwareSpecs.map(({ label, value }) =>
        element("div", "spec-item", element("dt", "", label), element("dd", "", value))),
    );

    const layerList = element(
      "dl",
      "layer-list",
      ...project.layers.map(({ path, description }) =>
        element("div", "layer-item", element("dt", "mono", path), element("dd", "", description))),
    );

    const specBento = element(
      "div",
      "spec-bento",
      element("div", "bento-card detail-card reveal",
        element("div", "card-head",
          element("div", "card-title-wrap",
            element("span", "kpi-icon teal", svgIcon("cpu", 16)),
            element("h3", "", "硬件"))),
        hardwareList),
      element("div", "bento-card detail-card reveal",
        element("div", "card-head",
          element("div", "card-title-wrap",
            element("span", "kpi-icon blue", svgIcon("layers", 16)),
            element("h3", "", "固件分层"))),
        layerList),
    );

    const statuses = { done: "已验证", active: "进行中", planned: "计划" };
    const doneCount = project.roadmap.filter((item) => item.status === "done").length;
    const totalCount = project.roadmap.length || 1;
    const pct = Math.round((doneCount / totalCount) * 100);

    const roadmapList = element("ol", "roadmap-list");
    let currentFilter = "all";

    const filterOptions = [
      { key: "all", label: "全部" },
      { key: "done", label: "已验证" },
      { key: "active", label: "进行中" },
      { key: "planned", label: "计划" },
    ];

    const filterGroup = element("div", "filter-group");
    filterGroup.setAttribute("role", "group");
    filterGroup.setAttribute("aria-label", "筛选里程碑状态");

    const filterButtons = [];

    function renderRoadmapRows() {
      const items = currentFilter === "all"
        ? project.roadmap
        : project.roadmap.filter((item) => item.status === currentFilter);

      roadmapList.replaceChildren(
        ...items.map(({ code, status, label }) =>
          element(
            "li",
            status === "active" ? "roadmap-row is-active" : "roadmap-row",
            element("span", "roadmap-code mono", code),
            element("span", "roadmap-text", label),
            element("span", `badge ${status}`, statuses[status] || status),
          )),
      );
    }

    filterOptions.forEach(({ key, label }) => {
      const btn = button(label, "filter-btn", () => {
        currentFilter = key;
        filterButtons.forEach(({ key: k, node }) => {
          node.setAttribute("aria-pressed", String(k === currentFilter));
        });
        renderRoadmapRows();
      });
      btn.setAttribute("aria-pressed", String(key === currentFilter));
      filterButtons.push({ key, node: btn });
      filterGroup.append(btn);
    });

    const progressFill = element("div", "progress-fill");
    progressFill.style.width = `${pct}%`;

    const roadmapCard = element(
      "div",
      "bento-card roadmap-card reveal",
      element("div", "roadmap-head",
        element("div", "roadmap-progress-meta",
          element("span", "kpi-icon green", svgIcon("check", 16)),
          element("h3", "", "开发路线图"),
          element("span", "badge done mono", `${doneCount}/${totalCount} 已完成`)),
        filterGroup),
      element("div", "progress-track", progressFill),
      roadmapList,
    );

    renderRoadmapRows();

    byId("flagship-content").replaceChildren(
      element("div", "flagship-stack",
        banner,
        mediaCard(project.architectureImage, openImage, true),
        specBento,
        roadmapCard),
    );
  }

  function renderEvidence({ benchTable, gallery, knownBoundaries }, openImage) {
    const table = element(
      "table",
      "bench-table",
      element("thead", "", element("tr", "", ...["测试项", "结果", "证据"].map((label) => {
        const th = element("th", "", label);
        th.scope = "col";
        return th;
      }))),
      element("tbody", "", ...benchTable.map(([name, result, level]) => {
        const th = element("th", "", name);
        th.scope = "row";
        return element("tr", "", th, element("td", "", result), element("td", "", levelTag(level)));
      })),
    );

    const tableWrap = element("div", "table-wrap", table);
    tableWrap.tabIndex = 0;
    tableWrap.setAttribute("role", "region");
    tableWrap.setAttribute("aria-label", "台架验收数据表");

    const tableCard = element(
      "div",
      "bento-card table-card reveal",
      element("div", "table-header",
        element("h3", "", "测试结果一览"),
        link("完整测试日志 ↗", profile.flagship.docLinks.find((d) => d.label === "测试日志")?.url || profile.flagship.repoUrl, "table-link")),
      tableWrap,
    );

    const galleryGrid = element(
      "div",
      "evidence-grid",
      ...gallery.map((item) => mediaCard(item, openImage, false)),
    );

    const boundariesCard = element(
      "div",
      "bento-card boundaries-card reveal",
      element("div", "card-head",
        element("div", "card-title-wrap",
          element("span", "kpi-icon amber", svgIcon("alert", 16)),
          element("h3", "", "已知问题和未完成的部分"))),
      element("ul", "boundaries-list", ...knownBoundaries.map((text) => element("li", "", text))),
    );

    byId("evidence-content").replaceChildren(
      element("div", "evidence-stack", tableCard, galleryGrid, boundariesCard),
    );
  }

  function renderStack(groups) {
    const stackMeta = [
      { tone: "teal", icon: "cpu" },
      { tone: "blue", icon: "activity" },
      { tone: "amber", icon: "wrench" },
      { tone: "green", icon: "compass" },
    ];

    byId("stack-content").replaceChildren(
      element(
        "div",
        "stack-bento",
        ...groups.map(({ label, items }, idx) => {
          const metaStyle = stackMeta[idx % stackMeta.length];
          return element(
            "article",
            "bento-card stack-card reveal",
            element("div", "card-head",
              element("div", "card-title-wrap",
                element("span", `kpi-icon ${metaStyle.tone}`, svgIcon(metaStyle.icon, 16)),
                element("h3", "mono", label))),
            element("ul", "tags", ...items.map((item) => element("li", "", item))),
          );
        }),
      ),
    );
  }

  function renderProjects(projects) {
    const cards = projects.map(({ code, name, tag, status, statusTone, repoUrl, protocolUrl, demoUrl, demoLabel, summary, verified, planned }) => {
      const actions = element("div", "project-actions");
      const repoBtn = link("", repoUrl, "btn btn-primary");
      repoBtn.append(element("span", "", "查看仓库"), svgIcon("arrow-up-right", 15));
      actions.append(repoBtn);
      if (demoUrl) {
        const demoBtn = link("", demoUrl, "btn btn-secondary");
        demoBtn.target = "_blank";
        demoBtn.rel = "noopener noreferrer";
        demoBtn.append(element("span", "", demoLabel || "3D 交互预览"), svgIcon("arrow-up-right", 15));
        actions.append(demoBtn);
      }
      if (protocolUrl) {
        const protoBtn = link("", protocolUrl, "btn btn-secondary");
        protoBtn.append(element("span", "", "共享 CAN 协议"), svgIcon("arrow-up-right", 15));
        actions.append(protoBtn);
      }

      const columns = [];
      if (Array.isArray(verified) && verified.length > 0) {
        columns.push(element(
          "div",
          "project-col",
          element("h4", "project-col-title mono", "已核实进展"),
          element("ul", "project-bullets", ...verified.map((t) => element("li", "", t))),
        ));
      }
      if (Array.isArray(planned) && planned.length > 0) {
        columns.push(element(
          "div",
          "project-col",
          element("h4", "project-col-title mono", "下一阶段台架验证目标"),
          element("ul", "project-bullets planned", ...planned.map((t) => element("li", "", t))),
        ));
      }

      const card = element(
        "article",
        "bento-card project-card reveal",
        element("div", "project-card-top",
          element("div", "",
            element("div", "badge-row",
              element("span", "badge teal mono", code),
              element("span", `badge ${statusTone || "done"} mono`, status)),
            element("h3", "project-name mono", link(name, repoUrl)),
            element("p", "project-subtitle", tag),
            element("p", "project-summary", summary)),
          actions),
      );
      if (columns.length > 0) {
        card.append(element("div", "project-columns", ...columns));
      }
      return card;
    });

    const gridClass = projects.length === 1 ? "project-grid single" : "project-grid";
    byId("projects-content").replaceChildren(element("div", gridClass, ...cards));
  }

  function renderContact({ githubUrl, githubLabel, email, location, note }) {
    const githubBtn = link("", githubUrl, "btn btn-primary");
    githubBtn.append(svgIcon("github", 16), element("span", "", githubLabel), svgIcon("arrow-up-right", 14));

    const actions = element("div", "contact-actions", githubBtn);

    if (email) {
      const feedback = element("span", "copy-feedback");
      feedback.setAttribute("role", "status");
      let feedbackTimer;

      const mailLink = link("", `mailto:${email}`, "btn btn-secondary");
      mailLink.append(svgIcon("mail", 15), element("span", "", email));

      const copyBtn = button("", "btn btn-secondary", () => {
        const write = navigator.clipboard?.writeText(email) ?? Promise.reject();
        write.then(
          () => { feedback.textContent = "已复制邮箱"; },
          () => { feedback.textContent = "复制失败，请手动复制。"; },
        ).finally(() => {
          clearTimeout(feedbackTimer);
          feedbackTimer = setTimeout(() => { feedback.textContent = ""; }, 2600);
        });
      });
      copyBtn.append(svgIcon("copy", 15), element("span", "", "复制邮箱"));
      actions.append(mailLink, copyBtn, feedback);
    }

    const copyCol = element(
      "div",
      "contact-copy",
      element("h3", "", profile.contact.title || "在找嵌入式软件或电机控制岗位"),
      element("p", "", note),
    );
    if (location) {
      copyCol.append(element("p", "mono", `📍 ${location}`));
    }

    byId("contact-content").replaceChildren(
      element("div", "bento-card contact-banner reveal", copyCol, actions),
    );
  }

  function setupLightbox(images) {
    const dialog = byId("lightbox");
    const image = byId("lightbox-image");
    const stage = dialog.querySelector(".lightbox-stage");
    let index = 0;
    let trigger = null;

    function show(offset) {
      index = (index + offset + images.length) % images.length;
      const item = images[index];
      image.loading = index === 0 ? "eager" : "lazy";
      image.src = item.src;
      image.alt = item.alt;
      stage.classList.toggle("architecture-stage", index === 0);
      byId("lightbox-title").textContent = item.title;
      byId("lightbox-caption").textContent = item.caption;
      byId("lightbox-index").textContent = `${index + 1} / ${images.length}`;
    }

    byId("lightbox-close").addEventListener("click", () => dialog.close());
    byId("lightbox-prev").addEventListener("click", () => show(-1));
    byId("lightbox-next").addEventListener("click", () => show(1));

    dialog.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        show(event.key === "ArrowLeft" ? -1 : 1);
      }
    });
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", () => trigger?.focus({ preventScroll: true }));

    return (item, card) => {
      trigger = card;
      const found = images.indexOf(item);
      index = found >= 0 ? found : 0;
      show(0);
      dialog.showModal();
    };
  }

  function setupNavigation(visibleSections) {
    const lists = [...document.querySelectorAll("[data-nav]")].map((nav) => {
      const links = visibleSections.map(({ id, code, label }) => {
        const number = element("span", "nav-code mono", code);
        number.setAttribute("aria-hidden", "true");
        const item = link("", `#${id}`, "nav-link");
        item.append(number, element("span", "", label));
        return item;
      });
      nav.replaceChildren(...links);
      return links;
    });

    const targets = visibleSections.map(({ id }) => byId(id));
    const topbar = byId("topbar");
    const mobileNav = document.querySelector(".mobile-nav");
    let active = -1;
    let observer;

    function mark() {
      const headerHeight = topbar ? topbar.getBoundingClientRect().height : 64;
      const offset = headerHeight + 36;
      const atBottom = window.scrollY > 0 &&
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
      let next = 0;
      if (atBottom) {
        next = targets.length - 1;
      } else {
        targets.forEach((section, idx) => {
          if (section && section.getBoundingClientRect().top <= offset) next = idx;
        });
      }
      if (next === active || next < 0) return;
      lists.forEach((links) => {
        if (active >= 0 && links[active]) links[active].removeAttribute("aria-current");
        if (links[next]) links[next].setAttribute("aria-current", "location");
      });
      active = next;
      const mobileLinks = lists[1];
      if (mobileNav && mobileLinks && mobileLinks[next] && mobileNav.offsetHeight) {
        const navRect = mobileNav.getBoundingClientRect();
        const itemRect = mobileLinks[next].getBoundingClientRect();
        if (itemRect.left < navRect.left || itemRect.right > navRect.right) {
          mobileNav.scrollLeft += (itemRect.left + itemRect.right - navRect.left - navRect.right) / 2;
        }
      }
    }

    function observe() {
      observer?.disconnect();
      const headerHeight = topbar ? topbar.getBoundingClientRect().height : 64;
      const offset = Math.round(headerHeight + 36);
      const tail = Math.max(0, window.innerHeight - offset - 1);
      observer = new IntersectionObserver(mark, { rootMargin: `-${offset}px 0px -${tail}px 0px` });
      targets.forEach((section) => {
        if (section) observer.observe(section);
      });
      mark();
    }

    observe();
    window.addEventListener("resize", observe);
    window.addEventListener("scroll", mark, { passive: true });
  }

  function setupTheme() {
    const root = document.documentElement;
    const control = byId("theme-button");
    const label = byId("theme-label");
    const iconSlot = byId("theme-icon");

    function sync() {
      const dark = root.dataset.theme === "scope";
      label.textContent = dark ? "深色" : "浅色";
      iconSlot.replaceChildren(svgIcon(dark ? "moon" : "sun", 15));
      control.setAttribute("aria-pressed", String(dark));
      control.setAttribute("aria-label", dark ? "切换为浅色工程画册主题" : "切换为深色实验室主题");
    }

    control.addEventListener("click", () => {
      root.dataset.theme = root.dataset.theme === "scope" ? "paper" : "scope";
      sync();
      try {
        localStorage.setItem("liucoder317-theme", root.dataset.theme);
      } catch (error) {
        if (error.name !== "SecurityError" && error.name !== "QuotaExceededError") throw error;
      }
    });

    sync();
    control.hidden = false;
  }

  function setupReveal() {
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const nodes = [...document.querySelectorAll(".reveal")];
    if (reducedMotion.matches || typeof IntersectionObserver === "undefined") return;

    document.documentElement.classList.add("js-ready");
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06 });

    nodes.forEach((node) => {
      if (node.getBoundingClientRect().top < window.innerHeight * 0.95) {
        node.classList.add("is-visible");
      } else {
        observer.observe(node);
      }
    });
  }

  // Visible section configuration & dynamic numbering
  const hasMoreProjects = Array.isArray(profile.moreProjects) && profile.moreProjects.length > 0;
  const projectsSection = byId("projects");
  if (projectsSection) projectsSection.hidden = !hasMoreProjects;

  const kickerSuffix = {
    overview: "OVERVIEW",
    cases: "CASES",
    flagship: "PROJECT 01",
    projects: "PROJECT 02",
    evidence: "EVIDENCE",
    stack: "STACK",
    contact: "CONTACT",
  };

  const visibleSections = profile.nav
    .filter(({ id }) => hasMoreProjects || id !== "projects")
    .map((item, idx) => {
      const code = String(idx + 1).padStart(2, "0");
      const kicker = byId(`${item.id}-code`);
      if (kicker) kicker.textContent = `${code} // ${kickerSuffix[item.id] || item.id.toUpperCase()}`;
      return { ...item, code };
    });

  const openImage = setupLightbox([profile.flagship.architectureImage, ...profile.evidence.gallery]);
  renderHeroAndKpis();
  renderHeroEvidence(profile.overview.heroEvidence, profile.evidence.gallery, openImage);
  renderCases(profile.cases, profile.evidence.gallery, openImage);
  renderFlagship(profile.flagship, openImage);
  renderEvidence(profile.evidence, openImage);
  renderStack(profile.stack);
  if (hasMoreProjects) renderProjects(profile.moreProjects);
  renderContact(profile.contact);

  setupTheme();
  setupNavigation(visibleSections);
  setupReveal();
})();
