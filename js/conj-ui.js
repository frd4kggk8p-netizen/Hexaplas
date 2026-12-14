/* Conjugar GR — Interfaz de Ruta, Pizarra caligráfica, Teclado fonético, Cuaderno y Planas imprimibles */
(function () {
  const D = window.CONJ_DATA;
  const E = window.CONJ_ENGINE;

  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const st = E.loadState();

  // Estado efímero de sesión (no persistente)
  const RT = {
    idx: 0,           // índice de celda activa en pizarra / cuaderno / drill
    checked: false,   // si la celda/drill actual ya fue comprobada
    lastGrade: null,  // último resultado de teclado en drill
    results: {},      // { [rowIdx]: true|false }
    strokes: [],      // trazos actuales en pizarra
    kbDone: false,    // si la tabla en modo teclado ya se corrigió
    kbVals: {},       // { [rowIdx]: { pre, end, full } }
    cuadRev: {},      // filas reveladas en modo cuaderno
    drillIdx: 0,
    drillAns: "",
    drillRes: null,
    drillScore: [0, 0],
    vq: ""            // búsqueda en pestaña Verbos
  };

  const getTable = id => D.TABLES.find(t => t.id === id) || D.TABLES[0];

  function resetSession(keepDrill) {
    RT.idx = 0;
    RT.checked = false;
    RT.lastGrade = null;
    RT.results = {};
    RT.strokes = [];
    RT.kbDone = false;
    RT.kbVals = {};
    RT.cuadRev = {};
    if (!keepDrill) {
      RT.drillIdx = 0;
      RT.drillAns = "";
      RT.drillRes = null;
      RT.drillScore = [0, 0];
    }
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
    // Lo que se escribe en Capa 1: prefijo (si existe) + sufijo+desinencia
    const [pre, , suf, end] = parts;
    return (pre ? pre + " · " : "") + (suf + end || "—");
  }

  function capa1ClueHtml(parts, hasPre) {
    const [pre, stem, suf, end] = parts;
    const preSlot = hasPre || pre ? `<span class="cg-slot">${pre ? "pre" : "·"}</span>` : "";
    const endSlot = suf || end ? `<span class="cg-slot">suf/des</span>` : "";
    return `${preSlot}<span class="cg-stem">${esc(stem)}</span>${endSlot}`;
  }

  function renderSubnav() {
    const due = E.dueTables(st);
    const tabs = [
      ["ruta", "Ruta"],
      ["practicar", "Practicar"],
      ["hoy", `Repaso hoy${due.queue.length ? ` (${due.queue.length})` : ""}`],
      ["verbos", "Verbos"]
    ];
    return tabs.map(([k, label]) => `<button class="${st.tab === k ? "on" : ""}" data-cg-tab="${k}">${esc(label)}</button>`).join("");
  }

  // ==================== PESTAÑA: RUTA ====================
  function renderRuta() {
    const doneCount = D.TABLES.filter(t => st.srs[t.id] && st.srs[t.id].passes > 0).length;
    const cards = D.BLOCKS.map(b => {
      const ts = D.TABLES.filter(t => t.block === b.id);
      const bDone = ts.filter(t => st.srs[t.id] && st.srs[t.id].passes > 0).length;
      return `<div class="cg-bcard ${b.irr ? "irr" : ""}">
        <div class="cg-ctx-top">
          <h3>${esc(b.num)}. ${esc(b.title)}</h3>
          <span class="cg-badge">${bDone}/${ts.length}</span>
        </div>
        <div class="cg-bmeta">${esc(b.rg)} · ${esc(b.desc)}</div>
        <div class="cg-tlist">
          ${ts.map(t => {
            const p = st.srs[t.id];
            const mark = p && p.passes ? `✓ ${p.lastAcc != null ? p.lastAcc + "%" : ""}` : "Nuevo";
            return `<button class="cg-tbtn" data-cg-open="${t.id}">
              <span>${esc(t.title)}</span>
              <span class="cg-rg">${esc(mark)}</span>
            </button>`;
          }).join("")}
        </div>
      </div>`;
    }).join("");

    return `<div class="cg-ctx">
      <div class="cg-ctx-top">
        <strong style="font:700 1.15rem var(--serif)">Progresión ordenada de conjugación (Reading Greek §367–389)</strong>
        <span class="cg-badge">${doneCount}/${D.TABLES.length} tablas practicadas</span>
      </div>
      <p class="mut" style="margin:6px 0 0">Avanza bloque por bloque o empieza directamente por <b>★ Irregulares esenciales</b> (<i>εἰμί, φημί, οἶδα, εἶμι, ἔχω, ἦλθον</i>). En cada tabla ves 2–3 frases en contexto antes de escribir.</p>
    </div>
    <div class="cg-grid">${cards}</div>`;
  }

  // ==================== PESTAÑA: VERBOS ====================
  function renderVerbos() {
    const q = E.stripGreek(RT.vq || "");
    const list = Object.values(D.VERBS).filter(v => {
      if (!q) return true;
      const hay = E.stripGreek(v.lemma + " " + v.parts) + " " + v.es.toLowerCase();
      return hay.includes(q);
    });
    return `<div class="bar">
      <input type="search" id="cg-vq" placeholder="Buscar verbo griego o significado…" value="${esc(RT.vq)}">
      <span class="mut">${list.length} verbos con frases reales</span>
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

  // ==================== PESTAÑA: REPASO HOY ====================
  function renderHoy() {
    const due = E.dueTables(st);
    const bar = `<div class="cg-ctrl">
      <span><b>Repaso diario de conjugación</b> · completadas hoy: ${due.doneCount}/${due.cap}</span>
      <label>Tope/día <select id="cg-cap">${[10, 20, 30].map(n => `<option value="${n}" ${st.cap === n ? "selected" : ""}>${n}</option>`).join("")}</select></label>
      ${due.totalDue > due.queue.length ? `<span class="mut">${due.totalDue - due.queue.length} atrasadas esperan turno sin acumularse</span>` : ""}
    </div>`;

    if (!due.queue.length) {
      const nextNew = D.TABLES.find(t => !st.srs[t.id]) || D.TABLES[0];
      return bar + `<div class="cg-summary">
        <p class="big" style="margin:8px 0">Repaso de hoy al día ✓</p>
        <p class="mut">No hay tablas vencidas pendientes dentro del tope de ${due.cap}/día.</p>
        <div class="rate">
          <button class="on" data-cg-open="${nextNew.id}">Practicar siguiente: ${esc(nextNew.title)}</button>
          <button data-cg-tab="ruta">Ver ruta completa</button>
        </div>
      </div>`;
    }
    return bar + `<div class="cg-grid">${due.queue.map(t => {
      const p = st.srs[t.id];
      return `<div class="cg-bcard">
        <h3>${esc(t.title)}</h3>
        <div class="cg-bmeta">${esc(t.rgRef)} · Caja ${p.b} · Última precisión: ${p.lastAcc != null ? p.lastAcc + "%" : "—"}</div>
        <button class="on" data-cg-open="${t.id}">Repasar ahora</button>
      </div>`;
    }).join("")}</div>`;
  }

  // ==================== RENDER DE TABLAS (SIMPLE O RG 4 COLUMNAS) ====================
  function renderTableHtml(table, rows, activeIdx, mode) {
    if (table.kind === "rg4") {
      // Agrupar filas por persona (1s., 2s., 3s., 1pl., 2pl., 3pl.) en columnas ind, imp, opt, subj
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
            if (!cell) return `<td class="mut">—</td>`;
            return renderCellTd(table, cell.r, cell.idx, activeIdx, mode, true);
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
      const rev = RT.cuadRev[idx];
      if (rev) {
        return `<td ${click}>${colorParts(r.parts)}</td>`;
      }
      return `<td ${click}>${st.layer === 1 ? capa1ClueHtml(r.parts, table.hasPre) : `<span class="cg-slot" style="min-width:84px">?</span>`}</td>`;
    }

    // Modo pizarra
    if (res !== undefined || idx < activeIdx) {
      return `<td ${click}>${colorParts(r.parts)}</td>`;
    }
    if (idx === activeIdx) {
      return `<td ${click}>${st.layer === 1 ? capa1ClueHtml(r.parts, table.hasPre) : `<span class="cg-slot" style="min-width:74px">✎</span>`}</td>`;
    }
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

  // ==================== ÁREA DE TRABAJO: PIZARRA / TECLADO / CUADERNO / CAPA 3 ====================
  function renderWorkspace() {
    const table = getTable(st.tableId);
    const activeVerbId = (table.altVerbs && table.altVerbs.includes(st.verbId)) ? st.verbId : table.verbId;
    const { verb, rows } = E.instantiateTable(table, activeVerbId);
    const verbChoices = [table.verbId].concat(table.altVerbs || []);
    const srsInfo = st.srs[table.id];

    // 1. Ficha semántica en contexto (siempre visible antes/durante la práctica)
    const ctxHtml = `<div class="cg-ctx">
      <div class="cg-ctx-top">
        <div><span class="cg-lemma">${esc(verb.lemma)}</span> · <b>${esc(verb.es)}</b></div>
        <button data-cg-toggle="showEs" style="padding:3px 9px;font-size:.82rem">${st.showEs ? "Ocultar traducción" : "Mostrar traducción"}</button>
      </div>
      <div class="cg-parts">${esc(verb.parts)} · <span class="mut">${esc(verb.pie)}</span></div>
      <ul class="cg-exs">
        ${verb.ctx.map(x => `<li class="cg-ex">${esc(x.gr)}${st.showEs ? `<span class="cg-es">${esc(x.es)}</span>` : ""}</li>`).join("")}
      </ul>
    </div>`;

    // 2. Píldora morfológica colapsable
    const ruleHtml = `<details class="cg-rule">
      <summary>${esc(table.title)} <span class="mut">(${esc(table.rgRef)}${srsInfo ? ` · Caja ${srsInfo.b}` : ""})</span></summary>
      <div class="cg-formula">${esc(table.formula)}</div>
      <div>${esc(table.notes)}</div>
      <div class="cg-legend">
        <span class="cg-pre">Prefijo (aumento/redup.)</span>
        <span class="cg-stem">Raíz / tema</span>
        <span class="cg-suf">Sufijo temporal/modal</span>
        <span class="cg-end">Desinencia personal</span>
      </div>
    </details>`;

    // 3. Barra de controles
    const ctrlHtml = `<div class="cg-ctrl">
      <label>Tabla <select id="cg-tbl-sel">${D.TABLES.map(t => `<option value="${t.id}" ${t.id === table.id ? "selected" : ""}>${esc(t.title)}</option>`).join("")}</select></label>
      ${verbChoices.length > 1 ? `<label>Verbo <select id="cg-verb-sel">${verbChoices.map(vid => `<option value="${vid}" ${vid === verb.id ? "selected" : ""}>${esc(D.VERBS[vid].lemma)}</option>`).join("")}</select></label><button data-cg-rotate="1">Otro verbo ↻</button>` : ""}
      <div class="seg">
        <button class="${st.layer === 1 ? "on" : ""}" data-cg-layer="1">1 · Pref/Des</button>
        <button class="${st.layer === 2 ? "on" : ""}" data-cg-layer="2">2 · Completa</button>
        <button class="${st.layer === 3 ? "on" : ""}" data-cg-layer="3">3 · Frases</button>
      </div>
      <div class="seg">
        <button class="${st.inputMode === "pizarra" ? "on" : ""}" data-cg-mode="pizarra">Pizarra</button>
        <button class="${st.inputMode === "teclado" ? "on" : ""}" data-cg-mode="teclado">Teclado</button>
        <button class="${st.inputMode === "cuaderno" ? "on" : ""}" data-cg-mode="cuaderno">Cuaderno</button>
      </div>
      <button data-cg-toggle="strict">${st.strict ? "Acentos: estricto" : "Acentos: tolerante"}</button>
      <button data-cg-print="1">Imprimir planas</button>
    </div>`;

    let body = "";
    if (st.layer === 3) {
      body = renderDrills(table);
    } else if (st.inputMode === "pizarra") {
      body = renderPizarraBody(table, verb, rows);
    } else if (st.inputMode === "teclado") {
      body = renderTecladoBody(table, verb, rows);
    } else {
      body = renderCuadernoBody(table, verb, rows);
    }

    const extrasHtml = table.extras && table.extras.length && st.layer !== 3
      ? `<div class="cg-rule" style="margin-top:10px"><b>Formas nominales y otros modos:</b><div style="margin-top:4px">${table.extras.map(x => `<div><span class="mut">${esc(x.k)}:</span> <span style="font-family:var(--serif);font-size:1.08rem">${esc(x.v)}</span></div>`).join("")}</div></div>`
      : "";

    return ctxHtml + ruleHtml + ctrlHtml + body + extrasHtml + renderPrintSheet(table, verb, rows);
  }

  function renderSummary(table, acc) {
    const hasAlt = table.altVerbs && table.altVerbs.length > 0;
    const tIdx = D.TABLES.findIndex(t => t.id === table.id);
    const nextT = D.TABLES[tIdx + 1];
    return `<div class="cg-summary">
      <p class="big" style="margin:6px 0">Tabla completada · ${acc}%</p>
      <p class="mut">Registra esta pasada en el repaso espaciado o repite para consolidar:</p>
      <div class="rate">
        <button data-cg-rate="0">Otra vez</button>
        <button data-cg-rate="1">Difícil</button>
        <button class="on" data-cg-rate="2">Bien (siguiente repaso)</button>
        <button data-cg-rate="3">Fácil</button>
      </div>
      <div class="rate" style="margin-top:10px">
        <button data-cg-repeat="same">Repetir (mismo verbo)</button>
        ${hasAlt ? `<button data-cg-repeat="other">Repetir (otro verbo ↻)</button>` : ""}
        <button class="on" data-cg-layer="3">Pasar a frases en contexto →</button>
        ${nextT ? `<button data-cg-open="${nextT.id}">Siguiente tabla →</button>` : ""}
      </div>
    </div>`;
  }

  function renderPizarraBody(table, verb, rows) {
    const done = RT.idx >= rows.length;
    const tblHtml = renderTableHtml(table, rows, RT.idx, "pizarra");

    if (done) {
      const okCount = Object.values(RT.results).filter(Boolean).length;
      const acc = rows.length ? Math.round((okCount / rows.length) * 100) : 100;
      return `<div class="cg-work">${tblHtml}<div>${renderSummary(table, acc)}</div></div>`;
    }

    const r = rows[RT.idx];
    const targetTxt = st.layer === 1 ? capa1TargetText(r.parts) : r.full;
    const clueHtml = st.layer === 1
      ? capa1ClueHtml(r.parts, table.hasPre)
      : `<span class="mut">Escribe la forma completa</span>`;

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
      <span class="mut">Teclado fonético: <code>a-z</code> → griego (<code>h=η, w=ω, q=θ, f=φ, c=χ, x=ξ</code>; <code>/ = ( ) |</code> para acentos/espíritus; acentos opcionales salvo en modo estricto).</span>
    </div>`;
    return tblHtml + bar + (RT.kbDone ? renderSummary(table, acc) : "");
  }

  function renderCuadernoBody(table, verb, rows) {
    const tblHtml = renderTableHtml(table, rows, -1, "cuaderno");
    const revCount = Object.keys(RT.cuadRev).length;
    const done = revCount >= rows.length;
    const okCount = Object.values(RT.results).filter(Boolean).length;
    const acc = revCount ? Math.round((okCount / revCount) * 100) : 100;

    const nextIdx = rows.findIndex((_, i) => !RT.cuadRev[i]);
    const bar = !done
      ? `<div class="cg-pad-wrap" style="margin-top:10px">
          <div class="cg-prompt-head">
            <span><b>Escribe en tu papel la fila ${nextIdx + 1} (${esc(rows[nextIdx].p)} — ${esc(rows[nextIdx].gloss)})</b></span>
            <span class="mut">${revCount}/${rows.length}</span>
          </div>
          <div class="rate">
            <button class="on" data-cg-cuad="reveal:${nextIdx}">Revelar y comparar (Espacio)</button>
          </div>
        </div>`
      : renderSummary(table, acc);

    // Si hay filas reveladas pendientes de marcar ✓/✕
    const lastRev = Object.keys(RT.cuadRev).map(Number).filter(i => RT.results[i] === undefined).pop();
    const markBar = lastRev !== undefined
      ? `<div class="cg-target-box">
          <div class="cg-target-word">${colorParts(rows[lastRev].parts)}</div>
          <div class="rate">
            <button data-cg-cuad="no:${lastRev}">Fallé / Repasar</button>
            <button class="on" data-cg-cuad="ok:${lastRev}">Acierto ✓</button>
          </div>
        </div>`
      : "";

    return tblHtml + markBar + bar;
  }

  // ==================== CAPA 3: FRASES EN CONTEXTO ====================
  function renderDrills(table) {
    const drills = table.drills || [];
    if (!drills.length) return `<div class="empty">Sin frases configuradas.</div>`;
    if (RT.drillIdx >= drills.length) {
      const acc = drills.length ? Math.round((RT.drillScore[0] / drills.length) * 100) : 100;
      return renderSummary(table, acc);
    }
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
      inputUi = `<div class="rate">
        ${!RT.checked ? `<button class="on" data-cg-pad="check">Revelar respuesta (Espacio)</button>` : ""}
      </div>
      ${RT.checked ? `<div class="cg-target-box">
        <div class="cg-target-word">${esc(d.ans)}</div>
        <div class="rate"><button data-cg-dnext="0">Fallé</button><button class="on" data-cg-dnext="1">Acerté ✓</button></div>
      </div>` : ""}`;
    }

    return `<div class="cg-drill">
      <div class="cg-prompt-head">
        <b>Output forzado en contexto</b>
        <span class="mut">Frase ${RT.drillIdx + 1}/${drills.length}</span>
      </div>
      <div class="cg-drill-sent">${esc(d.pre)} <span class="cg-slot" style="min-width:95px">______</span> ${esc(d.post)}</div>
      <div style="margin-bottom:10px">
        <span class="cg-drill-cue">${esc(d.lemma)} · ${esc(d.cue)}</span>
        <span class="mut">${esc(d.es)}</span>
      </div>
      ${inputUi}
    </div>`;
  }

  // ==================== PIZARRA CALIGRÁFICA (CANVAS PAUTA 4 LÍNEAS) ====================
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

    // Leer colores del tema actual
    const cs = getComputedStyle(document.documentElement);
    const ink = cs.getPropertyValue("--ink").trim() || "#1c2740";
    const lineCol = cs.getPropertyValue("--ln").trim() || "#d3dae3";
    const ac = cs.getPropertyValue("--ac").trim() || "#1d6f68";
    const bad = cs.getPropertyValue("--grc").trim() || "#8c2f39";

    // Pauta griega de 4 líneas (ascendente, cuerpo, línea base, descendente)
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

    // Calco suave o superposición de comprobación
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

    // Trazos del usuario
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
    if (st.tab === "ruta") return renderRuta();
    if (st.tab === "hoy") return renderHoy();
    if (st.tab === "verbos") return renderVerbos();
    return renderWorkspace();
  }

  // ==================== EVENTOS DELEGADOS (SOLO CUANDO S.sec === "cg") ====================
  function redraw() {
    if (typeof window.go === "function") window.go();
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
    const el = ev.target.closest("[data-cg-tab],[data-cg-open],[data-cg-layer],[data-cg-mode],[data-cg-toggle],[data-cg-rotate],[data-cg-print],[data-cg-jump],[data-cg-pad],[data-cg-cell],[data-cg-rate],[data-cg-repeat],[data-cg-kb],[data-cg-cuad],[data-cg-dcheck],[data-cg-dnext]");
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
      st.tab = "practicar";
      if (st.layer === 3) st.layer = 1;
      resetSession();
      E.saveState(st);
      redraw();
    } else if (d.cgLayer) {
      st.layer = +d.cgLayer;
      resetSession(true);
      E.saveState(st);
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
      resetSession();
      E.saveState(st);
      redraw();
    } else if (d.cgPrint) {
      window.print();
    } else if (d.cgJump !== undefined) {
      if (st.inputMode === "pizarra") {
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
      const g = +d.cgCell;
      RT.results[RT.idx] = g > 0;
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
      resetSession();
      E.saveState(st);
      redraw();
    } else if (d.cgRate !== undefined) {
      const t = getTable(st.tableId);
      const tot = Object.keys(RT.results).length || 1;
      const ok = Object.values(RT.results).filter(Boolean).length;
      const acc = Math.round((ok / tot) * 100);
      E.rateTable(st, t.id, +d.cgRate, acc);
      if (st.tab === "hoy") redraw();
      else { st.tab = "ruta"; redraw(); }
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
      RT.drillScore[1]++;
      if (d.cgDnext === "1") RT.drillScore[0]++;
      RT.drillIdx++;
      RT.drillAns = "";
      RT.drillRes = null;
      RT.checked = false;
      RT.strokes = [];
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
    if (t.id === "cg-tbl-sel") {
      const tbl = getTable(t.value);
      st.tableId = tbl.id;
      st.block = tbl.block;
      st.verbId = tbl.verbId;
      resetSession();
      E.saveState(st);
      redraw();
    } else if (t.id === "cg-verb-sel") {
      st.verbId = t.value;
      resetSession();
      E.saveState(st);
      redraw();
    } else if (t.id === "cg-cap") {
      st.cap = +t.value;
      E.saveState(st);
      redraw();
    }
  });

  document.addEventListener("keydown", ev => {
    if (typeof S === "undefined" || S.sec !== "cg" || st.tab !== "practicar") return;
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
    } else if (RT.checked && st.inputMode === "pizarra" && "123".includes(ev.key)) {
      const b = document.querySelector(`[data-cg-cell="${+ev.key - 1}"]`);
      if (b) b.click();
    }
  });

  window.cgNav = renderSubnav;
  window.cgRender = cgRender;
  window.cgMount = cgMount;
})();
