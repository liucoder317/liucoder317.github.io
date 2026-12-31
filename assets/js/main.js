"use strict";

(() => {
  const data = window.PROFILE_DATA;
  if (!data) return;

  const byId = (id) => document.getElementById(id);

  function el(tag, className, ...children) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    node.append(...children);
    return node;
  }

  function renderRichText(text) {
    const frag = document.createDocumentFragment();
    if (!text) return frag;
    const regex = /\[\[([^\]]+)\]\]|\*\*([^*]+)\*\*/g;
    let last = 0;
    let match;
    while ((match = regex.exec(text)) !== null) {
      if (match.index > last) {
        frag.append(document.createTextNode(text.slice(last, match.index)));
      }
      if (match[1] !== undefined) {
        frag.append(el("span", "hl", match[1]));
      } else if (match[2] !== undefined) {
        frag.append(el("strong", "em", match[2]));
      }
      last = regex.lastIndex;
    }
    if (last < text.length) {
      frag.append(document.createTextNode(text.slice(last)));
    }
    return frag;
  }

  function anchor(label, url, className) {
    const node = el("a", className, label);
    node.href = url;
    if (/^https?:\/\//i.test(url) || url.startsWith("demos/")) {
      node.target = "_blank";
      node.rel = "noopener noreferrer";
    }
    return node;
  }

  function buildDrawer(summaryText, className, ...children) {
    const summary = el("summary", "detail-drawer-summary", el("span", "", summaryText));
    const body = el("div", "detail-drawer-body", ...children);
    return el("details", className ? `detail-drawer ${className}` : "detail-drawer", summary, body);
  }

  // Build ordered lightbox image registry: stage group charts + architectures + secondary figures
  const allStageCharts = (data.stageGroups || []).flatMap((g) => g.charts);
  const allFigures = [
    ...allStageCharts.map(({ src, title, caption, alt }) => ({ src, title, caption, alt })),
    data.projects.foc.architectureImage,
    data.projects.hub.architectureImage,
    ...data.evidence.secondaryGallery,
  ];

  function setupLightbox(images) {
    const dialog = byId("lightbox");
    const img = byId("lightbox-image");
    const titleEl = byId("lightbox-title");
    const captionEl = byId("lightbox-caption");
    const counterEl = byId("lightbox-index");
    let current = 0;
    let trigger = null;

    function show(offset) {
      current = (current + offset + images.length) % images.length;
      const item = images[current];
      img.src = item.src;
      img.alt = item.alt || item.title;
      titleEl.textContent = item.title;
      captionEl.textContent = item.caption;
      counterEl.textContent = `${current + 1} / ${images.length}`;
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

    return (targetSrc, sourceNode) => {
      trigger = sourceNode || null;
      const idx = images.findIndex((item) => item.src === targetSrc);
      current = idx >= 0 ? idx : 0;
      show(0);
      dialog.showModal();
    };
  }

  const openLightbox = setupLightbox(allFigures);

  function renderOverview() {
    const { meta, metrics, stageGroups } = data;
    byId("brand-name").textContent = meta.handle;
    byId("masthead-title").textContent = meta.title;
    byId("masthead-meta").textContent = meta.metaLine;
    byId("masthead-summary").replaceChildren(renderRichText(meta.summary));
    byId("topbar-github").href = meta.githubUrl;
    byId("masthead-github").href = meta.githubUrl;
    byId("masthead-log").href = meta.focLogUrl;
    byId("masthead-can-log").href = meta.canLogUrl;

    byId("metric-strip").replaceChildren(
      ...metrics.map(({ label, value, note }) => el(
        "div",
        "metric-cell",
        el("dt", "", label),
        el("dd", "metric-value mono", value),
        el("dd", "metric-note", note),
      )),
    );

    const groupsHost = byId("stage-groups");
    const tabsHost = byId("stage-tabs");
    const stageImage = byId("stage-image");
    const stageCaption = byId("stage-caption");
    const stageCanvas = byId("stage-canvas");
    const stageZoom = byId("stage-zoom");

    let activeGroupIdx = 0;
    let activeChartIdx = 0;
    const groupButtons = [];
    let tabButtons = [];

    function currentChart() {
      return stageGroups[activeGroupIdx]?.charts[activeChartIdx];
    }

    function selectChart(idx) {
      activeChartIdx = idx;
      const item = currentChart();
      if (!item) return;
      stageImage.src = item.src;
      stageImage.alt = item.alt;
      stageCaption.textContent = item.caption;
      stageCanvas.setAttribute("aria-label", `放大查看 ${item.title}`);
      tabButtons.forEach((btn, i) => {
        const selected = i === idx;
        btn.setAttribute("aria-selected", String(selected));
        btn.tabIndex = selected ? 0 : -1;
      });
    }

    function selectGroup(gIdx) {
      activeGroupIdx = gIdx;
      const group = stageGroups[gIdx];
      if (!group) return;
      groupButtons.forEach((btn, i) => {
        const selected = i === gIdx;
        btn.setAttribute("aria-selected", String(selected));
        btn.tabIndex = selected ? 0 : -1;
      });
      tabButtons = [];
      group.charts.forEach((item, idx) => {
        const btn = el("button", "tab-btn", item.tab);
        btn.type = "button";
        btn.setAttribute("role", "tab");
        btn.setAttribute("aria-selected", String(idx === 0));
        btn.tabIndex = idx === 0 ? 0 : -1;
        btn.addEventListener("click", () => selectChart(idx));
        btn.addEventListener("keydown", (event) => {
          if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
            event.preventDefault();
            const next = (idx + (event.key === "ArrowRight" ? 1 : -1) + group.charts.length) % group.charts.length;
            selectChart(next);
            tabButtons[next].focus();
          }
        });
        tabButtons.push(btn);
      });
      tabsHost.replaceChildren(...tabButtons);
      selectChart(0);
    }

    stageGroups.forEach((group, gIdx) => {
      const btn = el(
        "button",
        "project-switch-btn",
        el("span", "project-switch-title", group.label),
        el("span", "project-switch-sub", group.sub),
      );
      btn.type = "button";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(gIdx === 0));
      btn.tabIndex = gIdx === 0 ? 0 : -1;
      btn.addEventListener("click", () => selectGroup(gIdx));
      btn.addEventListener("keydown", (event) => {
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
          event.preventDefault();
          const next = (gIdx + (event.key === "ArrowRight" ? 1 : -1) + stageGroups.length) % stageGroups.length;
          selectGroup(next);
          groupButtons[next].focus();
        }
      });
      groupButtons.push(btn);
    });

    groupsHost.replaceChildren(...groupButtons);
    stageCanvas.addEventListener("click", () => {
      const item = currentChart();
      if (item) openLightbox(item.src, stageCanvas);
    });
    stageZoom.addEventListener("click", () => {
      const item = currentChart();
      if (item) openLightbox(item.src, stageZoom);
    });
    selectGroup(0);
  }

  function setupThemeToggle() {
    const toggle = byId("theme-toggle");
    const label = byId("theme-toggle-label");
    if (!toggle) return;

    function getTheme() {
      return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    }

    function applyTheme(theme, persist) {
      document.documentElement.setAttribute("data-theme", theme);
      const isDark = theme === "dark";
      toggle.setAttribute("aria-pressed", String(isDark));
      toggle.setAttribute("aria-label", isDark ? "切换到浅色主题" : "切换到深色主题");
      if (label) label.textContent = isDark ? "浅色" : "深色";
      if (persist) {
        try {
          localStorage.setItem("portfolio_theme", theme);
        } catch (e) {}
      }
    }

    applyTheme(getTheme(), false);
    toggle.addEventListener("click", () => {
      applyTheme(getTheme() === "dark" ? "light" : "dark", true);
    });
  }

  function buildLinkRow(label, links, isSecondary) {
    return el(
      "div",
      isSecondary ? "link-row is-secondary" : "link-row",
      el("span", "link-row-label", label),
      ...links.map((item) => anchor(`${item.label} ↗`, item.url)),
    );
  }

  function buildLeadBar(leadText) {
    if (!leadText) return "";
    return el(
      "div",
      "proj-lead",
      el("span", "proj-lead-label", "产品定位"),
      el("p", "", renderRichText(leadText)),
    );
  }

  function buildModules(modules, fallbackHighlights) {
    if (Array.isArray(modules) && modules.length > 0) {
      return el(
        "div",
        "proj-mod-list",
        ...modules.map((mod) => el(
          "section",
          "proj-mod",
          el("h4", "proj-mod-title", mod.title),
          el(
            "div",
            "proj-mod-rows",
            ...mod.rows.map(({ kind, tag, text }) => el(
              "div",
              "proj-mod-row",
              el("span", `mod-pill pill-${kind || "arch"}`, tag),
              el("p", "proj-mod-text", renderRichText(text)),
            )),
          ),
        )),
      );
    }
    return buildHighlights(fallbackHighlights || []);
  }

  function buildHighlights(highlights) {
    return el(
      "ul",
      "project-highlights",
      ...highlights.map(({ tag, text }) => el(
        "li",
        "highlight-item",
        el("span", "highlight-tag", tag),
        el("p", "highlight-text", text),
      )),
    );
  }

  function buildArchBlock(imageSpec) {
    const img = el("img");
    img.src = imageSpec.src;
    img.alt = imageSpec.alt;

    const trigger = el("button", "arch-trigger", img);
    trigger.type = "button";
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.setAttribute("aria-label", `放大查看 ${imageSpec.title}`);
    trigger.addEventListener("click", () => openLightbox(imageSpec.src, trigger));

    const zoom = el("button", "stage-zoom", "放大架构图");
    zoom.type = "button";
    zoom.setAttribute("aria-haspopup", "dialog");
    zoom.addEventListener("click", () => openLightbox(imageSpec.src, zoom));

    return el(
      "figure",
      "arch-block",
      trigger,
      el("figcaption", "arch-bar", el("span", "", imageSpec.caption), zoom),
    );
  }

  function renderProjects() {
    const { foc, hub } = data.projects;

    // Project 1: foc-joint-servo
    const focSpecs = el(
      "dl",
      "spec-table",
      ...foc.specs.map(({ label, value }) => el("div", "spec-row", el("dt", "", label), el("dd", "", value))),
    );

    const layerTable = el(
      "div",
      "data-table-wrap",
      el(
        "table",
        "data-table",
        el("thead", "", el("tr", "", ...["目录", "职责与内容", "硬件关系与测试"].map((text) => {
          const th = el("th", "", text);
          th.scope = "col";
          return th;
        }))),
        el(
          "tbody",
          "",
          ...foc.layers.map(([path, desc, boundary]) => {
            const th = el("th", "mono", path);
            th.scope = "row";
            return el("tr", "", th, el("td", "", desc), el("td", "", boundary));
          }),
        ),
      ),
    );

    const milestoneStrip = el(
      "ol",
      "milestone-strip",
      ...foc.milestones.map(({ code, status, label }) => el(
        "li",
        status === "active" ? "milestone-step is-active" : "milestone-step",
        el("span", "milestone-code mono", code),
        el("span", "milestone-label", label),
      )),
    );

    const focDrawer = buildDrawer(
      "展开硬件配置、五层代码目录与 M0～v2.0 进度",
      "",
      focSpecs,
      el("h4", "sub-heading", "代码分层"),
      layerTable,
      el("h4", "sub-heading", "阶段进度（M0～M5 与标定已实测，v2.0 待实机验证）"),
      milestoneStrip,
    );

    const focBlock = el(
      "article",
      "project-block",
      el(
        "div",
        "project-header",
        el("h3", "project-name mono", anchor(foc.name, foc.repoUrl)),
        el("span", "project-status", foc.status),
      ),
      el("p", "project-subtitle", foc.subtitle),
      buildLeadBar(foc.lead),
      buildModules(foc.modules, foc.highlights),
      buildArchBlock(foc.architectureImage),
      focDrawer,
      el(
        "div",
        "link-groups",
        buildLinkRow("源码与实测文档：", foc.docLinks, false),
        buildLinkRow("辅助示意（控制时序交互与 3D 装机，不替代台架实测）：", foc.demoLinks, true),
      ),
    );

    // Project 2: can-motion-hub
    const nodeTable = el(
      "div",
      "data-table-wrap",
      el(
        "table",
        "data-table",
        el("thead", "", el("tr", "", ...["节点", "主控与硬件平台", "角色与终端电阻"].map((text) => {
          const th = el("th", "", text);
          th.scope = "col";
          return th;
        }))),
        el(
          "tbody",
          "",
          ...hub.nodes.map(([node, hw, role]) => {
            const th = el("th", "mono", node);
            th.scope = "row";
            return el("tr", "", th, el("td", "", hw), el("td", "", role));
          }),
        ),
      ),
    );

    const hubDrawer = buildDrawer(
      "展开三板节点拓扑表、实测清单与待深化项",
      "",
      nodeTable,
      el("h4", "sub-heading", "已测通过项（2026-12-23～24 三板联调）"),
      el("ul", "plain-list", ...hub.verified.map((item) => el("li", "", item))),
      el("h4", "sub-heading", "后续深化项"),
      el("ul", "plain-list planned", ...hub.planned.map((item) => el("li", "", item))),
    );

    const hubBlock = el(
      "article",
      "project-block",
      el(
        "div",
        "project-header",
        el("h3", "project-name mono", anchor(hub.name, hub.repoUrl)),
        el("span", "project-status", hub.status),
      ),
      el("p", "project-subtitle", hub.subtitle),
      buildLeadBar(hub.lead),
      buildModules(hub.modules, hub.highlights),
      buildArchBlock(hub.architectureImage),
      hubDrawer,
      el(
        "div",
        "link-groups",
        buildLinkRow("源码与实测文档：", hub.docLinks, false),
        buildLinkRow("辅助示意（3D 装机模型，不替代实测结论）：", hub.demoLinks, true),
      ),
    );

    byId("projects-content").replaceChildren(focBlock, hubBlock);
  }

  function renderCases() {
    const rows = data.cases.map((item) => {
      const results = el(
        "dl",
        "case-results",
        ...item.results.map(({ value, label }) => el(
          "div",
          "",
          el("dd", "mono", value),
          el("dt", "", label),
        )),
      );

      const metaCol = el("div", "case-meta", el("h3", "case-title", item.title), results);

      if (item.lightboxSrc && item.lightboxLabel) {
        const figBtn = el("button", "case-figure-link", `${item.lightboxLabel} ↗`);
        figBtn.type = "button";
        figBtn.setAttribute("aria-haspopup", "dialog");
        figBtn.addEventListener("click", () => openLightbox(item.lightboxSrc, figBtn));
        metaCol.append(figBtn);
      }

      const steps = el(
        "dl",
        "case-steps",
        ...[
          ["现象", item.symptom],
          ["根因与改法", item.action],
          ["复测", item.verify],
        ].map(([label, text]) => el("div", "case-step", el("dt", "", label), el("dd", "", renderRichText(text)))),
      );

      return el("article", "case-row", metaCol, steps);
    });

    byId("cases-content").replaceChildren(el("div", "case-list", ...rows));
  }

  function renderEvidence() {
    const { categories, rows, secondaryGallery, boundaries } = data.evidence;
    const LEVELS = { bench: "台架实测", host: "主机单测" };

    const tablist = el("div", "tablist");
    tablist.setAttribute("role", "tablist");
    tablist.setAttribute("aria-label", "按类别筛选实测数据");

    const tbody = el("tbody");
    const buttons = [];
    let currentKey = "core";

    function renderRows(key) {
      currentKey = key;
      let filtered;
      if (key === "core") {
        filtered = rows.filter((row) => row.core);
      } else if (key === "all") {
        filtered = rows;
      } else {
        filtered = rows.filter((row) => row.category === key);
      }

      tbody.replaceChildren(
        ...filtered.map(({ name, result, level }) => {
          const th = el("th", "", name);
          th.scope = "row";
          return el(
            "tr",
            "",
            th,
            el("td", "", result),
            el("td", `status-cell ${level}`, LEVELS[level] || level),
          );
        }),
      );
      buttons.forEach(({ key: btnKey, node }) => {
        const selected = btnKey === currentKey;
        node.setAttribute("aria-selected", String(selected));
        node.tabIndex = selected ? 0 : -1;
      });
    }

    categories.forEach(({ key, label }, idx) => {
      const btn = el("button", "tab-btn", label);
      btn.type = "button";
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(idx === 0));
      btn.tabIndex = idx === 0 ? 0 : -1;
      btn.addEventListener("click", () => renderRows(key));
      btn.addEventListener("keydown", (event) => {
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
          event.preventDefault();
          const next = (idx + (event.key === "ArrowRight" ? 1 : -1) + categories.length) % categories.length;
          renderRows(categories[next].key);
          buttons[next].node.focus();
        }
      });
      buttons.push({ key, node: btn });
      tablist.append(btn);
    });

    const toolbar = el(
      "div",
      "evidence-toolbar",
      tablist,
      el(
        "div",
        "evidence-links",
        anchor("FOC 完整日志 ↗", data.meta.focLogUrl, "text-link"),
        anchor("三板 CAN 日志 ↗", data.meta.canLogUrl, "text-link"),
      ),
    );

    const table = el(
      "div",
      "data-table-wrap",
      el(
        "table",
        "data-table bench-table",
        el("thead", "", el("tr", "", ...["测试项", "工况与实测结果", "证据等级"].map((text) => {
          const th = el("th", "", text);
          th.scope = "col";
          return th;
        }))),
        tbody,
      ),
    );

    renderRows("core");

    const galleryGrid = el(
      "div",
      "gallery-grid",
      ...secondaryGallery.map((item) => {
        const img = el("img");
        img.src = item.src;
        img.alt = item.alt;
        img.loading = "lazy";

        const trigger = el(
          "button",
          "gallery-trigger",
          el("span", "gallery-frame", img),
          el("span", "gallery-meta",
            el("span", "gallery-title", item.title),
            el("span", "gallery-caption", item.caption)),
        );
        trigger.type = "button";
        trigger.setAttribute("aria-haspopup", "dialog");
        trigger.setAttribute("aria-label", `放大查看 ${item.title}`);
        trigger.addEventListener("click", () => openLightbox(item.src, trigger));
        return el("figure", "gallery-item", trigger);
      }),
    );

    const galleryDrawer = buildDrawer(
      `展开项目一（foc-joint-servo）其余 ${secondaryGallery.length} 张底层实测波形与台架截图`,
      "",
      galleryGrid,
    );

    const boundariesDrawer = buildDrawer(
      `展开已知硬件边界与未验证范围（${boundaries.length} 条声明）`,
      "is-boundary",
      el("ul", "boundaries-list", ...boundaries.map((text) => el("li", "", text))),
    );

    byId("evidence-content").replaceChildren(
      toolbar,
      table,
      el("div", "drawer-stack", galleryDrawer, boundariesDrawer),
    );
  }

  function renderBackground() {
    const { experience, skills } = data.background;
    const expCol = el(
      "div",
      "background-col",
      el("h3", "", experience.heading),
      el("p", "exp-period", experience.period),
      el("ul", "plain-list", ...experience.bullets.map((text) => el("li", "", renderRichText(text)))),
    );

    const skillCol = el(
      "div",
      "background-col",
      el("h3", "", "核心技术与验证工具"),
      el(
        "dl",
        "skill-list",
        ...skills.map(({ label, value }) => el("div", "skill-row", el("dt", "", label), el("dd", "", renderRichText(value)))),
      ),
    );

    byId("background-content").replaceChildren(el("div", "background-grid", expCol, skillCol));
  }

  function setupNavigation() {
    const navLists = [...document.querySelectorAll("[data-nav]")].map((nav) => {
      const links = data.nav.map(({ id, label }) => anchor(label, `#${id}`, "nav-link"));
      nav.replaceChildren(...links);
      return links;
    });

    const targets = data.nav.map(({ id }) => byId(id));
    const topbar = byId("topbar");
    const mobileNav = document.querySelector(".mobile-nav");
    let active = -1;

    function mark() {
      const headerHeight = topbar ? topbar.getBoundingClientRect().height : 58;
      const offset = headerHeight + 32;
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
      navLists.forEach((links) => {
        if (active >= 0 && links[active]) links[active].removeAttribute("aria-current");
        if (links[next]) links[next].setAttribute("aria-current", "location");
      });
      active = next;
      const mobileLinks = navLists[1];
      if (mobileNav && mobileLinks && mobileLinks[next] && mobileNav.offsetHeight) {
        const navRect = mobileNav.getBoundingClientRect();
        const itemRect = mobileLinks[next].getBoundingClientRect();
        if (itemRect.left < navRect.left || itemRect.right > navRect.right) {
          mobileNav.scrollLeft += (itemRect.left + itemRect.right - navRect.left - navRect.right) / 2;
        }
      }
    }

    mark();
    window.addEventListener("scroll", mark, { passive: true });
    window.addEventListener("resize", mark);
  }

  function setupPrintDrawers() {
    let openedForPrint = [];
    window.addEventListener("beforeprint", () => {
      openedForPrint = [...document.querySelectorAll("details.detail-drawer:not([open])")];
      openedForPrint.forEach((node) => { node.open = true; });
    });
    window.addEventListener("afterprint", () => {
      openedForPrint.forEach((node) => { node.open = false; });
      openedForPrint = [];
    });
  }

  setupThemeToggle();
  renderOverview();
  renderProjects();
  renderCases();
  renderEvidence();
  renderBackground();
  setupNavigation();
  setupPrintDrawers();
})();
