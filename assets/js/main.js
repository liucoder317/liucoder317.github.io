"use strict";

(() => {
  const profile = window.PROFILE_DATA;
  const byId = (id) => document.getElementById(id);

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

  function button(label, action) {
    const node = element("button", "button", label);
    node.type = "button";
    node.addEventListener("click", action);
    return node;
  }

  function imageCard(item, openImage, architecture = false) {
    const image = element("img");
    image.src = item.src;
    image.alt = item.alt;
    if (!architecture) image.loading = "lazy";
    const title = element("span", "media-title mono", item.title);
    const caption = element("span", "media-description", item.caption);
    const icon = element("span", "expand-icon", "↗");
    icon.setAttribute("aria-hidden", "true");
    const card = element("button", architecture ? "media-card architecture" : "media-card",
      element("span", "media-frame", image),
      element("span", "media-caption", element("span", "", title, caption), icon));
    card.type = "button";
    card.setAttribute("aria-haspopup", "dialog");
    card.setAttribute("aria-label", `放大查看 ${item.title}`);
    card.addEventListener("click", () => openImage(item, card));
    return element("figure", "", card);
  }

  function renderOverview({ paragraphs, kpis }) {
    const cards = kpis.map(({ value, label, note }) => element("li", "kpi",
      element("span", "kpi-value mono", value),
      element("span", "kpi-label", label),
      element("span", "kpi-note mono", note)));
    byId("overview-content").replaceChildren(
      element("div", "overview-copy", ...paragraphs.map((text) => element("p", "", text))),
      element("ul", "kpi-grid", ...cards));
  }

  function renderFlagship(project, openImage) {
    const hardware = element("dl", "spec-list", ...project.hardwareSpecs.map(({ label, value }) =>
      element("div", "", element("dt", "", label), element("dd", "", value))));
    const layers = element("dl", "layer-list", ...project.layers.map(({ path, description }) =>
      element("div", "", element("dt", "mono", path), element("dd", "", description))));
    const statuses = { done: "已验证", active: "进行中", planned: "计划" };
    const roadmap = element("ol", "roadmap", ...project.roadmap.map(({ code, status, label }) =>
      element("li", "", element("span", "roadmap-code mono", code),
        element("span", "", label), element("span", `badge ${status}`, statuses[status]))));
    const documents = element("div", "doc-links", ...project.docLinks.map(({ label, url }) =>
      link(label, url, "button")));

    byId("flagship-content").replaceChildren(
      element("article", "panel flagship-card",
        element("div", "project-topline",
          element("span", "badge active mono", project.status),
          element("span", "badge mono", project.license)),
        element("h3", "project-name mono", link(project.name, project.repoUrl)),
        element("p", "project-subtitle", project.subtitle),
        element("p", "project-summary", project.summary),
        documents),
      imageCard(project.architectureImage, openImage, true),
      element("div", "spec-grid",
        element("div", "panel detail-panel", element("h3", "", "硬件规格"), hardware),
        element("div", "panel detail-panel", element("h3", "", "固件分层"), layers)),
      element("div", "panel detail-panel roadmap-panel", element("h3", "", "开发路线图"), roadmap));
  }

  function renderEvidence({ benchTable, gallery, knownBoundaries }, openImage) {
    const table = element("table", "bench-table",
      element("caption", "", "台架验收 · M1–M2"),
      element("thead", "", element("tr", "", ...["项目", "目标", "实测结果"].map((label) => {
        const heading = element("th", "", label);
        heading.scope = "col";
        return heading;
      }))),
      element("tbody", "", ...benchTable.map(([name, target, result]) => {
        const heading = element("th", "", name);
        heading.scope = "row";
        return element("tr", "", heading, element("td", "", target), element("td", "", result));
      })));
    const tableWrap = element("div", "table-wrap panel", table);
    tableWrap.tabIndex = 0;
    tableWrap.setAttribute("role", "region");
    tableWrap.setAttribute("aria-label", "台架验收数据表");
    byId("evidence-content").replaceChildren(tableWrap,
      element("div", "evidence-grid", ...gallery.map((item) => imageCard(item, openImage))),
      element("div", "panel detail-panel boundaries", element("h3", "", "已知边界与待验证项"),
        element("ul", "", ...knownBoundaries.map((text) => element("li", "", text)))));
  }

  function renderStack(groups) {
    byId("stack-content").replaceChildren(element("div", "stack-grid",
      ...groups.map(({ label, items }) => element("div", "panel detail-panel",
        element("h3", "mono", label),
        element("ul", "tags", ...items.map((item) => element("li", "", item)))))));
  }

  function renderProjects(projects) {
    const cards = projects.map(({ code, name, tag, status, repoUrl, summary }) =>
      element("article", "panel project-card",
        element("div", "project-topline", element("span", "mono project-code", code),
          element("span", "badge done mono", status)),
        element("h3", "project-name mono", link(name, repoUrl)),
        element("p", "project-subtitle", tag),
        element("p", "project-summary", summary),
        link("查看仓库 ↗", repoUrl, "button")));

    byId("projects-content").replaceChildren(element("div", "project-list", ...cards));
  }

  function renderContact({ githubUrl, githubLabel, email, location, note }) {
    const actions = element("div", "contact-actions", link(githubLabel + " ↗", githubUrl, "button primary"));
    const panel = element("div", "panel detail-panel contact-panel", element("p", "", note), actions);
    if (location) panel.append(element("p", "location", location));
    if (email) {
      const feedback = element("span", "copy-feedback");
      feedback.setAttribute("role", "status");
      let feedbackTimer;
      const copy = button("复制邮箱", () => {
        const write = navigator.clipboard?.writeText(email) ?? Promise.reject();
        write.then(
          () => { feedback.textContent = "已复制"; },
          () => { feedback.textContent = "复制失败，请手动选择邮箱地址。"; },
        ).finally(() => {
          clearTimeout(feedbackTimer);
          feedbackTimer = setTimeout(() => { feedback.textContent = ""; }, 2500);
        });
      });
      actions.append(link(email, "mailto:" + email, "button"), copy, feedback);
    }
    byId("contact-content").replaceChildren(panel);
  }

  function setupLightbox(images) {
    const dialog = byId("lightbox");
    const image = byId("lightbox-image");
    let index = 0;
    let trigger;

    function show(offset) {
      index = (index + offset + images.length) % images.length;
      const item = images[index];
      image.loading = index === 0 ? "eager" : "lazy";
      image.src = item.src;
      image.alt = item.alt;
      image.classList.toggle("architecture-image", index === 0);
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
      index = images.indexOf(item);
      show(0);
      dialog.showModal();
    };
  }

  function setupNavigation(sections) {
    const lists = [...document.querySelectorAll("[data-nav]")].map((nav) => {
      const links = sections.map(({ id, code, label }) => {
        const number = element("span", "nav-code mono", code);
        number.setAttribute("aria-hidden", "true");
        const item = link("", "#" + id, "nav-link");
        item.append(number, element("span", "", label));
        return item;
      });
      nav.append(...links);
      return links;
    });
    const targets = sections.map(({ id }) => byId(id));
    const mobileNav = document.querySelector(".mobile-nav");
    let active = -1;
    let observer;

    function mark() {
      const offset = mobileNav.offsetHeight + 32;
      const atBottom = window.scrollY > 0 &&
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      let next = 0;
      if (atBottom) {
        next = targets.length - 1;
      } else {
        targets.forEach((section, index) => {
          if (section.getBoundingClientRect().top <= offset) next = index;
        });
      }
      if (next === active) return;
      lists.forEach((links) => {
        if (active >= 0) links[active].removeAttribute("aria-current");
        links[next].setAttribute("aria-current", "location");
      });
      active = next;
      const currentLink = lists[1][next];
      if (mobileNav.offsetHeight) {
        const navRect = mobileNav.getBoundingClientRect();
        const itemRect = currentLink.getBoundingClientRect();
        if (itemRect.left < navRect.left || itemRect.right > navRect.right) {
          mobileNav.scrollLeft += (itemRect.left + itemRect.right - navRect.left - navRect.right) / 2;
        }
      }
    }

    function observe() {
      observer?.disconnect();
      const offset = mobileNav.offsetHeight + 32;
      const tail = Math.max(0, window.innerHeight - offset - 1);
      observer = new IntersectionObserver(mark, { rootMargin: `-${offset}px 0px -${tail}px 0px` });
      targets.forEach((section) => observer.observe(section));
      mark();
    }

    observe();
    window.addEventListener("resize", observe);
    // 短章节可能在页面底部无法到达观察线，用滚动结束位置补齐。
    window.addEventListener("scroll", mark, { passive: true });
  }

  function scopeRenderer(canvas, context) {
    const cycle = 2 * Math.PI;
    let channels;
    let grid;
    let axis;
    let width;
    let height;

    function resize() {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const pixelRatio = window.devicePixelRatio || 1;
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      const colors = getComputedStyle(canvas);
      channels = ["--ch-a", "--ch-b", "--ch-c"].map((name) => colors.getPropertyValue(name).trim());
      grid = colors.getPropertyValue("--scope-grid").trim();
      axis = colors.getPropertyValue("--scope-axis").trim();
    }

    function draw(angle, sineMode) {
      context.clearRect(0, 0, width, height);
      const left = 10.5;
      const top = 10.5;
      const plotWidth = width - 21;
      const plotHeight = height - 21;
      if (plotWidth <= 0 || plotHeight <= 0) return;

      context.lineWidth = 1;
      context.strokeStyle = grid;
      context.beginPath();
      for (let i = 0; i <= 12; i += 1) {
        const x = left + i * plotWidth / 12;
        context.moveTo(x, top);
        context.lineTo(x, top + plotHeight);
      }
      for (let i = 0; i <= 6; i += 1) {
        const y = top + i * plotHeight / 6;
        context.moveTo(left, y);
        context.lineTo(left + plotWidth, y);
      }
      context.stroke();
      const middle = top + plotHeight / 2;
      context.strokeStyle = axis;
      context.beginPath();
      context.moveTo(left, middle);
      context.lineTo(left + plotWidth, middle);
      context.stroke();

      const traces = channels.map(() => new Path2D());
      for (let i = 0; i <= 192; i += 1) {
        const theta = angle + cycle * i / 192;
        const phase = [Math.sin(theta), Math.sin(theta - cycle / 3), Math.sin(theta + cycle / 3)];
        const zero = -0.5 * (Math.max(...phase) + Math.min(...phase));
        phase.forEach((voltage, channel) => {
          const duty = 0.5 + 0.5 * 0.92 * (voltage + zero);
          const level = sineMode ? 0.5 + 0.43 * voltage : duty;
          const x = left + plotWidth * i / 192;
          const y = top + plotHeight * (1 - level);
          if (i === 0) traces[channel].moveTo(x, y);
          else traces[channel].lineTo(x, y);
        });
      }
      context.lineWidth = 1.7;
      traces.forEach((trace, channel) => {
        context.strokeStyle = channels[channel];
        context.stroke(trace);
      });
    }

    return { draw, resize };
  }

  function setupScope() {
    const canvas = byId("scope-canvas");
    const context = canvas.getContext("2d");
    if (!context) return () => {};
    byId("scope").hidden = false;
    const { draw, resize } = scopeRenderer(canvas, context);
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const mode = byId("scope-mode");
    const run = byId("scope-run");
    const indicator = byId("scope-indicator");
    const angleDisplay = byId("scope-angle");
    let sineMode = false;
    let wantsAnimation = true;
    let angle = 0;
    let frame = 0;
    let previousTime;

    function redraw() {
      draw(angle, sineMode);
      angleDisplay.textContent = String(Math.floor(angle * 180 / Math.PI)).padStart(3, "0");
    }

    function animate(time) {
      if (previousTime !== undefined) {
        angle = (angle + (time - previousTime) * 0.00055) % (2 * Math.PI);
      }
      previousTime = time;
      redraw();
      frame = requestAnimationFrame(animate);
    }

    function updateRun() {
      cancelAnimationFrame(frame);
      previousTime = undefined;
      const running = wantsAnimation && !reducedMotion.matches && !document.hidden;
      run.disabled = reducedMotion.matches;
      run.textContent = indicator.textContent = running ? "RUN" : "HOLD";
      run.setAttribute("aria-pressed", String(running));
      indicator.classList.toggle("running", running);
      if (running) frame = requestAnimationFrame(animate);
      else redraw();
    }

    const refresh = () => { resize(); redraw(); };
    mode.addEventListener("click", () => {
      sineMode = !sineMode;
      mode.textContent = sineMode ? "3Φ" : "SVPWM";
      mode.setAttribute("aria-pressed", String(sineMode));
      byId("scope-channels").querySelectorAll("span").forEach((channel, index) => {
        channel.textContent = (sineMode ? "I" : "T") + "abc"[index];
      });
      canvas.setAttribute("aria-label", sineMode ? "Ia、Ib、Ic 三相正弦模拟波形" : "Ta、Tb、Tc 三相 SVPWM 占空比模拟波形");
      redraw();
    });
    run.addEventListener("click", () => { wantsAnimation = !wantsAnimation; updateRun(); });
    document.addEventListener("visibilitychange", updateRun);
    reducedMotion.addEventListener("change", updateRun);
    new ResizeObserver(refresh).observe(canvas);
    window.addEventListener("resize", refresh);
    refresh();
    updateRun();
    return refresh;
  }

  function setupTheme(refreshScope) {
    const root = document.documentElement;
    const control = byId("theme-button");
    function sync() {
      const dark = root.dataset.theme === "scope";
      byId("theme-label").textContent = dark ? "SCOPE" : "PAPER";
      control.setAttribute("aria-pressed", String(dark));
    }
    control.addEventListener("click", () => {
      root.dataset.theme = root.dataset.theme === "scope" ? "paper" : "scope";
      sync();
      refreshScope();
      try {
        localStorage.setItem("liucoder317-theme", root.dataset.theme);
      } catch (error) {
        if (error.name !== "SecurityError" && error.name !== "QuotaExceededError") throw error;
      }
    });
    sync();
    control.hidden = false;
  }

  byId("doc-code").textContent = profile.meta.docCode;
  byId("handle").textContent = profile.meta.handle;
  byId("role").textContent = profile.meta.role;
  byId("tagline").textContent = profile.meta.tagline;
  byId("availability").textContent = profile.meta.status;
  byId("rail-actions").append(link("GitHub ↗", profile.contact.githubUrl, "button"),
    button("打印 / PDF", () => window.print()));
  const hasProjects = Array.isArray(profile.moreProjects) && profile.moreProjects.length > 0;
  const visibleSections = profile.nav
    .filter(({ id }) => id !== "projects" || hasProjects)
    .map((section, index) => ({ ...section, code: String(index + 1).padStart(2, "0") }));
  visibleSections.forEach(({ id, code, label }) => {
    const number = element("span", "section-code mono", code);
    number.setAttribute("aria-hidden", "true");
    byId(id + "-title").replaceChildren(number, label);
  });
  const openImage = setupLightbox([profile.flagship.architectureImage, ...profile.evidence.gallery]);
  renderOverview(profile.overview);
  renderFlagship(profile.flagship, openImage);
  renderEvidence(profile.evidence, openImage);
  renderStack(profile.stack);
  if (hasProjects) {
    renderProjects(profile.moreProjects);
    byId("projects").hidden = false;
  }
  renderContact(profile.contact);
  setupTheme(setupScope());
  setupNavigation(visibleSections);
})();
