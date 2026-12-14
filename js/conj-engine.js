/* Conjugar GR — Motor fonético, evaluador morfológico, rotación de verbos y SRS con tope diario */
(function () {
  const DATA = window.CONJ_DATA;
  const INT = [0, 1, 3, 7, 21, 60];
  const DAY = 864e5;
  const STORE_KEY = "hexaplas.cg.v1";

  // Mapa de acentos y espíritus (NFC) para componer sílaba tónica al rotar verbos
  const ACUTE = {
    "α": "ά", "ε": "έ", "η": "ή", "ι": "ί", "ο": "ό", "υ": "ύ", "ω": "ώ",
    "ἀ": "ἄ", "ἁ": "ἅ", "ἐ": "ἔ", "ἑ": "ἕ", "ἠ": "ἤ", "ἡ": "ἥ",
    "ἰ": "ἴ", "ἱ": "ἵ", "ὀ": "ὄ", "ὁ": "ὅ", "ὐ": "ὔ", "ὑ": "ὕ",
    "ὠ": "ὤ", "ὡ": "ὥ", "ᾳ": "ᾴ", "ῃ": "ῄ", "ῳ": "ῴ",
    "Α": "Ά", "Ε": "Έ", "Η": "Ή", "Ι": "Ί", "Ο": "Ό", "Υ": "Ύ", "Ω": "Ώ",
    "Ἀ": "Ἄ", "Ἁ": "Ἅ", "Ἐ": "Ἔ", "Ἑ": "Ἕ"
  };
  const CIRC = {
    "α": "ᾶ", "η": "ῆ", "ι": "ῖ", "υ": "ῦ", "ω": "ῶ",
    "ἀ": "ἆ", "ἁ": "ἇ", "ἠ": "ἦ", "ἡ": "ἧ", "ἰ": "ἶ", "ἱ": "ἷ",
    "ὐ": "ὖ", "ὑ": "ὗ", "ὠ": "ὦ", "ὡ": "ὧ", "ᾳ": "ᾷ", "ῃ": "ῇ", "ῳ": "ῷ"
  };

  function stripToneOnly(s) {
    // Quita SOLO agudo/grave/circunflejo/macrón/breve, conservando espíritus e iota suscrita
    return String(s || "").normalize("NFD").replace(/[\u0300\u0301\u0304\u0306\u0342]/g, "").normalize("NFC");
  }

  function stripGreek(s, keepIotaSub) {
    let n = String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    if (keepIotaSub) {
      // conservar \u0345 no es trivial tras strip general; por defecto tolerante elimina todos los diacríticos
    }
    return n.normalize("NFC").toLowerCase().replace(/ς/g, "σ").replace(/\s+/g, " ").trim();
  }

  // Conversor fonético / Beta Code intuitivo a griego politónico NFC
  const DIGRAPHS = {
    th: "θ", ph: "φ", ch: "χ", kh: "χ", ps: "ψ",
    Th: "Θ", Ph: "Φ", Ch: "Χ", Kh: "Χ", Ps: "Ψ"
  };
  const SINGLE = {
    a: "α", b: "β", g: "γ", d: "δ", e: "ε", z: "ζ", h: "η", q: "θ",
    i: "ι", k: "κ", l: "λ", m: "μ", n: "ν", x: "ξ", o: "ο", p: "π",
    r: "ρ", s: "σ", t: "τ", u: "υ", y: "υ", f: "φ", c: "χ", w: "ω", v: "ϝ",
    A: "Α", B: "Β", G: "Γ", D: "Δ", E: "Ε", Z: "Ζ", H: "Η", Q: "Θ",
    I: "Ι", K: "Κ", L: "Λ", M: "Μ", N: "Ν", X: "Ξ", O: "Ο", P: "Π",
    R: "Ρ", S: "Σ", T: "Τ", U: "Υ", Y: "Υ", F: "Φ", C: "Χ", W: "Ω"
  };
  const DIAC = {
    "/": "\u0301", // agudo
    "\\": "\u0300", // grave
    "=": "\u0342", // circunflejo
    "~": "\u0342",
    "(": "\u0314", // espíritu áspero
    ")": "\u0313", // espíritu suave
    "|": "\u0345"  // iota suscrita
  };
  const VOWELS = "αεηιουωΑΕΗΙΟΥΩ";

  function toGreek(raw) {
    if (!raw) return "";
    let out = "";
    const s = String(raw);
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      const two = s.slice(i, i + 2);
      if (DIGRAPHS[two]) {
        out += DIGRAPHS[two];
        i++;
      } else if (SINGLE[ch]) {
        out += SINGLE[ch];
      } else if (DIAC[ch] && out.length) {
        // Insertar diacrítico combinante sobre el último carácter base griego
        out = (out + DIAC[ch]).normalize("NFC");
      } else {
        out += ch;
      }
    }
    // Sigma medial vs final (recalcula en cada pulsación al escribir en vivo)
    out = out.replace(/ς/g, "σ");
    out = out.replace(/σ(?=$|[\s.,;:·!?()\[\]—–-])/g, "ς");
    return out.normalize("NFC");
  }

  function gradeGreek(input, expected, strict) {
    const expClean = String(expected || "").replace(/\s*\(ν\)\s*$/g, "ν").replace(/\(ν\)/g, "ν").normalize("NFC").trim();
    const expNoNu = String(expected || "").replace(/\(ν\)/g, "").normalize("NFC").trim();
    const inp = String(input || "").normalize("NFC").trim();
    if (!inp) return { ok: false, exactAccent: false, expected };

    // Aceptar formas con o sin ny efelcística "(ν)"
    const candidates = expected.includes("(ν)") ? [expClean, expNoNu] : [expClean];
    const exactAccent = candidates.some(c => inp === c);
    if (strict) {
      return { ok: exactAccent, exactAccent, expected };
    }
    const normInp = stripGreek(inp);
    const ok = candidates.some(c => stripGreek(c) === normInp);
    return { ok, exactAccent, expected };
  }

  // Analizador silábico y acento recesivo para rotación automática de verbos regulares
  const DIPH = new Set(["αι", "ει", "οι", "υι", "αυ", "ευ", "ηυ", "ου"]);
  const LONG_V = new Set(["η", "ω", "ᾳ", "ῃ", "ῳ", "ᾱ", "ῑ", "ῡ"]);
  const V_RE = /[αεηιουωᾳῃῳᾱῑῡἀἁἐἑἠἡἰἱὀὁὐὑὠὡᾀᾁᾐᾑᾠᾡ]/i;

  function bareVowel(ch) {
    return ch.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  }

  function applyRecessive(parts) {
    // parts = [pre, stem, suf, end] sin acentos correctos al rotar; reequilibra tono en la forma resultante
    const rawJoin = parts.join("");
    const hasOptNu = rawJoin.endsWith("(ν)");
    const cleanJoin = stripToneOnly(hasOptNu ? rawJoin.slice(0, -3) : rawJoin);

    // Localizar núcleos silábicos (índice inicio, fin, esLargo)
    const chars = Array.from(cleanJoin);
    const syls = [];
    for (let i = 0; i < chars.length; i++) {
      if (!V_RE.test(chars[i])) continue;
      const vStart = i;
      const b1 = bareVowel(chars[i]);
      let endIdx = i;
      let isLong = LONG_V.has(chars[i].toLowerCase()) || ["η", "ω"].includes(b1);
      if (i + 1 < chars.length && V_RE.test(chars[i + 1])) {
        const b2 = bareVowel(chars[i + 1]);
        if (DIPH.has(b1 + b2) && chars[i + 1].indexOf("\u0308") === -1) {
          endIdx = i + 1;
          isLong = true;
          i++;
        }
      }
      syls.push({ vStart, vEnd: endIdx, isLong });
    }
    if (!syls.length) return parts;

    // En verbos finitos, -αι y -οι finales son breves (excepto optativo, que aquí no rota)
    const last = syls[syls.length - 1];
    const lastNucleus = chars.slice(last.vStart, last.vEnd + 1).map(bareVowel).join("");
    const atVeryEnd = last.vEnd === chars.length - 1 || (last.vEnd === chars.length - 2 && chars[chars.length - 1] === "ς");
    let finalLong = last.isLong;
    if (atVeryEnd && (lastNucleus === "αι" || lastNucleus === "οι")) finalLong = false;

    let targetIdx = syls.length - 1;
    let useCirc = false;
    if (syls.length >= 3 && !finalLong) {
      targetIdx = syls.length - 3;
    } else if (syls.length >= 2) {
      targetIdx = syls.length - 2;
      if (!finalLong && syls[targetIdx].isLong) useCirc = true;
    }
    // Excepción: monosílabos o 2 sílabas con penúltima corta -> agudo
    const target = syls[targetIdx];
    const tonePos = target.vEnd; // en diptongo, el acento va en la segunda vocal
    const baseChar = chars[tonePos];
    const map = useCirc && CIRC[baseChar] ? CIRC : ACUTE;
    chars[tonePos] = map[baseChar] || baseChar;

    // Reconstruir los 4 trozos manteniendo longitudes exactas
    const accented = chars.join("") + (hasOptNu ? "(ν)" : "");
    const lens = parts.map(p => Array.from(p).length);
    const allChars = Array.from(accented);
    const out = [];
    let pos = 0;
    for (let k = 0; k < 4; k++) {
      out.push(allChars.slice(pos, pos + lens[k]).join(""));
      pos += lens[k];
    }
    return out;
  }

  function instantiateTable(table, verbId) {
    const v = DATA.VERBS[verbId] || DATA.VERBS[table.verbId];
    if (!v || v.id === table.verbId) {
      return { verb: DATA.VERBS[table.verbId], rows: table.rows };
    }
    const baseV = DATA.VERBS[table.verbId];
    const rows = table.rows.map(row => {
      let [pre, stem, suf, end] = row.parts;
      // Determinar el tema que corresponde al bloque/tiempo de la tabla
      let newPre = pre;
      let newStem = stem;
      if (table.block === "b2") {
        // Contractos: la raíz gráfica es el tema sin su vocal final (-α, -ε, -ο)
        newStem = v.stems.pres.slice(0, -1);
      } else if (table.id === "b3_aor1_act" || table.id === "b3_aor1_med") {
        newStem = v.stems.aor1;
        if (pre) newPre = v.stems.impfPre || pre;
      } else if (table.id === "b3_aor2_act") {
        newStem = v.stems.aor2;
        if (pre) newPre = v.stems.impfPre || pre;
      } else if (table.id === "b3_aor_pas") {
        newStem = v.stems.aorp;
        if (pre) newPre = v.stems.impfPre || pre;
      } else if (table.id === "b4_fut_am") {
        newStem = v.stems.fut.slice(0, -1); // suf ya lleva σ/σο/σε/σό
      } else if (table.id === "b6_perf_act" || table.id === "b6_perf_mp") {
        newStem = v.stems.perf || v.stems.pres;
        if (pre) {
          const rp = v.stems.perfPre || pre;
          newPre = pre.startsWith("ἐ") ? "ἐ" + rp : rp;
        }
      } else {
        // Bloque 0 y 1: Presente / Imperfecto
        newStem = v.stems.pres;
        if (pre) newPre = v.stems.impfPre || pre;
      }

      let newParts;
      if (table.block === "b2") {
        // En contractos el acento cae siempre en suf/end, exactamente como en el modelo
        newParts = [newPre, stripToneOnly(newStem), suf, end];
      } else {
        newParts = applyRecessive([stripToneOnly(newPre), stripToneOnly(newStem), stripToneOnly(suf), stripToneOnly(end)]);
      }
      // Actualizar glosa sustituyendo raíz verbal española de forma limpia
      let gloss = row.gloss;
      if (baseV.id === "pauw") gloss = gloss.replace(/detengo|detienes|detiene|detenemos|detenéis|detienen|detenía(s|mos|is|n)?|detuve|detuviste|detuvo|detuvimos|detuvisteis|detuvieron|detendré(s|mos|is|n)?|detendrá(s|n)?|fui(ste|mos|steis)? detenido(s)?|fue(ron)? detenido(s)?|he(mos)? detenido|has detenido|ha detenido|habéis detenido|han detenido|había(s|mos|is|n)? detenido|ceso|cesas|cesa(mos|is|n)?|cesaba(s|mos|is|n)?|cesé|cesaste|cesó|cesasteis|cesaron|cesaré|cesarás|cesará(n)?|cesaremos|cesaréis|he(mos)? cesado|has cesado|ha cesado|habéis cesado|han cesado|había(s|mos|is|n)? cesado/gi, v.es.split(/[;(,]/)[0].trim());
      return {
        ...row,
        gloss: gloss === row.gloss ? v.es.split(/[;(,]/)[0].trim() + " · " + row.p : gloss,
        parts: newParts,
        full: newParts.join("")
      };
    });
    return { verb: v, rows };
  }

  // Estado persistente + SRS diario de conjugación
  const DEFAULT_STATE = {
    tab: "plan",        // plan | leccion | verbos
    block: "birr",
    tableId: "birr_eimi",
    verbId: "eimi",
    inputMode: "pizarra", // pizarra | teclado | cuaderno
    layer: 1,           // 1: prefijos/desinencias · 2: forma completa
    strict: false,      // false = tolerante a acentos (recomendado al empezar)
    ghost: true,        // calco suave en pizarra
    showEs: true,       // traducción en ficha de contexto
    dailyGoal: 2,       // ejercicios guiados en el plan de hoy (1, 2 o 3)
    freeMode: false,    // false = niveles secuenciales con requisito; true = todos abiertos
    openLevel: null,    // nivel expandido manualmente en el mapa
    cap: 10,            // tope diario de repasos
    srs: {},            // { [tableId]: { b, d, passes, lastAcc } }
    day: { k: 0, done: [] }
  };

  function dayIndex() {
    const t = new Date();
    return Math.floor(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / DAY);
  }

  function loadState() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
      if (raw && typeof raw === "object") {
        const st = Object.assign({}, DEFAULT_STATE, raw);
        if (st.tab === "ruta" || st.tab === "hoy" || st.tab === "practicar") st.tab = "plan";
        const k = dayIndex();
        if (!st.day || st.day.k !== k) st.day = { k, done: [] };
        return st;
      }
    } catch (e) {}
    return Object.assign({}, DEFAULT_STATE, { day: { k: dayIndex(), done: [] } });
  }

  function saveState(st) {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(st));
    } catch (e) {}
  }

  function rateTable(st, tableId, grade, acc) {
    // grade: 0 = Otra vez, 1 = Difícil, 2 = Bien, 3 = Fácil
    const p = st.srs[tableId] || { b: 0, d: 0, passes: 0, lastAcc: 0 };
    const b = [0, Math.max(p.b, 1), Math.min(p.b + 1, 5), Math.min(p.b + 2, 5)][grade];
    const jit = b >= 2 ? 0.9 + Math.random() * 0.2 : 1;
    st.srs[tableId] = {
      b,
      d: Date.now() + (grade ? Math.round(INT[b] * jit * DAY) : 0),
      passes: (p.passes || 0) + 1,
      lastAcc: acc != null ? acc : p.lastAcc
    };
    const k = dayIndex();
    if (!st.day || st.day.k !== k) st.day = { k, done: [] };
    if (grade > 0 && !st.day.done.includes(tableId)) st.day.done.push(tableId);
    saveState(st);
  }

  function dueTables(st) {
    const now = Date.now();
    const k = dayIndex();
    const doneToday = st.day && st.day.k === k ? st.day.done : [];
    const due = DATA.TABLES.filter(t => {
      const p = st.srs[t.id];
      return p && p.d <= now && !doneToday.includes(t.id);
    });
    // Prioridad: mayor retraso relativo al intervalo
    due.sort((a, b) => {
      const pa = st.srs[a.id], pb = st.srs[b.id];
      const ra = (now - pa.d) / DAY / Math.max(1, INT[pa.b]);
      const rb = (now - pb.d) / DAY / Math.max(1, INT[pb.b]);
      return rb - ra;
    });
    const remainingCap = Math.max(0, (st.cap || 10) - doneToday.length);
    return {
      queue: due.slice(0, remainingCap),
      totalDue: due.length,
      doneCount: doneToday.length,
      cap: st.cap || 10
    };
  }

  function levelProgress(st) {
    const out = [];
    (DATA.LEVELS || []).forEach((lv, idx) => {
      const done = lv.tables.filter(tid => st.srs[tid] && st.srs[tid].passes > 0).length;
      const total = lv.tables.length;
      const prev = idx > 0 ? out[idx - 1] : null;
      const unlocked = idx === 0 || Boolean(st.freeMode) || (prev && prev.done >= prev.req);
      const nextTableId = lv.tables.find(tid => !(st.srs[tid] && st.srs[tid].passes > 0)) || lv.tables[0];
      out.push({
        ...lv,
        done,
        total,
        unlocked,
        completed: done >= total,
        passedReq: done >= lv.req,
        needFromPrev: prev ? Math.max(0, prev.req - prev.done) : 0,
        nextTableId
      });
    });
    return out;
  }

  function todayPlan(st) {
    const levels = levelProgress(st);
    const target = st.dailyGoal || 2;
    const k = dayIndex();
    const doneToday = (st.day && st.day.k === k ? st.day.done : []).length;
    const due = dueTables(st);
    // Nivel activo: el primer nivel desbloqueado aún no completado (o el último si ya completó todos)
    const activeLevel = levels.find(l => l.unlocked && !l.completed) || levels[levels.length - 1];
    // Si hay algún repaso vencido y aún queda espacio en el plan de hoy (priorizar 1 repaso antes de nueva lección)
    const hasDue = due.queue.length > 0 && doneToday === 0;
    let nextTableId = activeLevel.nextTableId;
    let kind = "nueva";
    let itemLevel = activeLevel;

    if (hasDue) {
      nextTableId = due.queue[0].id;
      kind = "repaso";
      itemLevel = levels.find(l => l.tables.includes(nextTableId)) || activeLevel;
    } else if (activeLevel.completed) {
      // Si ya completó todo el nivel activo, busca el primer ejercicio pendiente de cualquier nivel desbloqueado o refuerza uno existente
      const pendingLv = levels.find(l => l.unlocked && l.done < l.total);
      if (pendingLv) {
        itemLevel = pendingLv;
        nextTableId = pendingLv.nextTableId;
      } else {
        kind = "repaso";
      }
    }

    const indexInLevel = Math.max(0, itemLevel.tables.indexOf(nextTableId)) + 1;
    return {
      doneToday,
      target,
      completedToday: doneToday >= target,
      dueCount: due.queue.length,
      activeLevel,
      levels,
      nextItem: {
        tableId: nextTableId,
        kind,
        level: itemLevel,
        indexInLevel
      }
    };
  }

  window.CONJ_ENGINE = {
    toGreek,
    stripGreek,
    gradeGreek,
    instantiateTable,
    loadState,
    saveState,
    rateTable,
    dueTables,
    levelProgress,
    todayPlan,
    INT
  };
})();
