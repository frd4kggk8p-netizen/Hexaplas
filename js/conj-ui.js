/* Conjugar GR — Experiencia guiada estilo Babbel/Busuu:
   Plan de hoy con botón único + 6 niveles sucesivos con requisito de desbloqueo + lección en 3 pasos */
(function () {
  const D = window.CONJ_DATA;
  const E = window.CONJ_ENGINE;

  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const st = E.loadState();

  // Estado efímero de sesión
  const RT = {
    step: 1,          // 1: Contexto · 2: Tabla · 3: Frases · 4: Completada
    idx: 0,           // celda activa en pizarra
    checked: false,   // si celda/frase actual ya fue comprobada
    results: {},      // { [rowIdx]: true|false }
    strokes: [],      // trazos actuales en pizarra
    kbDone: false,
    kbVals: {},
    cuadRev: {},
    drillIdx: 0,
    drillAns: "",
    drillRes: null,
    drillScore: [0, 0],
    lastAcc: 100,
    justUnlocked: null,
    vq: ""
  };

  const getTable = id => D.TABLES.find(t => t.id === id) || D.TABLES[0];

  function resetSession(step) {
    RT.step = step || 1;
    RT.idx = 0;
    RT.checked = false;
    RT.results = {};
    RT.strokes = [];
    RT.kbDone = false;
    RT.kbVals = {};
    RT.cuadRev = {};
    RT.drillIdx = 0;
    RT.drillAns = "";
    RT.drillRes = null;
    RT.drillScore = [0, 0];
    RT.justUnlocked = null;
  }

  function colorParts(parts) {
    const [pre, stem, suf, end] = parts;
    return (
      (pre ? `<span class="cg-pre">${esc(pre)}</span>` : "") +
      (stem ? `<span class="cg-stem">${esc(stem)}</span>` : "") +
      (suf ? `<span class="cg-suf">${esc(suf)}</span>` : "") +
      (end ? `<span class="cg-end">${esc(end)}</span>` : "")
    );
  }

  function capa1TargetText(parts) {
    const [pre, , suf, end] = parts;
    return (pre ? pre + " · " : "") + (suf + end || "—");
  }

  function capa1ClueHtml(parts, hasPre) {
    const [pre, stem, suf, end] = parts;
    const preSlot = hasPre || pre ? `<span class="cg-slot">${pre ? "pre" : "·"}</span>` : "";
    const endSlot = suf || end ? `<span class="cg-slot">suf/des</span>` : "";
    return `${preSlot}<span class="cg-stem">${esc(stem)}</span>${endSlot}`;
  }

  function cgNav() {
    const vCount = Object.keys(D.VERBS).length;
    return [
      ["plan", "Plan y niveles", st.tab !== "verbos"],
      ["verbos", `Verbos (${vCount})`, st.tab === "verbos"]
    ].map(([k, label, on]) => `<button class="${on ? "on" : ""}" data-cg-tab="${k}">${esc(label)}</button>`).join("");
  }

  // ==================== VISTA PRINCIPAL: PLAN DE HOY + 6 NIVELES ====================
  function renderPlan() {
    const plan = E.todayPlan(st);
    const ni = plan.nextItem;
    const nextTable = getTable(ni.tableId);
    const nextVerb = D.VERBS[nextTable.verbId];
    const pctToday = Math.min(100, Math.round((plan.doneToday / plan.target) * 100));
    const expandedId = st.openLevel || plan.activeLevel.id;

    let ctaLabel = "▶ Empezar plan de hoy";
    if (plan.doneToday > 0 && !plan.completedToday) {
      ctaLabel = `▶ Continuar plan de hoy (${plan.doneToday}/${plan.target})`;
    } else if (plan.completedToday) {
      ctaLabel = "✓ Plan de hoy completado · Hacer lección extra";
    }

    const heroHtml = `<section class="cg-hero">
      <div class="cg-hero-top">
        <span class="cg-eyebrow">Nivel ${ni.level.num} (${esc(ni.level.badge)}) · ${esc(ni.level.title)}</span>
        <span class="cg-badge">${ni.kind === "repaso" ? "Repaso incluido" : `Lección ${ni.indexInLevel}/${ni.level.total}`} · Hoy ${plan.doneToday}/${plan.target}</span>
      </div>
      <h2 class="cg-hero-title">${ni.kind === "repaso" ? "Repaso rápido: " : ""}${esc(nextTable.title)}</h2>
      <p class="cg-hero-sub"><b>${esc(nextVerb.lemma)}</b> — ${esc(nextVerb.es)} · 3 pasos (~5 min: contexto, tabla en ${esc(st.inputMode)} y frases)</p>
      <div class="cg-bar-track"><div class="cg-bar-fill" style="width:${pctToday}%"></div></div>
      <button class="cg-cta" data-cg-open="${nextTable.id}">${esc(ctaLabel)}</button>
      <div class="cg-hero-foot">
        <span>Meta diaria: <button class="cg-linkbtn" data-cg-goal="1">${plan.target} ${plan.target === 1 ? "ejercicio" : "ejercicios"}/día</button> · Modo: <b>${esc(st.inputMode)}</b></span>
        <span>${plan.dueCount ? `${plan.dueCount} repaso${plan.dueCount === 1 ? "" : "s"} para consolidar` : "Sin atrasos acumulados"}</span>
      </div>
    </section>`;

    const levelsHtml = plan.levels.map((lv, idx) => {
      const isActive = lv.id === plan.activeLevel.id && lv.unlocked && !lv.completed;
      const isOpen = lv.unlocked && (lv.id === expandedId);
      const nextLv = plan.levels[idx + 1];
      const cls = `cg-lv ${!lv.unlocked ? "locked" : lv.completed ? "done" : isActive ? "active" : ""}`;
      const icon = !lv.unlocked ? "🔒" : lv.completed ? "✓" : String(lv.num);
      const pctReq = Math.min(100, Math.round((lv.done / lv.req) * 100));

      let reqHtml = "";
      if (!lv.unlocked) {
        reqHtml = `<div class="cg-lv-req">
          <span>🔒 Completa <b>${lv.needFromPrev}</b> ejercicio${lv.needFromPrev === 1 ? "" : "s"} más del Nivel ${lv.num - 1} para desbloquear este nivel.</span>
        </div>`;
      } else if (nextLv) {
        reqHtml = `<div class="cg-lv-req">
          <span>${lv.passedReq
            ? `✓ Requisito cumplido (${lv.done}/${lv.req}) · <b>Nivel ${nextLv.num} desbloqueado</b>`
            : `Para desbloquear el Nivel ${nextLv.num}: <b>${lv.done}/${lv.req}</b> ejercicios necesarios`}</span>
          <div class="cg-bar-track" style="width:140px;margin:0"><div class="cg-bar-fill" style="width:${pctReq}%"></div></div>
        </div>`;
      }

      const bodyHtml = isOpen ? `<div class="cg-lv-body">
        ${lv.tables.map((tid, tIdx) => {
          const t = getTable(tid);
          const v = D.VERBS[t.verbId];
          const p = st.srs[tid];
          const isDone = p && p.passes > 0;
          const isNext = tid === lv.nextTableId && !isDone;
          return `<button class="cg-step-row ${isDone ? "ok" : isNext ? "next" : ""}" data-cg-open="${tid}">
            <span class="cg-step-idx">${isDone ? "✓" : tIdx + 1}</span>
            <span class="cg-step-info">
              <div class="cg-step-title">${esc(t.title)}</div>
              <div class="cg-step-sub">${esc(v.lemma)} · ${esc(v.es)}</div>
            </span>
            <span class="cg-badge">${isDone ? (p.lastAcc != null ? p.lastAcc + "%" : "Hecho") : isNext ? "Siguiente" : "Abrir"}</span>
          </button>`;
        }).join("")}
      </div>` : "";

      return `<div class="${cls}">
        <div class="cg-lv-head" ${lv.unlocked ? `data-cg-exp="${lv.id}"` : ""}>
          <div class="cg-lv-num">${icon}</div>
          <div class="cg-lv-meta">
            <div class="cg-lv-title">Nivel ${lv.num} · ${esc(lv.title)} <span class="cg-badge">${esc(lv.badge)}</span></div>
            <div class="cg-lv-desc">${esc(lv.desc)}</div>
          </div>
          <div class="cg-lv-stat"><b>${lv.done}/${lv.total}</b><br>${!lv.unlocked ? "Bloqueado" : lv.completed ? "Completado" : isOpen ? "Ocultar ▴" : "Ver ▾"}</div>
        </div>
        ${reqHtml}
        ${bodyHtml}
      </div>`;
    }).join("");

    return `<div class="cg-shell">
      ${heroHtml}
      <div style="display:flex;justify-content:space-between;align-items:baseline;margin:4px 2px 6px">
        <strong style="font:700 1.05rem var(--serif)">Ruta de niveles</strong>
        <span class="mut" style="font-size:.82rem">Cada nivel desbloquea el siguiente al cumplir su mínimo</span>
      </div>
      <div class="cg-path">${levelsHtml}</div>
      <p class="mut" style="text-align:center;font-size:.82rem;margin-top:12px">
        <button class="cg-linkbtn" data-cg-toggle="freeMode">${st.freeMode ? "Volver a bloqueo secuencial por niveles" : "Modo libre: desbloquear todos los niveles sin esperar"}</button>
      </p>
    </div>`;
  }

  // ==================== VISTA: VERBOS ====================
  function renderVerbos() {
    const q = E.stripGreek(RT.vq || "");
    const list = Object.values(D.VERBS).filter(v => {
      if (!q) return true;
      const hay = E.stripGreek(v.lemma + " " + v.parts) + " " + v.es.toLowerCase();
      return hay.includes(q);
    });
    return `<div class="bar">
      <input type="search" id="cg-vq" placeholder="Buscar verbo griego o significado…" value="${esc(RT.vq)}">
      <span class="mut">${list.length} verbos con 3 frases cada uno</span>
    </div>
    <div class="cg-vlist">${list.map(v => `
      <div class="cg-vcard">
        <div class="cg-ctx-top">
          <span class="cg-lemma">${esc(v.lemma)}</span>
          <span class="cg-badge">${esc(v.cls)}</span>
        </div>
        <div style="font-weight:600;margin:2px 0">${esc(v.es)}</div>
        <div class="cg-parts">${esc(v.parts)}</div>
        <div class="mut" style="font-size:.82rem;margin-bottom:6px">${esc(v.pie)}</div>
        <ul class="cg-exs">${v.ctx.map(x => `<li class="cg-ex">${esc(x.gr)}<span class="cg-es">${esc(x.es)}</span></li>`).join("")}</ul>
      </div>`).join("")}
    </div>`;
  }

  // ==================== RENDER DE TABLAS ====================
  function renderTableHtml(table, rows, activeIdx, mode) {
    if (table.kind === "rg4") {
      const persons = [];
      rows.forEach((r, idx) => {
        let p = persons.find(x => x.p === r.p);
        if (!p) persons.push(p = { p: r.p, cells: {} });
        p.cells[r.col] = { r, idx };
      });
      const cols = [["ind", "Indicativo"], ["imp", "Imperativo"], ["opt", "Optativo"], ["subj", "Subjuntivo"]];
      return `<div class="cg-tbl-wrap"><table class="cg-tbl">
        <tr><th>Pers.</th>${cols.map(([, nm]) => `<th>${nm}</th>`).join("")}</tr>
        ${persons.map(pr => `<tr>
          <td class="cg-p">${esc(pr.p)}</td>
          ${cols.map(([ck]) => {
            const cell = pr.cells[ck];
            return cell ? renderCellTd(table, cell.r, cell.idx, activeIdx, mode, true) : `<td class="mut">—</td>`;
          }).join("")}
        </tr>`).join("")}
      </table></div>`;
    }

    return `<div class="cg-tbl-wrap"><table class="cg-tbl">
      <tr><th>Pers.</th><th>Forma griega</th><th>Significado</th></tr>
      ${rows.map((r, idx) => `<tr class="${mode === "pizarra" && idx === activeIdx ? "cg-cur" : ""} cg-clickable" data-cg-jump="${idx}">
        <td class="cg-p">${esc(r.p)}</td>
        ${renderCellTd(table, r, idx, activeIdx, mode, false)}
        <td class="cg-gl">${esc(r.gloss)}</td>
      </tr>`).join("")}
    </table></div>`;
  }

  function renderCellTd(table, r, idx, activeIdx, mode, isRg4) {
    const res = RT.results[idx];
    const cls = (res === true ? "cg-ok " : res === false ? "cg-bad " : "") + (isRg4 && idx === activeIdx && mode === "pizarra" ? "cg-cur" : "");
    const click = isRg4 ? `class="${cls} cg-clickable" data-cg-jump="${idx}"` : `class="${cls}"`;

    if (mode === "teclado") {
      const v = RT.kbVals[idx] || { pre: "", end: "", full: "" };
      if (st.layer === 1) {
        const showPre = table.hasPre || Boolean(r.parts[0]);
        const fb = RT.kbDone ? (res ? `<div class="cg-fb ok">✓ ${colorParts(r.parts)}</div>` : `<div class="cg-fb no">→ ${colorParts(r.parts)}</div>`) : "";
        return `<td ${click}><div class="cg-kb-row">
          ${showPre ? `<input class="cg-inp cg-inp-sm" data-cg-k="${idx}:pre" placeholder="pre" value="${esc(v.pre)}" autocomplete="off" autocapitalize="off" spellcheck="false">` : ""}
          <span class="cg-stem">${esc(r.parts[1])}</span>
          <input class="cg-inp cg-inp-end" data-cg-k="${idx}:end" placeholder="suf/des" value="${esc(v.end)}" autocomplete="off" autocapitalize="off" spellcheck="false">
        </div>${fb}</td>`;
      }
      const fb = RT.kbDone ? (res ? `<div class="cg-fb ok">✓ ${colorParts(r.parts)}</div>` : `<div class="cg-fb no">→ ${colorParts(r.parts)}</div>`) : "";
      return `<td ${click}><input class="cg-inp" data-cg-k="${idx}:full" placeholder="griego o fonético…" value="${esc(v.full)}" autocomplete="off" autocapitalize="off" spellcheck="false">${fb}</td>`;
    }

    if (mode === "cuaderno") {
      if (RT.cuadRev[idx]) return `<td ${click}>${colorParts(r.parts)}</td>`;
      return `<td ${click}>${st.layer === 1 ? capa1ClueHtml(r.parts, table.hasPre) : `<span class="cg-slot" style="min-width:84px">?</span>`}</td>`;
    }

    if (res !== undefined || idx < activeIdx) return `<td ${click}>${colorParts(r.parts)}</td>`;
    if (idx === activeIdx) return `<td ${click}>${st.layer === 1 ? capa1ClueHtml(r.parts, table.hasPre) : `<span class="cg-slot" style="min-width:74px">✎</span>`}</td>`;
    return `<td ${click}><span class="mut">${st.layer === 1 ? capa1ClueHtml(r.parts, table.hasPre) : "______"}</span></td>`;
  }

  // ==================== HOJA IMPRIMIBLE DE PLANAS ====================
  function renderPrintSheet(table, verb, rows) {
    const drills = table.drills || [];
    const colRows = rows.map(r => `<tr>
      <td><b>${esc(r.p)}</b></td>
      <td style="font-size:12pt">${esc(r.full)}</td>
      <td>${esc(r.gloss)}</td>
      <td>${r.parts[0] ? "___" : ""}${esc(r.parts[1])}___</td>
      <td><div class="cg-ps-staff"></div></td>
    </tr>`).join("");
    return `<div class="cg-print-sheet">
      <h2>Hexaplas · Planas de conjugación: ${esc(table.title)}</h2>
      <p><b>Verbo:</b> ${esc(verb.lemma)} — ${esc(verb.es)} · <b>Fórmula:</b> ${esc(table.formula)} · (${esc(table.rgRef)})</p>
      <table class="cg-ps-tbl">
        <tr><th>Pers.</th><th>1. Modelo</th><th>Significado</th><th>2. Prefijo / Desinencia</th><th>3. Caligrafía completa (pauta 4 líneas)</th></tr>
        ${colRows}
      </table>
      <h3 style="margin:12px 0 4px;font-size:12pt">Frases en contexto (output forzado)</h3>
      ${drills.map((d, i) => `<div class="cg-ps-ex">${i + 1}. ${esc(d.pre)} __________________ ${esc(d.post)} <i>[${esc(d.lemma)} · ${esc(d.cue)} — ${esc(d.es)}]</i></div>`).join("")}
    </div>`;
  }

  // ==================== LECCIÓN GUIADA EN 3 PASOS ====================
  function renderLesson() {
    const table = getTable(st.tableId);
    const activeVerbId = (table.altVerbs && table.altVerbs.includes(st.verbId)) ? st.verbId : table.verbId;
    const { verb, rows } = E.instantiateTable(table, activeVerbId);
    const verbChoices = [table.verbId].concat(table.altVerbs || []);
    const lv = (D.LEVELS || []).find(l => l.tables.includes(table.id));

    const stepsMeta = [
      [1, "1. Contexto"],
      [2, "2. Tabla"],
      [3, "3. Frases"]
    ];
    const topBar = `<div class="cg-ltop">
      <button data-cg-tab="plan">← Plan</button>
      <div class="cg-stepper">
        ${stepsMeta.map(([n, lbl]) => `<button class="cg-sp ${RT.step === n ? "on" : RT.step > n ? "done" : ""}" data-cg-step="${n}">${esc(lbl)}</button>`).join("")}
      </div>
      <div style="display:flex;gap:6px;align-items:center">
        <div class="seg">
          <button class="${st.inputMode === "pizarra" ? "on" : ""}" data-cg-mode="pizarra">Pizarra</button>
          <button class="${st.inputMode === "teclado" ? "on" : ""}" data-cg-mode="teclado">Teclado</button>
          <button class="${st.inputMode === "cuaderno" ? "on" : ""}" data-cg-mode="cuaderno">Cuaderno</button>
        </div>
        <details class="cg-opts">
          <summary>⚙</summary>
          <div class="cg-opts-pop">
            <label>Dificultad tabla
              <select id="cg-layer-sel">
                <option value="1" ${st.layer === 1 ? "selected" : ""}>Capa 1 · Prefijo y desinencia</option>
                <option value="2" ${st.layer === 2 ? "selected" : ""}>Capa 2 · Forma completa</option>
              </select>
            </label>
            ${verbChoices.length > 1 ? `<label>Verbo de práctica
              <select id="cg-verb-sel">${verbChoices.map(vid => `<option value="${vid}" ${vid === verb.id ? "selected" : ""}>${esc(D.VERBS[vid].lemma)}</option>`).join("")}</select>
            </label>` : ""}
            <button data-cg-toggle="strict">${st.strict ? "Acentos: estricto" : "Acentos: tolerante"}</button>
            <button data-cg-print="1">Imprimir hoja de planas</button>
          </div>
        </details>
      </div>
    </div>`;

    let body = "";
    if (RT.step === 1) {
      body = `<div class="cg-intro-card">
        <div class="cg-hero-top">
          <span class="cg-eyebrow">${lv ? `Nivel ${lv.num} · ${esc(lv.title)}` : esc(table.rgRef)}</span>
          <span class="cg-badge">${esc(table.rgRef)}</span>
        </div>
        <h2 class="cg-hero-title" style="margin-bottom:10px">${esc(table.title)}</h2>
        <div class="cg-ctx" style="margin:8px 0 12px">
          <div class="cg-ctx-top">
            <div><span class="cg-lemma">${esc(verb.lemma)}</span> · <b>${esc(verb.es)}</b></div>
            <button data-cg-toggle="showEs" style="padding:3px 9px;font-size:.82rem">${st.showEs ? "Ocultar traducción" : "Mostrar traducción"}</button>
          </div>
          <div class="cg-parts">${esc(verb.parts)} · <span class="mut">${esc(verb.pie)}</span></div>
          <ul class="cg-exs">
            ${verb.ctx.map(x => `<li class="cg-ex">${esc(x.gr)}${st.showEs ? `<span class="cg-es">${esc(x.es)}</span>` : ""}</li>`).join("")}
          </ul>
        </div>
        <div class="cg-rule">
          <div class="cg-formula">${esc(table.formula)}</div>
          <div>${esc(table.notes)}</div>
          <div class="cg-legend">
            <span class="cg-pre">Prefijo</span>
            <span class="cg-stem">Raíz</span>
            <span class="cg-suf">Sufijo</span>
            <span class="cg-end">Desinencia</span>
          </div>
        </div>
        <button class="cg-cta" style="margin-top:14px" data-cg-step="2">Empezar tabla (${esc(st.inputMode)}) →</button>
      </div>`;
    } else if (RT.step === 2) {
      const miniHead = `<div class="cg-ctx" style="padding:10px 14px;margin:0 0 10px">
        <div class="cg-ctx-top">
          <span><b class="cg-lemma" style="font-size:1.15rem">${esc(verb.lemma)}</b> · ${esc(verb.es)}</span>
          ${verbChoices.length > 1 ? `<button data-cg-rotate="1" style="padding:4px 10px;font-size:.84rem">Otro verbo ↻</button>` : ""}
        </div>
      </div>`;
      if (st.inputMode === "pizarra") body = miniHead + renderPizarraBody(table, verb, rows);
      else if (st.inputMode === "teclado") body = miniHead + renderTecladoBody(table, verb, rows);
      else body = miniHead + renderCuadernoBody(table, verb, rows);

      if (table.extras && table.extras.length) {
        body += `<details class="cg-rule" style="margin-top:10px"><summary>Formas nominales y otros modos</summary><div style="margin-top:6px">${table.extras.map(x => `<div><span class="mut">${esc(x.k)}:</span> <span style="font-family:var(--serif);font-size:1.05rem">${esc(x.v)}</span></div>`).join("")}</div></details>`;
      }
    } else if (RT.step === 3) {
      body = renderDrills(table);
    } else {
      body = renderStep4Summary(table);
    }

    return `<div class="cg-lesson">${topBar}${body}</div>${renderPrintSheet(table, verb, rows)}`;
  }

  function renderTableDoneCard(table, acc) {
    const hasAlt = table.altVerbs && table.altVerbs.length > 0;
    return `<div class="cg-summary">
      <p class="big" style="margin:6px 0">Tabla completada · ${acc}%</p>
      <p class="mut">Ahora fija las desinencias aplicándolas en 3 frases reales.</p>
      <button class="cg-cta" style="margin:8px 0" data-cg-step="3">Continuar a Paso 3: Frases en contexto →</button>
      <div class="rate" style="margin-top:8px">
        <button data-cg-repeat="same">Repetir tabla</button>
        ${hasAlt ? `<button data-cg-repeat="other">Repetir con otro verbo ↻</button>` : ""}
      </div>
    </div>`;
  }

  function renderPizarraBody(table, verb, rows) {
    const done = RT.idx >= rows.length;
    const tblHtml = renderTableHtml(table, rows, RT.idx, "pizarra");
    if (done) {
      const okCount = Object.values(RT.results).filter(Boolean).length;
      const acc = rows.length ? Math.round((okCount / rows.length) * 100) : 100;
      return `<div class="cg-work">${tblHtml}<div>${renderTableDoneCard(table, acc)}</div></div>`;
    }
    const r = rows[RT.idx];
    const targetTxt = st.layer === 1 ? capa1TargetText(r.parts) : r.full;
    const clueHtml = st.layer === 1 ? capa1ClueHtml(r.parts, table.hasPre) : `<span class="mut">Escribe la forma completa</span>`;

    const padHtml = `<div class="cg-pad-wrap">
      <div class="cg-prompt-head">
        <span class="cg-prompt-title">${esc(r.p)} ${r.col ? `· ${esc(r.gloss)}` : `— ${esc(r.gloss)}`}</span>
        <span class="mut">${RT.idx + 1}/${rows.length}</span>
      </div>
      <div class="cg-prompt-clue">${clueHtml}</div>
      <canvas id="cgCanvas" class="cg-canvas" data-target="${esc(targetTxt)}"></canvas>
      <div class="cg-pad-bar">
        <div class="bar" style="margin:0">
          <button data-cg-pad="clear">Borrar</button>
          <button data-cg-pad="undo">Deshacer</button>
          <button class="${st.ghost ? "on" : ""}" data-cg-toggle="ghost">Calco suave</button>
        </div>
        ${!RT.checked ? `<button class="on" data-cg-pad="check">Comprobar (Espacio)</button>` : ""}
      </div>
      ${RT.checked ? `<div class="cg-target-box">
        <div class="cg-target-word">${colorParts(r.parts)}</div>
        <div class="mut" style="font-size:.82rem;margin-bottom:6px">Forma canónica: ${esc(r.full)}</div>
        <div class="rate" style="margin:4px 0 0">
          <button data-cg-cell="0">Otra vez (1)</button>
          <button data-cg-cell="1">Difícil (2)</button>
          <button class="on" data-cg-cell="2">Bien (3)</button>
        </div>
      </div>` : ""}
    </div>`;
    return `<div class="cg-work">${tblHtml}${padHtml}</div>`;
  }

  function renderTecladoBody(table, verb, rows) {
    const tblHtml = renderTableHtml(table, rows, -1, "teclado");
    const okCount = Object.values(RT.results).filter(Boolean).length;
    const acc = rows.length ? Math.round((okCount / rows.length) * 100) : 0;
    const bar = `<div class="bar">
      <button class="on" data-cg-kb="check">Comprobar tabla</button>
      <button data-cg-repeat="same">Limpiar</button>
      <span class="mut">Fonético: <code>a-z</code> → griego (<code>h=η, w=ω, q=θ, f=φ, c=χ, x=ξ</code>; acentos opcionales).</span>
    </div>`;
    return tblHtml + bar + (RT.kbDone ? renderTableDoneCard(table, acc) : "");
  }

  function renderCuadernoBody(table, verb, rows) {
    const tblHtml = renderTableHtml(table, rows, -1, "cuaderno");
    const revCount = Object.keys(RT.cuadRev).length;
    const done = revCount >= rows.length;
    const okCount = Object.values(RT.results).filter(Boolean).length;
    const acc = revCount ? Math.round((okCount / revCount) * 100) : 100;
    const nextIdx = rows.findIndex((_, i) => !RT.cuadRev[i]);
    const lastRev = Object.keys(RT.cuadRev).map(Number).filter(i => RT.results[i] === undefined).pop();

    const markBar = lastRev !== undefined
      ? `<div class="cg-target-box">
          <div class="cg-target-word">${colorParts(rows[lastRev].parts)}</div>
          <div class="rate">
            <button data-cg-cuad="no:${lastRev}">Fallé / Repasar</button>
            <button class="on" data-cg-cuad="ok:${lastRev}">Acierto ✓</button>
          </div>
        </div>` : "";
    const bar = !done
      ? `<div class="cg-pad-wrap" style="margin-top:10px">
          <div class="cg-prompt-head">
            <span><b>Escribe en papel la fila ${nextIdx + 1} (${esc(rows[nextIdx].p)} — ${esc(rows[nextIdx].gloss)})</b></span>
            <span class="mut">${revCount}/${rows.length}</span>
          </div>
          <div class="rate"><button class="on" data-cg-cuad="reveal:${nextIdx}">Revelar y comparar (Espacio)</button></div>
        </div>`
      : renderTableDoneCard(table, acc);
    return tblHtml + markBar + bar;
  }

  function renderDrills(table) {
    const drills = table.drills || [];
    if (!drills.length) return renderStep4Summary(table);
    const d = drills[RT.drillIdx];
    const mode = st.inputMode;
    let inputUi = "";

    if (mode === "pizarra") {
      inputUi = `<canvas id="cgCanvas" class="cg-canvas" data-target="${esc(d.ans)}"></canvas>
      <div class="cg-pad-bar">
        <div class="bar" style="margin:0">
          <button data-cg-pad="clear">Borrar</button>
          <button data-cg-pad="undo">Deshacer</button>
          <button class="${st.ghost ? "on" : ""}" data-cg-toggle="ghost">Calco suave</button>
        </div>
        ${!RT.checked ? `<button class="on" data-cg-pad="check">Comprobar (Espacio)</button>` : ""}
      </div>
      ${RT.checked ? `<div class="cg-target-box">
        <div class="cg-target-word">${esc(d.ans)}</div>
        <div class="rate">
          <button data-cg-dnext="0">Fallé</button>
          <button class="on" data-cg-dnext="1">Acerté ✓</button>
        </div>
      </div>` : ""}`;
    } else if (mode === "teclado") {
      inputUi = `<div class="bar">
        <input id="cg-dinp" class="cg-inp" style="flex:1;min-width:200px" placeholder="Escribe la forma conjugada…" value="${esc(RT.drillAns)}" autocomplete="off" autocapitalize="off" spellcheck="false">
        <button class="on" data-cg-dcheck="1">Comprobar</button>
      </div>
      ${RT.drillRes ? `<div class="cg-target-box">
        <div class="cg-fb ${RT.drillRes.ok ? "ok" : "no"}" style="font-size:1rem;font-weight:700">${RT.drillRes.ok ? (RT.drillRes.exactAccent ? "¡Exacto!" : "Correcto (fíjate en el acento)") : "Forma esperada:"}</div>
        <div class="cg-target-word">${esc(d.ans)}</div>
        <button class="on" style="margin-top:6px" data-cg-dnext="${RT.drillRes.ok ? 1 : 0}">Siguiente frase →</button>
      </div>` : ""}`;
    } else {
      inputUi = `<div class="rate">${!RT.checked ? `<button class="on" data-cg-pad="check">Revelar respuesta (Espacio)</button>` : ""}</div>
      ${RT.checked ? `<div class="cg-target-box">
        <div class="cg-target-word">${esc(d.ans)}</div>
        <div class="rate"><button data-cg-dnext="0">Fallé</button><button class="on" data-cg-dnext="1">Acerté ✓</button></div>
      </div>` : ""}`;
    }

    return `<div class="cg-intro-card" style="max-width:740px">
      <div class="cg-prompt-head">
        <b>Paso 3 · Output forzado en contexto</b>
        <span class="mut">Frase ${RT.drillIdx + 1}/${drills.length}</span>
      </div>
      <div class="cg-drill-sent">${esc(d.pre)} <span class="cg-slot" style="min-width:95px">______</span> ${esc(d.post)}</div>
      <div style="margin-bottom:12px">
        <span class="cg-drill-cue">${esc(d.lemma)} · ${esc(d.cue)}</span>
        <span class="mut">${esc(d.es)}</span>
      </div>
      ${inputUi}
    </div>`;
  }

  function renderStep4Summary(table) {
    const plan = E.todayPlan(st);
    const lv = plan.levels.find(l => l.tables.includes(table.id)) || plan.activeLevel;
    const nextLv = plan.levels.find(l => l.num === lv.num + 1);
    const hasAlt = table.altVerbs && table.altVerbs.length > 0;
    const pctToday = Math.min(100, Math.round((plan.doneToday / plan.target) * 100));

    return `<div class="cg-intro-card" style="text-align:center">
      <div class="cg-eyebrow">¡Lección completada!</div>
      <h2 class="cg-hero-title" style="margin:6px 0">${esc(table.title)}</h2>
      <p style="font-size:1.1rem;margin:4px 0">Precisión global: <b>${RT.lastAcc}%</b></p>
      ${RT.justUnlocked ? `<div class="cg-target-box" style="margin:10px 0"><b>🎉 ¡Has desbloqueado el Nivel ${RT.justUnlocked.num}: ${esc(RT.justUnlocked.title)}!</b></div>` : ""}
      <div style="margin:12px 0;text-align:left">
        <div style="display:flex;justify-content:space-between;font-size:.86rem"><span>Plan de hoy</span><b>${plan.doneToday}/${plan.target}</b></div>
        <div class="cg-bar-track"><div class="cg-bar-fill" style="width:${pctToday}%"></div></div>
        ${nextLv ? `<div class="mut" style="font-size:.84rem">${lv.passedReq ? `✓ Requisito del Nivel ${lv.num} completado (${lv.done}/${lv.req})` : `Progreso hacia Nivel ${nextLv.num}: ${lv.done}/${lv.req} ejercicios`}</div>` : ""}
      </div>
      ${!plan.completedToday
        ? `<button class="cg-cta" data-cg-open="${plan.nextItem.tableId}">▶ Siguiente ejercicio del plan (${plan.doneToday}/${plan.target})</button>`
        : `<button class="cg-cta" data-cg-tab="plan">✓ Plan de hoy completado · Volver al inicio</button>`}
      <div class="rate" style="margin-top:12px">
        ${hasAlt ? `<button data-cg-repeat="other">Practicar con otro verbo ↻</button>` : ""}
        <button data-cg-tab="plan">Ver ruta de niveles</button>
        <button data-cg-print="1">Imprimir planas</button>
      </div>
    </div>`;
  }

  // ==================== PIZARRA CALIGRÁFICA (CANVAS 4 LÍNEAS) ====================
  function drawStaffAndStrokes(canvas, showAnswerOverlay) {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(280, Math.round(rect.width || 500));
    const h = 190;
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const cs = getComputedStyle(document.documentElement);
    const ink = cs.getPropertyValue("--ink").trim() || "#1c2740";
    const lineCol = cs.getPropertyValue("--ln").trim() || "#d3dae3";
    const ac = cs.getPropertyValue("--ac").trim() || "#1d6f68";
    const bad = cs.getPropertyValue("--grc").trim() || "#8c2f39";

    const ys = [40, 82, 128, 166];
    ys.forEach((y, i) => {
      ctx.beginPath();
      ctx.moveTo(14, y);
      ctx.lineTo(w - 14, y);
      ctx.strokeStyle = i === 2 ? ac : lineCol;
      ctx.globalAlpha = i === 2 ? 0.45 : 0.75;
      ctx.lineWidth = i === 2 ? 1.5 : 1;
      ctx.setLineDash(i === 1 || i === 3 ? [4, 4] : []);
      ctx.stroke();
    });
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    const target = canvas.dataset.target || "";
    if (target && (st.ghost || showAnswerOverlay)) {
      ctx.save();
      ctx.font = '62px "Gentium Plus", Georgia, serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = showAnswerOverlay ? bad : ink;
      ctx.globalAlpha = showAnswerOverlay ? 0.34 : 0.14;
      ctx.fillText(target, w / 2, 126);
      ctx.restore();
    }

    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = ink;
    RT.strokes.forEach(str => {
      if (!str.length) return;
      ctx.beginPath();
      ctx.moveTo(str[0][0], str[0][1]);
      for (let i = 1; i < str.length; i++) {
        ctx.lineWidth = Math.max(2.2, Math.min(5.2, (str[i][2] || 0.5) * 6));
        ctx.lineTo(str[i][0], str[i][1]);
      }
      if (str.length === 1) {
        ctx.lineWidth = 3.2;
        ctx.lineTo(str[0][0] + 0.5, str[0][1] + 0.5);
      }
      ctx.stroke();
    });
  }

  function cgMount() {
    const canvas = document.getElementById("cgCanvas");
    if (!canvas) return;
    drawStaffAndStrokes(canvas, RT.checked);

    let drawing = false;
    let curStroke = null;
    const pt = ev => {
      const r = canvas.getBoundingClientRect();
      return [ev.clientX - r.left, ev.clientY - r.top, ev.pressure || 0.5];
    };
    canvas.onpointerdown = ev => {
      ev.preventDefault();
      canvas.setPointerCapture && canvas.setPointerCapture(ev.pointerId);
      drawing = true;
      curStroke = [pt(ev)];
      RT.strokes.push(curStroke);
      drawStaffAndStrokes(canvas, RT.checked);
    };
    canvas.onpointermove = ev => {
      if (!drawing || !curStroke) return;
      curStroke.push(pt(ev));
      drawStaffAndStrokes(canvas, RT.checked);
    };
    const end = () => { drawing = false; curStroke = null; };
    canvas.onpointerup = end;
    canvas.onpointercancel = end;
  }

  function cgRender() {
    if (st.tab === "verbos") return renderVerbos();
    if (st.tab === "leccion") return renderLesson();
    return renderPlan();
  }

  function redraw() {
    if (typeof window.go === "function") window.go();
  }

  function finishLessonAndScore(table) {
    const tblVals = Object.values(RT.results);
    const tblOk = tblVals.filter(Boolean).length;
    const drTot = RT.drillScore[1] || 0;
    const drOk = RT.drillScore[0] || 0;
    const tot = tblVals.length + drTot;
    const acc = tot ? Math.round(((tblOk + drOk) / tot) * 100) : 100;
    RT.lastAcc = acc;

    const before = E.levelProgress(st).filter(l => l.unlocked).map(l => l.id);
    const grade = acc >= 85 ? 3 : acc >= 60 ? 2 : 1;
    E.rateTable(st, table.id, grade, acc);
    const after = E.levelProgress(st);
    const newly = after.find(l => l.unlocked && !before.includes(l.id));
    RT.justUnlocked = newly || null;
    RT.step = 4;
  }

  function checkKeyboardTable() {
    const table = getTable(st.tableId);
    const activeVerbId = (table.altVerbs && table.altVerbs.includes(st.verbId)) ? st.verbId : table.verbId;
    const { rows } = E.instantiateTable(table, activeVerbId);
    rows.forEach((r, idx) => {
      const v = RT.kbVals[idx] || { pre: "", end: "", full: "" };
      let res;
      if (st.layer === 1) {
        const expPre = r.parts[0];
        const expEnd = r.parts[2] + r.parts[3];
        const gPre = expPre ? E.gradeGreek(v.pre || "", expPre, st.strict) : { ok: !v.pre };
        const gEnd = expEnd ? E.gradeGreek(v.end || "", expEnd, st.strict) : { ok: !v.end };
        res = gPre.ok && gEnd.ok;
      } else {
        res = E.gradeGreek(v.full || "", r.full, st.strict).ok;
      }
      RT.results[idx] = res;
    });
    RT.kbDone = true;
    redraw();
  }

  document.addEventListener("click", ev => {
    if (typeof S === "undefined" || S.sec !== "cg") return;
    const el = ev.target.closest("[data-cg-tab],[data-cg-open],[data-cg-exp],[data-cg-goal],[data-cg-step],[data-cg-mode],[data-cg-toggle],[data-cg-rotate],[data-cg-print],[data-cg-jump],[data-cg-pad],[data-cg-cell],[data-cg-repeat],[data-cg-kb],[data-cg-cuad],[data-cg-dcheck],[data-cg-dnext]");
    if (!el) return;
    const d = el.dataset;

    if (d.cgTab) {
      st.tab = d.cgTab;
      E.saveState(st);
      redraw();
    } else if (d.cgOpen) {
      const t = getTable(d.cgOpen);
      st.tableId = t.id;
      st.block = t.block;
      st.verbId = t.verbId;
      st.tab = "leccion";
      resetSession(1);
      E.saveState(st);
      redraw();
    } else if (d.cgExp) {
      st.openLevel = st.openLevel === d.cgExp ? "__none__" : d.cgExp;
      E.saveState(st);
      redraw();
    } else if (d.cgGoal) {
      st.dailyGoal = st.dailyGoal === 1 ? 2 : st.dailyGoal === 2 ? 3 : 1;
      E.saveState(st);
      redraw();
    } else if (d.cgStep) {
      RT.step = +d.cgStep;
      RT.checked = false;
      RT.strokes = [];
      if (RT.step === 3) {
        RT.drillIdx = 0;
        RT.drillAns = "";
        RT.drillRes = null;
        RT.drillScore = [0, 0];
      }
      redraw();
    } else if (d.cgMode) {
      st.inputMode = d.cgMode;
      RT.checked = false;
      RT.strokes = [];
      E.saveState(st);
      redraw();
    } else if (d.cgToggle) {
      st[d.cgToggle] = !st[d.cgToggle];
      E.saveState(st);
      if (d.cgToggle === "ghost") {
        const cv = document.getElementById("cgCanvas");
        if (cv) { drawStaffAndStrokes(cv, RT.checked); el.classList.toggle("on", st.ghost); return; }
      }
      redraw();
    } else if (d.cgRotate) {
      const t = getTable(st.tableId);
      const list = [t.verbId].concat(t.altVerbs || []);
      const cur = list.indexOf(st.verbId);
      st.verbId = list[(cur + 1) % list.length];
      resetSession(2);
      E.saveState(st);
      redraw();
    } else if (d.cgPrint) {
      window.print();
    } else if (d.cgJump !== undefined) {
      if (st.inputMode === "pizarra" && RT.step === 2) {
        RT.idx = +d.cgJump;
        RT.checked = false;
        RT.strokes = [];
        redraw();
      }
    } else if (d.cgPad) {
      const cv = document.getElementById("cgCanvas");
      if (d.cgPad === "clear") { RT.strokes = []; if (cv) drawStaffAndStrokes(cv, RT.checked); }
      else if (d.cgPad === "undo") { RT.strokes.pop(); if (cv) drawStaffAndStrokes(cv, RT.checked); }
      else if (d.cgPad === "check") { RT.checked = true; redraw(); }
    } else if (d.cgCell !== undefined) {
      RT.results[RT.idx] = +d.cgCell > 0;
      RT.idx++;
      RT.checked = false;
      RT.strokes = [];
      redraw();
    } else if (d.cgRepeat) {
      if (d.cgRepeat === "other") {
        const t = getTable(st.tableId);
        const list = [t.verbId].concat(t.altVerbs || []);
        const cur = list.indexOf(st.verbId);
        st.verbId = list[(cur + 1) % list.length];
      }
      resetSession(2);
      E.saveState(st);
      redraw();
    } else if (d.cgKb === "check") {
      checkKeyboardTable();
    } else if (d.cgCuad) {
      const [act, iStr] = d.cgCuad.split(":");
      const i = +iStr;
      if (act === "reveal") RT.cuadRev[i] = true;
      else if (act === "ok") RT.results[i] = true;
      else if (act === "no") RT.results[i] = false;
      redraw();
    } else if (d.cgDcheck) {
      const t = getTable(st.tableId);
      const dItem = t.drills[RT.drillIdx];
      RT.drillRes = E.gradeGreek(RT.drillAns, dItem.ans, st.strict);
      redraw();
    } else if (d.cgDnext !== undefined) {
      const t = getTable(st.tableId);
      RT.drillScore[1]++;
      if (d.cgDnext === "1") RT.drillScore[0]++;
      RT.drillIdx++;
      RT.drillAns = "";
      RT.drillRes = null;
      RT.checked = false;
      RT.strokes = [];
      if (RT.drillIdx >= (t.drills || []).length) {
        finishLessonAndScore(t);
      }
      redraw();
    }
  });

  document.addEventListener("input", ev => {
    if (typeof S === "undefined" || S.sec !== "cg") return;
    const t = ev.target;
    if (t.id === "cg-vq") {
      RT.vq = t.value;
      const p = t.selectionStart;
      redraw();
      const n = document.getElementById("cg-vq");
      if (n) { n.focus(); n.setSelectionRange(p, p); }
      return;
    }
    if (t.dataset.cgK) {
      const [idx, part] = t.dataset.cgK.split(":");
      const pos = t.selectionStart || 0;
      const oldLen = t.value.length;
      const conv = E.toGreek(t.value);
      if (conv !== t.value) {
        t.value = conv;
        const np = Math.max(0, pos + (conv.length - oldLen));
        try { t.setSelectionRange(np, np); } catch (e) {}
      }
      RT.kbVals[idx] = RT.kbVals[idx] || {};
      RT.kbVals[idx][part] = t.value;
    } else if (t.id === "cg-dinp") {
      const pos = t.selectionStart || 0;
      const oldLen = t.value.length;
      const conv = E.toGreek(t.value);
      if (conv !== t.value) {
        t.value = conv;
        const np = Math.max(0, pos + (conv.length - oldLen));
        try { t.setSelectionRange(np, np); } catch (e) {}
      }
      RT.drillAns = t.value;
    }
  });

  document.addEventListener("change", ev => {
    if (typeof S === "undefined" || S.sec !== "cg") return;
    const t = ev.target;
    if (t.id === "cg-layer-sel") {
      st.layer = +t.value;
      resetSession(2);
      E.saveState(st);
      redraw();
    } else if (t.id === "cg-verb-sel") {
      st.verbId = t.value;
      resetSession(2);
      E.saveState(st);
      redraw();
    }
  });

  document.addEventListener("keydown", ev => {
    if (typeof S === "undefined" || S.sec !== "cg" || st.tab !== "leccion") return;
    if (/INPUT|SELECT|TEXTAREA/.test(ev.target.tagName)) {
      if (ev.key === "Enter" && ev.target.id === "cg-dinp") {
        ev.preventDefault();
        const btn = document.querySelector("[data-cg-dcheck]");
        if (btn) btn.click();
      }
      return;
    }
    if (ev.key === " " && !RT.checked && (st.inputMode === "pizarra" || st.inputMode === "cuaderno")) {
      ev.preventDefault();
      const b = document.querySelector('[data-cg-pad="check"],[data-cg-cuad^="reveal:"]');
      if (b) b.click();
    } else if (RT.checked && st.inputMode === "pizarra" && RT.step === 2 && "123".includes(ev.key)) {
      const b = document.querySelector(`[data-cg-cell="${+ev.key - 1}"]`);
      if (b) b.click();
    }
  });

  window.cgNav = cgNav;
  window.cgRender = cgRender;
  window.cgMount = cgMount;
})();
