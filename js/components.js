/**
 * ============================================================================
 * REUSABLE WEB COMPONENTS & INTERACTIVE CONTROLLERS
 * Driven exclusively by window.PORTFOLIO_DATA (from js/data.js)
 * ============================================================================
 */

(function () {
  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) {
    console.error("PORTFOLIO_DATA not loaded. Ensure js/data.js is included before js/components.js.");
    return;
  }

  /* --------------------------------------------------------------------------
   * 1. UTILITY HELPERS
   * -------------------------------------------------------------------------- */
  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(message) {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const toast = document.createElement("div");
    toast.className =
      "px-4 py-2.5 rounded-xl bg-slate-900 text-white font-mono text-xs shadow-lg border border-slate-700 transition-all duration-300";
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      setTimeout(() => toast.remove(), 300);
    }, 2400);
  }

  function copyTextToClipboard(text, label = "Copied to clipboard") {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard
        .writeText(text)
        .then(() => showToast(`✓ ${label}`))
        .catch(() => fallbackCopy(text, label));
    } else {
      fallbackCopy(text, label);
    }
  }

  function fallbackCopy(text, label) {
    const tempInput = document.createElement("textarea");
    tempInput.value = text;
    tempInput.style.position = "fixed";
    tempInput.style.opacity = "0";
    document.body.appendChild(tempInput);
    tempInput.select();
    try {
      document.execCommand("copy");
      showToast(`✓ ${label}`);
    } catch {
      showToast("Unable to copy text");
    }
    document.body.removeChild(tempInput);
  }

  /* --------------------------------------------------------------------------
   * 2. CUSTOM WEB COMPONENTS
   * -------------------------------------------------------------------------- */

  // Component 1: <project-card>
  class ProjectCard extends HTMLElement {
    set data(project) {
      this._project = project;
      this.render();
    }

    render() {
      const p = this._project;
      if (!p) return;

      const isProgress = p.status.toLowerCase().includes("progress");
      const statusBadge = isProgress
        ? `<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono accent-pill">
             <span class="w-1.5 h-1.5 rounded-full bg-sky-600 live-dot"></span>${escapeHtml(p.status)}
           </span>`
        : `<span class="px-2.5 py-0.5 rounded-full text-[11px] font-mono neutral-pill">${escapeHtml(p.status)}</span>`;

      this.className = "block h-full";
      this.innerHTML = `
        <article class="clean-card rounded-2xl p-6 h-full flex flex-col justify-between group">
          <div class="space-y-4">
            <div class="flex items-center justify-between gap-2">
              <span class="text-xs font-mono font-medium text-sky-700">${escapeHtml(p.category)}</span>
              ${statusBadge}
            </div>

            <h3 class="text-lg font-bold text-slate-900 group-hover:text-sky-800 transition-colors leading-snug">
              ${escapeHtml(p.title)}
            </h3>

            <p class="text-sm text-slate-600 leading-relaxed">
              ${escapeHtml(p.summary)}
            </p>

            <div class="flex flex-wrap gap-1.5 pt-1">
              ${p.metrics
                .map(
                  (m) => `
                <span class="px-2 py-0.5 rounded bg-slate-50 border border-slate-200 font-mono text-[11px] text-slate-700">
                  ${escapeHtml(m)}
                </span>`
                )
                .join("")}
            </div>
          </div>

          <div class="pt-5 mt-5 border-t border-slate-200 space-y-3.5">
            <div class="flex flex-wrap gap-1.5">
              ${p.techStack
                .map(
                  (t) => `
                <span class="text-[11px] font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                  #${escapeHtml(t)}
                </span>`
                )
                .join("")}
            </div>

            <!-- Required GitHub Repo & Live Architecture Diagram Links -->
            <div class="grid grid-cols-2 gap-2">
              <a href="${escapeHtml(p.githubUrl)}"
                 target="_blank"
                 rel="noopener noreferrer"
                 class="py-2 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 text-xs font-mono font-medium text-slate-700 flex items-center justify-center gap-1.5 transition-colors">
                <span>GitHub Repo</span>
                <span aria-hidden="true">↗</span>
              </a>
              <a href="${escapeHtml(p.diagramUrl)}"
                 class="open-diagram-btn py-2 px-3 rounded-xl border border-sky-200 bg-sky-50/70 hover:bg-sky-100/70 text-xs font-mono font-medium text-sky-800 flex items-center justify-center gap-1.5 transition-colors">
                <span>Live Diagram</span>
                <span aria-hidden="true">◈</span>
              </a>
            </div>

            <button type="button"
                    class="inspect-project-btn w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-mono font-semibold text-white flex items-center justify-between transition-colors">
              <span>Inspect Architecture & Highlights</span>
              <span>→</span>
            </button>
          </div>
        </article>
      `;

      this.querySelector(".inspect-project-btn").addEventListener("click", () => {
        openProjectModal(p);
      });

      this.querySelector(".open-diagram-btn").addEventListener("click", (e) => {
        e.preventDefault();
        openDiagramModal(p);
      });
    }
  }
  customElements.define("project-card", ProjectCard);

  // Component 2: <experience-item>
  class ExperienceItem extends HTMLElement {
    set data(exp) {
      this._exp = exp;
      this.render();
    }

    render() {
      const e = this._exp;
      if (!e) return;

      this.className = "block";
      this.innerHTML = `
        <div class="clean-card rounded-2xl p-6 sm:p-8 relative overflow-hidden">
          <div class="absolute left-0 top-0 bottom-0 w-1 bg-slate-900"></div>
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-200 pb-4 mb-5">
            <div>
              <div class="flex flex-wrap items-center gap-2.5">
                <h3 class="text-xl font-bold text-slate-900">${escapeHtml(e.role)}</h3>
                <span class="text-sky-700 font-bold">@ ${escapeHtml(e.company)}</span>
                <span class="px-2.5 py-0.5 rounded-full text-[11px] font-mono accent-pill">
                  ${escapeHtml(e.badge)}
                </span>
              </div>
              <p class="text-xs font-mono text-slate-500 mt-1">${escapeHtml(e.location)}</p>
            </div>
            <div class="font-mono text-xs px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 self-start md:self-auto">
              ${escapeHtml(e.period)}
            </div>
          </div>

          <ul class="space-y-2.5 text-sm text-slate-700 leading-relaxed mb-5">
            ${e.achievements
              .map(
                (item) => `
              <li class="flex items-start gap-2.5">
                <span class="text-sky-700 font-mono mt-0.5">▹</span>
                <span>${escapeHtml(item)}</span>
              </li>`
              )
              .join("")}
          </ul>

          <div class="flex flex-wrap gap-2 pt-2">
            ${e.tags
              .map(
                (tag) => `
              <span class="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 font-mono text-xs text-slate-700">
                ${escapeHtml(tag)}
              </span>`
              )
              .join("")}
          </div>
        </div>
      `;
    }
  }
  customElements.define("experience-item", ExperienceItem);

  // Component 3: <skill-group>
  class SkillGroup extends HTMLElement {
    set data(group) {
      this._group = group;
      this.render();
    }

    render() {
      const g = this._group;
      if (!g) return;

      this.className = "block h-full";
      this.innerHTML = `
        <div class="clean-card rounded-2xl p-5 h-full space-y-3.5">
          <div class="flex items-center gap-2.5">
            <span class="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-sm font-mono text-slate-800">
              ${escapeHtml(g.icon)}
            </span>
            <h3 class="font-bold text-slate-900 text-base">${escapeHtml(g.category)}</h3>
          </div>
          <div class="flex flex-wrap gap-2">
            ${g.skills
              .map(
                (skill) => `
              <span class="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 hover:border-sky-300 hover:text-sky-900 transition-colors">
                ${escapeHtml(skill)}
              </span>`
              )
              .join("")}
          </div>
        </div>
      `;
    }
  }
  customElements.define("skill-group", SkillGroup);

  // Component 4: <cert-badge>
  class CertBadge extends HTMLElement {
    set data(cert) {
      this._cert = cert;
      this.render();
    }

    render() {
      const c = this._cert;
      if (!c) return;

      this.className = "block";
      this.innerHTML = `
        <div class="clean-card rounded-2xl p-5 flex items-start justify-between gap-3 h-full">
          <div class="space-y-1.5">
            <span class="inline-block px-2 py-0.5 rounded font-mono text-[10px] accent-pill">
              VERIFIED • ${escapeHtml(c.issuer.toUpperCase())}
            </span>
            <h4 class="font-bold text-slate-900 text-sm leading-snug">${escapeHtml(c.title)}</h4>
          </div>
          <span class="font-mono text-xs text-slate-400 shrink-0">#${escapeHtml(c.code)}</span>
        </div>
      `;
    }
  }
  customElements.define("cert-badge", CertBadge);

  /* --------------------------------------------------------------------------
   * 3. RENDERERS: METRICS, MEDALLION LAB + PLAYGROUND, PROJECTS, RESUME
   * -------------------------------------------------------------------------- */
  function renderMetrics() {
    const container = document.getElementById("metrics-bar");
    if (!container) return;
    container.innerHTML = DATA.metrics
      .map(
        (m) => `
      <div class="clean-card rounded-2xl p-5">
        <div class="text-2xl sm:text-3xl font-extrabold font-mono text-slate-900">${escapeHtml(m.value)}</div>
        <div class="text-sm font-semibold text-slate-800 mt-1">${escapeHtml(m.label)}</div>
        <div class="text-xs text-slate-500 mt-0.5">${escapeHtml(m.subtext)}</div>
      </div>`
      )
      .join("");
  }

  // Medallion Lab State: "stages" (0..3) OR "playground"
  let labMode = "stages"; // "stages" | "playground"
  let activeStageIndex = 0;
  let playgroundMode = "spark-sql"; // "spark-sql" | "delta-merge"
  let selectedSeason = "2024";
  let selectedBatch = "batch_2024_r22";

  function renderMedallionLab() {
    const tabsContainer = document.getElementById("medallion-tabs");
    const stagePanel = document.getElementById("medallion-stage-panel");
    const playgroundPanel = document.getElementById("medallion-playground-panel");
    if (!tabsContainer || !stagePanel || !playgroundPanel) return;

    const stageButtons = DATA.medallionStages
      .map((stage, idx) => {
        const isActive = labMode === "stages" && idx === activeStageIndex;
        return `
          <button type="button" data-stage-idx="${idx}"
            class="medallion-tab text-left p-4 rounded-xl border transition-all ${
              isActive
                ? "bg-slate-900 text-white border-slate-900 shadow-md"
                : "bg-white text-slate-900 border-slate-200 hover:border-slate-300"
            }">
            <div class="flex items-center justify-between font-mono text-xs mb-1">
              <span class="${isActive ? "text-sky-300 font-bold" : "text-slate-400"}">STAGE ${escapeHtml(stage.step)}</span>
              <span class="${isActive ? "text-slate-400" : "text-slate-300"}">→</span>
            </div>
            <div class="font-bold text-sm">${escapeHtml(stage.title)}</div>
            <div class="text-xs mt-0.5 ${isActive ? "text-slate-300" : "text-slate-500"}">${escapeHtml(stage.subtitle)}</div>
          </button>`;
      })
      .join("");

    const isPlaygroundActive = labMode === "playground";
    const playgroundTabBtn = `
      <button type="button" id="open-playground-tab"
        class="text-left p-4 rounded-xl border transition-all ${
          isPlaygroundActive
            ? "bg-sky-700 text-white border-sky-700 shadow-md"
            : "bg-sky-50/70 text-slate-900 border-sky-200 hover:border-sky-300"
        }">
        <div class="flex items-center justify-between font-mono text-xs mb-1">
          <span class="${isPlaygroundActive ? "text-sky-100 font-bold" : "text-sky-700 font-bold"}">STAGE 05 • LIVE</span>
          <span>▶</span>
        </div>
        <div class="font-bold text-sm">SQL / PySpark Playground</div>
        <div class="text-xs mt-0.5 ${isPlaygroundActive ? "text-sky-100" : "text-slate-600"}">
          F1 RANK() &amp; Delta MERGE
        </div>
      </button>`;

    tabsContainer.innerHTML = stageButtons + playgroundTabBtn;

    if (labMode === "stages") {
      stagePanel.classList.remove("hidden");
      playgroundPanel.classList.add("hidden");
      renderMedallionStageDetails();
    } else {
      stagePanel.classList.add("hidden");
      playgroundPanel.classList.remove("hidden");
      renderPlayground();
    }

    tabsContainer.querySelectorAll(".medallion-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        labMode = "stages";
        activeStageIndex = Number(btn.dataset.stageIdx);
        renderMedallionLab();
      });
    });

    document.getElementById("open-playground-tab").addEventListener("click", () => {
      labMode = "playground";
      renderMedallionLab();
    });
  }

  function renderMedallionStageDetails() {
    const detailsContainer = document.getElementById("medallion-details");
    const filenameEl = document.getElementById("medallion-code-filename");
    const codeBlockEl = document.getElementById("medallion-code-block");
    const activeStage = DATA.medallionStages[activeStageIndex];

    detailsContainer.innerHTML = `
      <div class="inline-block px-2.5 py-1 rounded font-mono text-xs accent-pill">
        STAGE ${escapeHtml(activeStage.step)} • ${escapeHtml(activeStage.subtitle)}
      </div>
      <h3 class="text-xl font-bold text-slate-900">${escapeHtml(activeStage.title)}</h3>
      <p class="text-sm text-slate-600 leading-relaxed">${escapeHtml(activeStage.description)}</p>
      <div class="space-y-2 pt-2">
        <div class="text-xs font-mono uppercase text-slate-400">Engineering Controls:</div>
        <ul class="space-y-2 text-xs sm:text-sm text-slate-700">
          ${activeStage.keyPatterns
            .map(
              (pt) => `
            <li class="flex items-start gap-2">
              <span class="text-sky-700 font-mono">✓</span>
              <span>${escapeHtml(pt)}</span>
            </li>`
            )
            .join("")}
        </ul>
      </div>
    `;

    filenameEl.textContent = activeStage.filename;
    codeBlockEl.textContent = activeStage.code;
  }

  function renderPlayground() {
    const panel = document.getElementById("medallion-playground-panel");
    const isSql = playgroundMode === "spark-sql";
    const activeSnippet = isSql ? DATA.playground.sparkSql : DATA.playground.deltaMerge;

    let outputHtml = "";
    let controlsHtml = "";

    if (isSql) {
      const rows = DATA.playground.sparkSql.seasons[selectedSeason] || [];
      controlsHtml = `
        <div class="flex flex-wrap items-center gap-2">
          <label for="pg-season-select" class="text-xs font-mono text-slate-500">WHERE season =</label>
          <select id="pg-season-select" class="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-mono text-slate-800 focus:outline-none focus:border-sky-600">
            <option value="2024" ${selectedSeason === "2024" ? "selected" : ""}>2024</option>
            <option value="2023" ${selectedSeason === "2023" ? "selected" : ""}>2023</option>
          </select>
          <button id="pg-run-btn" type="button" class="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-mono font-semibold transition-colors">
            ▶ Execute Spark SQL
          </button>
        </div>
      `;

      outputHtml = `
        <div class="flex items-center justify-between text-[11px] font-mono text-slate-500 pb-2 border-b border-slate-200">
          <span>RESULT: gold.vw_driver_standings (Season ${escapeHtml(selectedSeason)})</span>
          <span class="text-sky-700">5 rows • Spark SQL 3.5 • 0.38s</span>
        </div>
        <div class="overflow-x-auto mt-2">
          <table class="w-full text-left font-mono text-xs border-collapse">
            <thead>
              <tr class="border-b border-slate-200 text-slate-500">
                <th class="py-2 pr-3">rank</th>
                <th class="py-2 pr-3">driver_name</th>
                <th class="py-2 pr-3">constructor</th>
                <th class="py-2 pr-3 text-right">points</th>
                <th class="py-2 pr-3 text-right">wins</th>
                <th class="py-2 text-right">podiums</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-slate-800">
              ${rows
                .map(
                  (r) => `
                <tr>
                  <td class="py-2 pr-3 font-bold text-sky-700">#${r.championship_rank}</td>
                  <td class="py-2 pr-3 font-semibold">${escapeHtml(r.driver_name)}</td>
                  <td class="py-2 pr-3 text-slate-600">${escapeHtml(r.constructor_name)}</td>
                  <td class="py-2 pr-3 text-right font-bold">${r.total_points}</td>
                  <td class="py-2 pr-3 text-right">${r.wins}</td>
                  <td class="py-2 text-right">${r.podiums}</td>
                </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>
      `;
    } else {
      const batch = DATA.playground.deltaMerge.batches[selectedBatch];
      controlsHtml = `
        <div class="flex flex-wrap items-center gap-2">
          <label for="pg-batch-select" class="text-xs font-mono text-slate-500">batch_id =</label>
          <select id="pg-batch-select" class="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-mono text-slate-800 focus:outline-none focus:border-sky-600">
            <option value="batch_2024_r22" ${selectedBatch === "batch_2024_r22" ? "selected" : ""}>batch_2024_r22 (Fact Upsert)</option>
            <option value="batch_2024_r23_rerun" ${selectedBatch === "batch_2024_r23_rerun" ? "selected" : ""}>batch_2024_r23_rerun (Idempotent Rerun)</option>
          </select>
          <button id="pg-run-btn" type="button" class="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-mono font-semibold transition-colors">
            ▶ Simulate Delta MERGE
          </button>
        </div>
      `;

      outputHtml = `
        <div class="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-500 pb-2 border-b border-slate-200">
          <span>TARGET: ${escapeHtml(batch.targetTable)}</span>
          <span class="text-sky-700">${escapeHtml(batch.stats.durationSec)}</span>
        </div>
        <div class="grid grid-cols-3 gap-2 my-3 font-mono text-xs">
          <div class="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
            <div class="text-[10px] text-slate-500">ROWS SCANNED</div>
            <div class="font-bold text-slate-900 text-sm">${batch.stats.rowsRead}</div>
          </div>
          <div class="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
            <div class="text-[10px] text-slate-500">MATCHED (UPDATE)</div>
            <div class="font-bold text-sky-700 text-sm">${batch.stats.matchedUpdated}</div>
          </div>
          <div class="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
            <div class="text-[10px] text-slate-500">NOT MATCHED (INSERT)</div>
            <div class="font-bold text-slate-900 text-sm">${batch.stats.newlyInserted}</div>
          </div>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left font-mono text-[11px] border-collapse">
            <thead>
              <tr class="border-b border-slate-200 text-slate-500">
                <th class="py-1.5 pr-2">merge_key</th>
                <th class="py-1.5 pr-2">action</th>
                <th class="py-1.5 pr-2">created_timestamp</th>
                <th class="py-1.5">updated_timestamp</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-slate-800">
              ${batch.rows
                .map(
                  (r) => `
                <tr>
                  <td class="py-2 pr-2 font-medium">${escapeHtml(r.key)}</td>
                  <td class="py-2 pr-2">
                    <span class="px-1.5 py-0.5 rounded text-[10px] ${
                      r.op === "INSERT"
                        ? "bg-slate-900 text-white"
                        : "bg-sky-50 text-sky-800 border border-sky-200"
                    }">${escapeHtml(r.op)}</span>
                  </td>
                  <td class="py-2 pr-2 text-slate-600">${escapeHtml(r.created_ts)}</td>
                  <td class="py-2 text-slate-600">${escapeHtml(r.updated_ts)}</td>
                </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>
      `;
    }

    panel.innerHTML = `
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div class="flex flex-wrap items-center gap-2">
          <button type="button" id="toggle-sql-mode"
            class="px-3.5 py-2 rounded-lg text-xs font-mono font-semibold transition-colors ${
              isSql
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }">
            1. F1 RANK() OVER Spark SQL
          </button>
          <button type="button" id="toggle-merge-mode"
            class="px-3.5 py-2 rounded-lg text-xs font-mono font-semibold transition-colors ${
              !isSql
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }">
            2. write_to_gold Delta MERGE
          </button>
        </div>
        ${controlsHtml}
      </div>

      <p class="text-sm text-slate-600 leading-relaxed pt-4">${escapeHtml(activeSnippet.description)}</p>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 items-start">
        <div class="lg:col-span-6 code-surface rounded-xl overflow-hidden">
          <div class="code-header flex items-center justify-between px-4 py-2.5">
            <span class="font-mono text-xs text-slate-700 font-medium">${escapeHtml(activeSnippet.filename)}</span>
            <button id="copy-playground-code" type="button"
              class="text-xs font-mono text-slate-600 hover:text-slate-900 px-2.5 py-1 rounded bg-white border border-slate-200 transition-colors">
              Copy Code
            </button>
          </div>
          <pre class="p-4 text-xs font-mono text-slate-800 overflow-x-auto leading-relaxed max-h-[380px]"><code>${escapeHtml(activeSnippet.code)}</code></pre>
        </div>

        <div class="lg:col-span-6 bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          ${outputHtml}
        </div>
      </div>
    `;

    document.getElementById("toggle-sql-mode").addEventListener("click", () => {
      playgroundMode = "spark-sql";
      renderPlayground();
    });

    document.getElementById("toggle-merge-mode").addEventListener("click", () => {
      playgroundMode = "delta-merge";
      renderPlayground();
    });

    document.getElementById("copy-playground-code").addEventListener("click", () => {
      copyTextToClipboard(activeSnippet.code, "Playground snippet copied!");
    });

    const seasonSel = document.getElementById("pg-season-select");
    if (seasonSel) {
      seasonSel.addEventListener("change", (e) => {
        selectedSeason = e.target.value;
        renderPlayground();
      });
    }

    const batchSel = document.getElementById("pg-batch-select");
    if (batchSel) {
      batchSel.addEventListener("change", (e) => {
        selectedBatch = e.target.value;
        renderPlayground();
      });
    }

    const runBtn = document.getElementById("pg-run-btn");
    if (runBtn) {
      runBtn.addEventListener("click", () => {
        showToast(isSql ? `✓ Executed Spark SQL for Season ${selectedSeason}` : `✓ Simulated Delta MERGE for ${selectedBatch}`);
      });
    }
  }

  // Projects Renderer with Category Filters
  let activeProjectFilter = "All";
  function renderProjects() {
    const filtersContainer = document.getElementById("project-filters");
    const gridContainer = document.getElementById("projects-grid");
    if (!filtersContainer || !gridContainer) return;

    const categories = ["All", ...new Set(DATA.projects.map((p) => p.category))];
    filtersContainer.innerHTML = categories
      .map((cat) => {
        const active = cat === activeProjectFilter;
        return `
          <button type="button" data-cat="${escapeHtml(cat)}"
            class="filter-btn px-3.5 py-1.5 rounded-lg text-xs font-mono transition-all ${
              active
                ? "bg-slate-900 text-white font-semibold"
                : "bg-white text-slate-600 border border-slate-200 hover:border-slate-300"
            }">
            ${escapeHtml(cat)}
          </button>`;
      })
      .join("");

    const filtered =
      activeProjectFilter === "All"
        ? DATA.projects
        : DATA.projects.filter((p) => p.category === activeProjectFilter);

    gridContainer.innerHTML = "";
    filtered.forEach((project) => {
      const card = document.createElement("project-card");
      card.data = project;
      gridContainer.appendChild(card);
    });

    filtersContainer.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeProjectFilter = btn.dataset.cat;
        renderProjects();
      });
    });
  }

  // Project Detail Modal
  function openProjectModal(project) {
    const modal = document.getElementById("project-modal");
    document.getElementById("modal-title").textContent = project.title;
    document.getElementById("modal-badges").innerHTML = `
      <span class="px-2.5 py-0.5 rounded font-mono text-xs accent-pill">${escapeHtml(project.category)}</span>
      <span class="px-2.5 py-0.5 rounded font-mono text-xs neutral-pill">${escapeHtml(project.status)}</span>
    `;

    document.getElementById("modal-body").innerHTML = `
      <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs text-slate-800">
        <span class="text-slate-400 block mb-1">DATA FLOW TOPOLOGY:</span>
        ${escapeHtml(project.architectureFlow)}
      </div>
      <p class="text-slate-700">${escapeHtml(project.summary)}</p>
      <div>
        <h4 class="font-mono text-xs uppercase text-slate-500 mb-2.5">Implementation Highlights</h4>
        <ul class="space-y-2.5 text-slate-700">
          ${project.highlights
            .map(
              (h) => `
            <li class="flex items-start gap-2.5">
              <span class="text-sky-700 font-mono mt-0.5">▹</span>
              <span>${escapeHtml(h)}</span>
            </li>`
            )
            .join("")}
        </ul>
      </div>
      <div class="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200">
        <div class="flex flex-wrap gap-1.5">
          ${project.techStack
            .map(
              (t) => `
            <span class="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 font-mono text-xs text-slate-700">${escapeHtml(t)}</span>`
            )
            .join("")}
        </div>
        <a href="${escapeHtml(project.githubUrl)}" target="_blank" rel="noopener noreferrer"
           class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-mono text-xs font-semibold">
          Open GitHub Repo ↗
        </a>
      </div>
    `;

    modal.classList.remove("hidden");
    modal.classList.add("flex");
  }

  // Live Architecture Diagram Modal
  function openDiagramModal(project) {
    const modal = document.getElementById("diagram-modal");
    document.getElementById("diagram-modal-title").textContent = `${project.title} — Architecture`;
    document.getElementById("diagram-modal-flow").textContent = project.architectureFlow;

    const nodesContainer = document.getElementById("diagram-modal-nodes");
    nodesContainer.innerHTML = project.diagramNodes
      .map(
        (node, idx) => `
      <div class="flex flex-col md:flex-row items-stretch md:items-center gap-3 flex-1">
        <div class="arch-node flex-1 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
          <div class="flex items-center justify-between font-mono text-[10px]">
            <span class="text-sky-700 font-bold">NODE ${escapeHtml(node.step)}</span>
            <span class="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-600">${escapeHtml(node.layer)}</span>
          </div>
          <div class="font-bold text-sm text-slate-900">${escapeHtml(node.title)}</div>
          <div class="text-xs text-slate-600 leading-snug">${escapeHtml(node.role)}</div>
        </div>
        ${
          idx < project.diagramNodes.length - 1
            ? `<div class="hidden md:flex items-center justify-center text-slate-400 font-mono text-sm">→</div>
               <div class="flex md:hidden items-center justify-center text-slate-400 font-mono text-sm">↓</div>`
            : ""
        }
      </div>`
      )
      .join("");

    const repoLink = document.getElementById("diagram-modal-github");
    repoLink.href = project.githubUrl;

    modal.classList.remove("hidden");
    modal.classList.add("flex");
  }

  // Experience, Skills, Certifications, Education, Contact
  function renderResumeSections() {
    const expContainer = document.getElementById("experience-list");
    if (expContainer) {
      expContainer.innerHTML = "";
      DATA.experience.forEach((exp) => {
        const el = document.createElement("experience-item");
        el.data = exp;
        expContainer.appendChild(el);
      });
    }

    const skillsContainer = document.getElementById("skills-grid");
    if (skillsContainer) {
      skillsContainer.innerHTML = "";
      DATA.skillGroups.forEach((group) => {
        const el = document.createElement("skill-group");
        el.data = group;
        skillsContainer.appendChild(el);
      });
    }

    const certsContainer = document.getElementById("certifications-grid");
    if (certsContainer) {
      certsContainer.innerHTML = "";
      DATA.certifications.forEach((cert) => {
        const el = document.createElement("cert-badge");
        el.data = cert;
        certsContainer.appendChild(el);
      });
    }
  }

  // Printable / Downloadable Resume Sheet Renderer (Driven by PORTFOLIO_DATA)
  function renderPrintableResume() {
    const container = document.getElementById("resume-sheet-content");
    if (!container) return;

    const p = DATA.profile;
    const edu = DATA.education;

    container.innerHTML = `
      <header class="border-b border-slate-300 pb-4 mb-5">
        <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 uppercase">${escapeHtml(p.name)}</h1>
        <p class="text-xs sm:text-sm text-slate-700 mt-1.5 font-mono">
          ${escapeHtml(p.location)} | ${escapeHtml(p.phone)} | ${escapeHtml(p.email)} |
          <a href="${escapeHtml(p.linkedin)}" target="_blank" rel="noopener noreferrer" class="text-sky-700 underline">${escapeHtml(p.linkedinDisplay)}</a>
        </p>
      </header>

      <section class="mb-5">
        <h2 class="resume-section-heading">Professional Summary</h2>
        <p class="text-xs sm:text-sm text-slate-800 leading-relaxed">${escapeHtml(p.summary)}</p>
      </section>

      <section class="mb-5">
        <h2 class="resume-section-heading">Technical Skills</h2>
        <ul class="space-y-1 text-xs sm:text-sm text-slate-800">
          ${DATA.skillGroups
            .map(
              (g) => `
            <li>
              <strong class="text-slate-900">${escapeHtml(g.category)}:</strong>
              ${escapeHtml(g.skills.join(", "))}
            </li>`
            )
            .join("")}
        </ul>
      </section>

      <section class="mb-5">
        <h2 class="resume-section-heading">Professional Experience</h2>
        ${DATA.experience
          .map(
            (e) => `
          <div class="mb-3">
            <div class="flex flex-wrap items-baseline justify-between gap-2 mb-1.5">
              <strong class="text-sm text-slate-900">${escapeHtml(e.role)} | ${escapeHtml(e.company)} | ${escapeHtml(e.location)}</strong>
              <span class="text-xs font-mono text-slate-700">${escapeHtml(e.period)}</span>
            </div>
            <ul class="list-disc pl-5 space-y-1 text-xs sm:text-sm text-slate-800 leading-relaxed">
              ${e.achievements.map((a) => `<li>${escapeHtml(a)}</li>`).join("")}
            </ul>
          </div>`
          )
          .join("")}
      </section>

      <section class="mb-5">
        <h2 class="resume-section-heading">Projects</h2>
        <div class="space-y-3">
          ${DATA.projects
            .map(
              (proj, i) => `
            <div>
              <div class="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                <strong class="text-xs sm:text-sm text-slate-900">${i + 1}. ${escapeHtml(proj.title)} (${escapeHtml(proj.techStack.slice(0, 3).join(", "))})</strong>
                <span class="text-[11px] font-mono text-slate-600">${escapeHtml(proj.status)}</span>
              </div>
              <ul class="list-disc pl-5 space-y-1 text-xs sm:text-sm text-slate-800 leading-relaxed">
                ${proj.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("")}
              </ul>
            </div>`
            )
            .join("")}
        </div>
      </section>

      <section class="mb-5">
        <h2 class="resume-section-heading">Certifications</h2>
        <ul class="list-disc pl-5 space-y-1 text-xs sm:text-sm text-slate-800">
          ${DATA.certifications.map((c) => `<li>${escapeHtml(c.title)}</li>`).join("")}
        </ul>
      </section>

      <section>
        <h2 class="resume-section-heading">Education</h2>
        <p class="text-xs sm:text-sm text-slate-900">
          <strong>${escapeHtml(edu.degree)}</strong> – ${escapeHtml(edu.institution)} (${escapeHtml(edu.period)}), ${escapeHtml(edu.cgpa)}
        </p>
      </section>
    `;
  }

  function downloadPlainTextResume() {
    const p = DATA.profile;
    const edu = DATA.education;
    const lines = [
      p.name.toUpperCase(),
      `${p.location} | ${p.phone} | ${p.email} | ${p.linkedinDisplay}`,
      "",
      "PROFESSIONAL SUMMARY",
      p.summary,
      "",
      "TECHNICAL SKILLS",
      ...DATA.skillGroups.map((g) => `- ${g.category}: ${g.skills.join(", ")}`),
      "",
      "PROFESSIONAL EXPERIENCE",
      ...DATA.experience.flatMap((e) => [
        `${e.role} | ${e.company} | ${e.location} | ${e.period}`,
        ...e.achievements.map((a) => `  * ${a}`)
      ]),
      "",
      "PROJECTS",
      ...DATA.projects.flatMap((proj, idx) => [
        `${idx + 1}. ${proj.title} (${proj.status})`,
        `   Repo: ${proj.githubUrl}`,
        ...proj.highlights.map((h) => `  * ${h}`)
      ]),
      "",
      "CERTIFICATIONS",
      ...DATA.certifications.map((c) => `- ${c.title}`),
      "",
      "EDUCATION",
      `${edu.degree} - ${edu.institution} (${edu.period}), ${edu.cgpa}`
    ];

    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "Vamshi_Krishna_Yegishetty_Data_Engineer_Resume.txt";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast("✓ Downloaded Resume (.txt)");
  }

  /* --------------------------------------------------------------------------
   * 4. FLOWING DATA SYMBOLS, LETTERS & REGEX CANVAS (LEFT->RIGHT, TOP->BOTTOM)
   * -------------------------------------------------------------------------- */
  function initDataFlowCanvas() {
    const canvas = document.getElementById("telemetry-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    window.addEventListener("resize", () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    const tokens = DATA.backgroundTokens || ["SELECT *", "\\d+", "λ", "Σ", "->"];
    const particleCount = Math.min(48, Math.max(26, Math.floor((width * height) / 36000)));

    const particles = Array.from({ length: particleCount }, () => ({
      text: tokens[Math.floor(Math.random() * tokens.length)],
      x: Math.random() * width,
      y: Math.random() * height,
      // Strict left-to-right (vx > 0) and top-to-bottom (vy > 0) flow
      vx: 0.22 + Math.random() * 0.42,
      vy: 0.16 + Math.random() * 0.34,
      fontSize: 11 + Math.floor(Math.random() * 4),
      alpha: 0.045 + Math.random() * 0.065
    }));

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function drawFrame() {
      ctx.clearRect(0, 0, width, height);
      ctx.textBaseline = "middle";

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        ctx.font = `500 ${p.fontSize}px "JetBrains Mono", monospace`;
        ctx.fillStyle = `rgba(15, 23, 42, ${p.alpha.toFixed(3)})`;
        ctx.fillText(p.text, p.x, p.y);

        if (!reduceMotion) {
          p.x += p.vx;
          p.y += p.vy;

          // Wrap smoothly back to top or left edge when exiting right/bottom
          if (p.x > width + 140) {
            p.x = -140;
            p.y = Math.random() * height;
          }
          if (p.y > height + 40) {
            p.y = -30;
            p.x = Math.random() * width;
          }
        }
      }

      if (!reduceMotion) {
        requestAnimationFrame(drawFrame);
      }
    }

    drawFrame();
  }

  /* --------------------------------------------------------------------------
   * 5. LIVE TELEMETRY TICKER & VIEW TOGGLES
   * -------------------------------------------------------------------------- */
  function startTelemetryTicker() {
    const throughputEl = document.getElementById("live-throughput");
    const eventsEl = document.getElementById("live-events");
    if (!throughputEl || !eventsEl) return;

    setInterval(() => {
      const gb = (101.4 + Math.random() * 7.8).toFixed(1);
      const eps = Math.floor(114 + Math.random() * 30);
      throughputEl.textContent = gb;
      eventsEl.textContent = eps;
    }, 2800);
  }

  function setupViewToggle() {
    const portfolioView = document.getElementById("portfolio-view");
    const resumeView = document.getElementById("resume-view");
    const navToggleBtn = document.getElementById("toggle-resume-view-btn");
    const heroToggleBtn = document.getElementById("hero-resume-btn");
    const backBtn = document.getElementById("back-to-portfolio-btn");
    const printBtn = document.getElementById("print-resume-btn");
    const downloadTxtBtn = document.getElementById("download-resume-txt-btn");

    let isResumeMode = false;

    function setResumeMode(enabled) {
      isResumeMode = enabled;
      if (enabled) {
        portfolioView.classList.add("hidden");
        resumeView.classList.remove("hidden");
        if (navToggleBtn) navToggleBtn.textContent = "← Portfolio View";
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        resumeView.classList.add("hidden");
        portfolioView.classList.remove("hidden");
        if (navToggleBtn) navToggleBtn.textContent = "Resume View";
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }

    if (navToggleBtn) {
      navToggleBtn.addEventListener("click", () => setResumeMode(!isResumeMode));
    }
    if (heroToggleBtn) {
      heroToggleBtn.addEventListener("click", () => setResumeMode(true));
    }
    if (backBtn) {
      backBtn.addEventListener("click", () => setResumeMode(false));
    }
    if (printBtn) {
      printBtn.addEventListener("click", () => window.print());
    }
    if (downloadTxtBtn) {
      downloadTxtBtn.addEventListener("click", downloadPlainTextResume);
    }
  }

  function bindModalClose(modalId, closeBtnId) {
    const modal = document.getElementById(modalId);
    const closeBtn = document.getElementById(closeBtnId);
    if (!modal || !closeBtn) return;

    const close = () => {
      modal.classList.add("hidden");
      modal.classList.remove("flex");
    };

    closeBtn.addEventListener("click", close);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) close();
    });
  }

  /* --------------------------------------------------------------------------
   * 6. APPLICATION BOOTSTRAP
   * -------------------------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    renderMetrics();
    renderMedallionLab();
    renderProjects();
    renderResumeSections();
    renderPrintableResume();
    initDataFlowCanvas();
    startTelemetryTicker();
    setupViewToggle();

    // Quick jump button to Live Query Playground inside Medallion Lab header
    const jumpPlaygroundBtn = document.getElementById("jump-playground-btn");
    if (jumpPlaygroundBtn) {
      jumpPlaygroundBtn.addEventListener("click", () => {
        labMode = "playground";
        renderMedallionLab();
      });
    }

    // Copy triggers
    const heroCopyBtn = document.getElementById("copy-email-hero");
    if (heroCopyBtn) {
      heroCopyBtn.addEventListener("click", () => {
        copyTextToClipboard(DATA.profile.email, "Email copied to clipboard");
      });
    }

    document.querySelectorAll(".copy-trigger").forEach((btn) => {
      btn.addEventListener("click", () => {
        copyTextToClipboard(btn.dataset.copy, `Copied ${btn.dataset.copy}`);
      });
    });

    const copyStageBtn = document.getElementById("copy-medallion-code");
    if (copyStageBtn) {
      copyStageBtn.addEventListener("click", () => {
        const code = DATA.medallionStages[activeStageIndex].code;
        copyTextToClipboard(code, "Code snippet copied!");
      });
    }

    // Modals
    bindModalClose("project-modal", "close-project-modal");
    bindModalClose("diagram-modal", "close-diagram-modal");
    bindModalClose("schema-guide-modal", "close-schema-modal");

    const openSchemaBtn = document.getElementById("open-schema-guide-btn");
    const schemaModal = document.getElementById("schema-guide-modal");
    if (openSchemaBtn && schemaModal) {
      openSchemaBtn.addEventListener("click", () => {
        schemaModal.classList.remove("hidden");
        schemaModal.classList.add("flex");
      });
    }

    // Contact form submission
    const contactForm = document.getElementById("contact-form");
    if (contactForm) {
      contactForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("sender-name").value.trim();
        const email = document.getElementById("sender-email").value.trim();
        const msg = document.getElementById("sender-message").value.trim();
        const subject = encodeURIComponent(`Data Engineer Opportunity — From ${name}`);
        const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${msg}`);
        showToast("✓ Opening mail client...");
        window.location.href = `mailto:${DATA.profile.email}?subject=${subject}&body=${body}`;
      });
    }
  });
})();
