/* Conjugar GR — Currículo ordenado (Reading Greek §367–389 + irregulares esenciales)
   Descomposición de cada forma: parts = [prefijo, raíz/tema, sufijo, desinencia]
   Todo el griego en Unicode NFC estricto (sin homóglifos latinos/cirílicos). */
(function () {
  const BLOCKS = [
    {
      id: "b0",
      num: "0",
      title: "Mapa maestro de desinencias",
      rg: "RG §384",
      desc: "Las 4 series de desinencias personales (primarias y secundarias; activa y media-pasiva) y las reglas de aumento y reduplicación."
    },
    {
      id: "birr",
      num: "★",
      title: "Irregulares esenciales (desde el día 1)",
      rg: "RG §385–388",
      irr: true,
      desc: "Los verbos más frecuentes en Platón, Aristóteles y Reading Greek: εἰμί (ser), φημί (decir), οἶδα (saber), εἶμι (ir), ἔχω (tener), ἔρχομαι (venir), ὁράω/εἶδον (ver), λέγω/εἶπον (decir)."
    },
    {
      id: "b1",
      num: "1",
      title: "Sistema de Presente en -ω",
      rg: "RG §367",
      desc: "Presente e Imperfecto (activo y medio-pasivo), Imperativo, Infinitivo y Participio con vocal temática ο/ε y aumento silábico/temporal."
    },
    {
      id: "b2",
      num: "2",
      title: "Verbos contractos (-άω, -έω, -όω)",
      rg: "RG §373–375",
      desc: "Presente e Imperfecto en -άω (τιμάω), -έω (ποιέω) y -όω (δηλόω) con sus contracciones vocálicas."
    },
    {
      id: "b3",
      num: "3",
      title: "Sistema de Aoristo (1º, 2º y Pasivo)",
      rg: "RG §368–370",
      desc: "Aoristo 1º sigmático (-σα-), Aoristo 2º temático (ἔλαβον, εἶδον) y Aoristo pasivo (-θην con desinencias activas)."
    },
    {
      id: "b4",
      num: "4",
      title: "Sistema de Futuro",
      rg: "RG §371",
      desc: "Futuro activo (-σω), medio (-σομαι), pasivo (-θήσομαι) y futuros líquidos contractos (-ῶ)."
    },
    {
      id: "b5",
      num: "5",
      title: "Modos oblicuos: Subjuntivo y Optativo",
      rg: "RG §367–368",
      desc: "Vista comparada de 4 columnas estilo Reading Greek (Indicativo · Imperativo · Optativo · Subjuntivo) en Presente y Aoristo."
    },
    {
      id: "b6",
      num: "6",
      title: "Perfecto y Pluscuamperfecto",
      rg: "RG §372",
      desc: "Reduplicación (πε-, λε-, γε-), sufijo -κα en activa, desinencias directas en media-pasiva (-μαι, -σαι, -ται) y Pluscuamperfecto."
    },
    {
      id: "b7",
      num: "7",
      title: "Verbos atemáticos en -μι",
      rg: "RG §376–383",
      desc: "Alternancia vocálica y desinencias atemáticas en δίδωμι (dar), τίθημι (poner), ἵστημι (colocar/estar), ἀφίημι (soltar) y δείκνυμι (mostrar)."
    },
    {
      id: "b8",
      num: "8",
      title: "6 partes principales y lectura real",
      rg: "RG §389 + Mikra",
      desc: "Integración de las 6 partes principales y producción forzada sobre oraciones de Reading Greek, Antología Mikra, Platón y Aristóteles."
    }
  ];

  const VERBS = {
    pauw: {
      id: "pauw",
      lemma: "παύω / παύομαι",
      parts: "παύω, παύσω, ἔπαυσα, πέπαυκα, πέπαυμαι, ἐπαύθην",
      cls: "ω-reg",
      es: "detener, hacer cesar (med.: cesar, detenerse)",
      pie: "Raíz griega παυ- «golpear, detener» (cf. español pausa).",
      stems: { pres: "παυ", impfPre: "ἐ", fut: "παυσ", aor1: "παυσ", perfPre: "πε", perf: "παυ", aorp: "παυθ" },
      ctx: [
        { gr: "Ὁ νόμος παύει τὴν ὕβριν ἐν τῇ πόλει.", es: "La ley detiene la desmesura en la ciudad." },
        { gr: "Ἐπεὶ ὁ ῥήτωρ ἐπαύσατο, πάντες ἐσίγησαν.", es: "Cuando el orador cesó (de hablar), todos guardaron silencio." },
        { gr: "Πέπαυται ὁ πόλεμος καὶ εἰρήνη ἐστίν.", es: "La guerra ha cesado y hay paz." }
      ]
    },
    luw: {
      id: "luw",
      lemma: "λύω",
      parts: "λύω, λύσω, ἔλυσα, λέλυκα, λέλυμαι, ἐλύθην",
      cls: "ω-reg",
      es: "desatar, liberar, disolver",
      pie: "PIE *leuH- «soltar, separar» (cf. al. los, ingl. loose, análisis).",
      stems: { pres: "λυ", impfPre: "ἐ", fut: "λυσ", aor1: "λυσ", perfPre: "λε", perf: "λυ", aorp: "λυθ" },
      ctx: [
        { gr: "Οἱ στρατιῶται λύουσι τοὺς αἰχμαλώτους.", es: "Los soldados liberan a los prisioneros." },
        { gr: "Ἡ βουλὴ ἔλυσε τὴν ἐκκλησίαν.", es: "El consejo disolvió la asamblea." },
        { gr: "Τὸ σῶμα λύεται, ἡ δὲ ψυχὴ ἀθάνατός ἐστιν.", es: "El cuerpo se disuelve, pero el alma es inmortal." }
      ]
    },
    keleuw: {
      id: "keleuw",
      lemma: "κελεύω",
      parts: "κελεύω, κελεύσω, ἐκέλευσα, κεκέλευκα, κεκέλευσμαι, ἐκελεύσθην",
      cls: "ω-reg",
      es: "ordenar, exhortar, mandar (+ ac. e inf.)",
      pie: "PIE *kel- «empujar, llamar» (cf. κέλης, lat. celer).",
      stems: { pres: "κελευ", impfPre: "ἐ", fut: "κελευσ", aor1: "κελευσ", perfPre: "κε", perf: "κελευ" },
      ctx: [
        { gr: "Ὁ στρατηγὸς κελεύει τοὺς ὁπλίτας μένειν.", es: "El general ordena a los hoplitas quedarse." },
        { gr: "Οἱ ἄρχοντες ἐκέλευον τοὺς πολίτας ἀκούειν.", es: "Los magistrados ordenaban a los ciudadanos escuchar." },
        { gr: "Σωκράτης ἐκέλευσε τὸν παῖδα καλέσαι αὐτόν.", es: "Sócrates mandó al muchacho llamarlo." }
      ]
    },
    bouleuw: {
      id: "bouleuw",
      lemma: "βουλεύω / βουλεύομαι",
      parts: "βουλεύω, βουλεύσω, ἐβούλευσα, βεβούλευκα, βεβούλευμαι, ἐβουλεύθην",
      cls: "ω-reg",
      es: "aconsejar, deliberar (med.: decidir, tramar)",
      pie: "De βουλή «consejo, voluntad» (PIE *gʷelH- «querer, elegir»).",
      stems: { pres: "βουλευ", impfPre: "ἐ", fut: "βουλευσ", aor1: "βουλευσ", perfPre: "βε", perf: "βουλευ", aorp: "βουλευθ" },
      ctx: [
        { gr: "Ἡ βουλὴ περὶ τῆς εἰρήνης βουλεύεται.", es: "El consejo delibera sobre la paz." },
        { gr: "Καλῶς ἐβούλευσας τοῖς φίλοις, ὦ Σώκρατες.", es: "Aconsejaste bien a tus amigos, Sócrates." },
        { gr: "Οὐ ῥᾴδιόν ἐστιν ἄνευ σοφίας βουλεύεσθαι.", es: "No es fácil deliberar sin sabiduría." }
      ]
    },
    paideuw: {
      id: "paideuw",
      lemma: "παιδεύω",
      parts: "παιδεύω, παιδεύσω, ἐπαίδευσα, πεπαίδευκα, πεπαίδευμαι, ἐπαιδεύθην",
      cls: "ω-reg",
      es: "educar, formar, instruir",
      pie: "De παῖς, παιδός «niño» (cf. pedagogía, enciclopedia).",
      stems: { pres: "παιδευ", impfPre: "ἐ", fut: "παιδευσ", aor1: "παιδευσ", perfPre: "πε", perf: "παιδευ", aorp: "παιδευθ" },
      ctx: [
        { gr: "Ἡ μουσικὴ καὶ ἡ γυμναστικὴ παιδεύουσι τοὺς νέους.", es: "La música y la gimnasia educan a los jóvenes." },
        { gr: "Περικλῆς ἔφη τὴν πόλιν παιδεύειν τὴν Ἑλλάδα.", es: "Pericles dijo que la ciudad educaba a Grecia." },
        { gr: "Οἱ πεπαιδευμένοι γιγνώσκουσι τὸ δίκαιον.", es: "Los hombres educados conocen lo justo." }
      ]
    },
    pisteuw: {
      id: "pisteuw",
      lemma: "πιστεύω",
      parts: "πιστεύω, πιστεύσω, ἐπίστευσα, πεπίστευκα, πεπίστευμαι, ἐπιστεύθην",
      cls: "ω-reg",
      es: "creer, confiar en (+ dat.)",
      pie: "PIE *bʰeidʰ- «confiar, persuadir» (cf. πείθω, lat. fīdō, al. bitten).",
      stems: { pres: "πιστευ", impfPre: "ἐ", fut: "πιστευσ", aor1: "πιστευσ", perfPre: "πε", perf: "πιστευ", aorp: "πιστευθ" },
      ctx: [
        { gr: "Πιστεύω τοῖς λόγοις τοῦ διδασκάλου.", es: "Confío en las palabras del maestro." },
        { gr: "Οὐδεὶς ἐπίστευε τοῖς ψεύδεσιν αὐτοῦ.", es: "Nadie creía sus mentiras." },
        { gr: "Μὴ πίστευε ταῖς κολακείαις τῶν ῥητόρων.", es: "No confíes en las adulaciones de los oradores." }
      ]
    },
    grafw: {
      id: "grafw",
      lemma: "γράφω",
      parts: "γράφω, γράψω, ἔγραψα, γέγραφα, γέγραμμαι, ἐγράφην",
      cls: "ω-lab",
      es: "escribir, dibujar, proponer (una ley)",
      pie: "PIE *gerbʰ- «rayar, grabar» (cf. al. kerben, ingl. carve, gráfico).",
      stems: { pres: "γραφ", impfPre: "ἐ", fut: "γραψ", aor1: "γραψ", perfPre: "γε", perf: "γραφ" },
      ctx: [
        { gr: "Πλάτων γράφει τοὺς διαλόγους ἐν Ἀθήναις.", es: "Platón escribe los diálogos en Atenas." },
        { gr: "Σόλων ἔγραψε τοὺς νόμους τοῖς Ἀθηναίοις.", es: "Solón escribió las leyes para los atenienses." },
        { gr: "Γέγραπται ἐν τῇ στήλῃ τὸ ὄνομα αὐτοῦ.", es: "Su nombre está escrito en la estela." }
      ]
    },
    arcw: {
      id: "arcw",
      lemma: "ἄρχω / ἄρχομαι",
      parts: "ἄρχω, ἄρξω, ἦρξα, ἦρχα, ἦργμαι, ἤρχθην",
      cls: "ω-vel",
      es: "mandar, gobernar (+ gen.); med.: comenzar (+ gen.)",
      pie: "Raíz griega ἀρχ- «principio, mando» (cf. arconte, monarquía).",
      stems: { pres: "ἀρχ", impfPre: "ἠ", fut: "ἀρξ", aor1: "ἀρξ" },
      ctx: [
        { gr: "Ὁ νόμος ἄρχει πάντων τῶν πολιτῶν.", es: "La ley gobierna a todos los ciudadanos." },
        { gr: "Πρῶτον μὲν ἤρξαντο τῆς ὁδοῦ ἅμα ἕῳ.", es: "Primero emprendieron el camino al alba." },
        { gr: "Ὁ ἄρχων δίκαιος καλῶς ἦρχε τῆς πόλεως.", es: "El arconte justo gobernaba bien la ciudad." }
      ]
    },
    timaw: {
      id: "timaw",
      lemma: "τιμάω",
      parts: "τιμάω (τιμῶ), τιμήσω, ἐτίμησα, τετίμηκα, τετίμημαι, ἐτιμήθην",
      cls: "α-contracto",
      es: "honrar, estimar, valorar",
      pie: "PIE *kʷei- «apreciar, pagar» (cf. τιμή, τίω, ἔντιμος).",
      stems: { pres: "τιμα", impfPre: "ἐ", fut: "τιμησ", aor1: "τιμησ", perfPre: "τε", perf: "τιμη" },
      ctx: [
        { gr: "Οἱ πολῖται τιμῶσι τοὺς ἀγαθοὺς ἄνδρας.", es: "Los ciudadanos honran a los hombres buenos." },
        { gr: "Τίμα τὸν πατέρα καὶ τὴν μητέρα.", es: "Honra a tu padre y a tu madre." },
        { gr: "Πάντες ἐτίμων τὸν Σωκράτη διὰ τὴν ἀρετήν.", es: "Todos honraban a Sócrates por su virtud." }
      ]
    },
    nikaw: {
      id: "nikaw",
      lemma: "νικάω",
      parts: "νικάω (νικῶ), νικήσω, ἐνίκησα, νενίκηκα, νενίκημαι, ἐνικήθην",
      cls: "α-contracto",
      es: "vencer, superar",
      pie: "De νίκη «victoria» (cf. Νίκη, Nicolás).",
      stems: { pres: "νικα", impfPre: "ἐ", fut: "νικησ", aor1: "νικησ", perfPre: "νε", perf: "νικη" },
      ctx: [
        { gr: "Ὁ λόγος ὁ δίκαιος νικᾷ τὸν ἄδικον.", es: "El argumento justo vence al injusto." },
        { gr: "Οἱ Ἀθηναῖοι ἐνίκησαν τοὺς Πέρσας ἐν Μαραθῶνι.", es: "Los atenienses vencieron a los persas en Maratón." },
        { gr: "Κρεῖττόν ἐστι νικᾶν ἑαυτόν.", es: "Es mejor vencerse a sí mismo." }
      ]
    },
    erwtaw: {
      id: "erwtaw",
      lemma: "ἐρωτάω",
      parts: "ἐρωτάω (ἐρωτῶ), ἐρωτήσω, ἠρόμην / ἠρώτησα",
      cls: "α-contracto",
      es: "preguntar, interrogar",
      pie: "De ἔρομαι «preguntar» (aumento temporal ε > η).",
      stems: { pres: "ἐρωτα", impfPre: "ἠ", fut: "ἐρωτησ", aor1: "ἐρωτησ" },
      ctx: [
        { gr: "Σωκράτης ἀεὶ ἐρωτᾷ τί ἐστιν ἡ ἀρετή.", es: "Sócrates pregunta siempre qué es la virtud." },
        { gr: "Ὁ διδάσκαλος ἠρώτα τοὺς μαθητάς.", es: "El maestro interrogaba a los discípulos." },
        { gr: "Ἐρώτησον αὐτὸν εἰ ἀληθῆ λέγει.", es: "Pregúntale si dice la verdad." }
      ]
    },
    poiew: {
      id: "poiew",
      lemma: "ποιέω / ποιέομαι",
      parts: "ποιέω (ποιῶ), ποιήσω, ἐποίησα, πεποίηκα, πεποίημαι, ἐποιήθην",
      cls: "ε-contracto",
      es: "hacer, crear, producir; med.: considerar",
      pie: "PIE *kʷei- «apilar, construir» (cf. ποίησις, poeta).",
      stems: { pres: "ποιε", impfPre: "ἐ", fut: "ποιησ", aor1: "ποιησ", perfPre: "πε", perf: "ποιη" },
      ctx: [
        { gr: "Τί ποιεῖς ἐνθάδε, ὦ ἑταῖρε;", es: "¿Qué haces aquí, compañero?" },
        { gr: "Ὁ δῆμος ἐποίει εἰρήνην πρὸς τοὺς συμμάχους.", es: "El pueblo hacía la paz con los aliados." },
        { gr: "Ὁ θεὸς πάντα καλῶς πεποίηκεν.", es: "Dios ha hecho todas las cosas bellamente." }
      ]
    },
    zhtew: {
      id: "zhtew",
      lemma: "ζητέω",
      parts: "ζητέω (ζητῶ), ζητήσω, ἐζήτησα, ἐζήτηκα",
      cls: "ε-contracto",
      es: "buscar, investigar, indagar",
      pie: "PIE *yeh₂- «buscar, pedir con celo» (cf. ζῆλος).",
      stems: { pres: "ζητε", impfPre: "ἐ", fut: "ζητησ", aor1: "ζητησ" },
      ctx: [
        { gr: "Ζητοῦμεν τὴν ἀλήθειαν μετὰ σοῦ.", es: "Buscamos la verdad contigo." },
        { gr: "Πάντες οἱ φιλόσοφοι ἐζήτουν τὴν ἀρχὴν τῶν ὄντων.", es: "Todos los filósofos buscaban el principio de los seres." },
        { gr: "Ζήτει τὴν σοφίαν μᾶλλον ἢ τὸν πλοῦτον.", es: "Busca la sabiduría antes que la riqueza." }
      ]
    },
    noew: {
      id: "noew",
      lemma: "νοέω",
      parts: "νοέω (νοῶ), νοήσω, ἐνόησα, νενόηκα, νενόημαι, ἐνοήθην",
      cls: "ε-contracto",
      es: "pensar, inteligir, comprender",
      pie: "De νοῦς «mente, intelecto» (PIE *nes- «regresar sano, percibir»).",
      stems: { pres: "νοε", impfPre: "ἐ", fut: "νοησ", aor1: "νοησ", perfPre: "νε", perf: "νοη" },
      ctx: [
        { gr: "Ὁ νοῦς νοεῖ τὰ νοητά.", es: "El intelecto intelige lo inteligible." },
        { gr: "Οὐκ ἐνόουν τί λέγει ὁ ξένος.", es: "No comprendía qué decía el extranjero." },
        { gr: "Νόει πρὸ τοῦ λέγειν.", es: "Piensa antes de hablar." }
      ]
    },
    filew: {
      id: "filew",
      lemma: "φιλέω",
      parts: "φιλέω (φιλῶ), φιλήσω, ἐφίλησα, πεφίληκα, πεφίλημαι, ἐφιλήθην",
      cls: "ε-contracto",
      es: "amar, querer, soler (+ inf.)",
      pie: "De φίλος «amigo, querido» (cf. φιλοσοφία, filantropía).",
      stems: { pres: "φιλε", impfPre: "ἐ", fut: "φιλησ", aor1: "φιλησ", perfPre: "πε", perf: "φιλη" },
      ctx: [
        { gr: "Οἱ ἄνθρωποι φιλοῦσι τὴν αἴσθησιν.", es: "Los hombres aman la sensación (Arist. Met. 980a)." },
        { gr: "Ὁ δίκαιος ἀεὶ φιλεῖ τὴν ἀλήθειαν.", es: "El justo ama siempre la verdad." },
        { gr: "Οἱ πολῖται ἐφίλουν τὸν ἀγαθὸν ἄρχοντα.", es: "Los ciudadanos amaban al buen gobernante." }
      ]
    },
    dhlow: {
      id: "dhlow",
      lemma: "δηλόω",
      parts: "δηλόω (δηλῶ), δηλώσω, ἐδήλωσα, δεδήλωκα, δεδήλωμαι, ἐδηλώθην",
      cls: "ο-contracto",
      es: "mostrar, manifestar, aclarar",
      pie: "De δῆλος «claro, evidente» (PIE *dey- «brillar»).",
      stems: { pres: "δηλο", impfPre: "ἐ", fut: "δηλωσ", aor1: "δηλωσ", perfPre: "δε", perf: "δηλω" },
      ctx: [
        { gr: "Ὁ λόγος δηλοῖ τὴν διάνοιαν τοῦ ἀνδρός.", es: "El discurso manifiesta el pensamiento del hombre." },
        { gr: "Οἱ μάρτυρες ἐδήλουν τὰ γενόμενα.", es: "Los testigos ponían de manifiesto lo ocurrido." },
        { gr: "Δήλωσον ἡμῖν τί βούλει λέγειν.", es: "Acláranos qué quieres decir." }
      ]
    },
    doulow: {
      id: "doulow",
      lemma: "δουλόω / δουλόομαι",
      parts: "δουλόω (δουλῶ), δουλώσω, ἐδούλωσα, δεδούλωκα, δεδούλωμαι, ἐδουλώθην",
      cls: "ο-contracto",
      es: "esclavizar, someter",
      pie: "De δοῦλος «esclavo» (cf. dulía).",
      stems: { pres: "δουλο", impfPre: "ἐ", fut: "δουλωσ", aor1: "δουλωσ", perfPre: "δε", perf: "δουλω" },
      ctx: [
        { gr: "Ὁ τύραννος δουλοῖ τοὺς ἐλευθέρους.", es: "El tirano esclaviza a los hombres libres." },
        { gr: "Αἱ ἐπιθυμίαι δουλοῦνται τὴν ψυχήν.", es: "Los deseos someten al alma." },
        { gr: "Οἱ βάρβαροι ἐδούλουν πολλὰς πόλεις.", es: "Los bárbaros sometían muchas ciudades." }
      ]
    },
    nomizw: {
      id: "nomizw",
      lemma: "νομίζω",
      parts: "νομίζω, νομιῶ, ἐνόμισα, νενόμικα, νενόμισμαι, ἐνομίσθην",
      cls: "ω-δ",
      es: "creer, pensar, considerar, acostumbrar",
      pie: "De νόμος «ley, costumbre» (PIE *nem- «repartir», al. nehmen).",
      stems: { pres: "νομιζ", impfPre: "ἐ", aor1: "νομισ" },
      ctx: [
        { gr: "Νομίζω τοὺς θεοὺς σοφοὺς εἶναι.", es: "Creo que los dioses son sabios." },
        { gr: "Πάντες ἐνόμισαν αὐτὸν δίκαιον εἶναι.", es: "Todos lo consideraron justo." },
        { gr: "Οὕτω νομίζουσιν οἱ Ἀθηναῖοι.", es: "Así suelen pensar los atenienses." }
      ]
    },
    prattw: {
      id: "prattw",
      lemma: "πράττω",
      parts: "πράττω, πράξω, ἔπραξα, πέπραχα / πέπραγα, πέπραγμαι, ἐπράχθην",
      cls: "ω-vel",
      es: "hacer, obrar, pasarla (καλῶς πράττω)",
      pie: "PIE *per- «atravesar, llevar a término» (cf. πρᾶξις, práctica).",
      stems: { pres: "πραττ", impfPre: "ἐ", fut: "πραξ", aor1: "πραξ", perfPre: "πε" },
      ctx: [
        { gr: "Τί πράττεις, ὦ φίλε; Καλῶς πράττω.", es: "¿Cómo estás (qué haces), amigo? Estoy bien." },
        { gr: "Οἱ ἄνδρες τὰ δίκαια ἔπραξαν.", es: "Los hombres obraron con justicia." },
        { gr: "Χαλεπὸν τὰ καλὰ πράττειν ἐστίν.", es: "Es difícil realizar las cosas bellas." }
      ]
    },
    lambanw: {
      id: "lambanw",
      lemma: "λαμβάνω",
      parts: "λαμβάνω, λήψομαι, ἔλαβον, εἴληφα, εἴλημμαι, ἐλήφθην",
      cls: "aor2",
      es: "tomar, coger, recibir, comprender",
      pie: "PIE *slagʷ- «agarrar» (cf. sílaba, dilema).",
      stems: { pres: "λαμβαν", impfPre: "ἐ", aor2: "λαβ" },
      ctx: [
        { gr: "Λάβε τὸ βιβλίον καὶ ἀνάγνωθι.", es: "Toma el libro y lee." },
        { gr: "Οἱ στρατιῶται ἔλαβον τὴν πόλιν νυκτός.", es: "Los soldados tomaron la ciudad de noche." },
        { gr: "Μετὰ τὸν ἀγῶνα λήψονται τὸν στέφανον.", es: "Después del certamen recibirán la corona." }
      ]
    },
    euriskw: {
      id: "euriskw",
      lemma: "εὑρίσκω",
      parts: "εὑρίσκω, εὑρήσω, ηὗρον (εὗρον), ηὕρηκα, ηὕρημαι, ηὑρέθην",
      cls: "aor2",
      es: "encontrar, hallar, descubrir",
      pie: "PIE *weh₂- / *wer- «encontrar» (cf. ¡eureka!).",
      stems: { pres: "εὑρισκ", impfPre: "η", aor2: "ὑρ" },
      ctx: [
        { gr: "Ζητοῦντες εὑρήσομεν τὴν ὁδόν.", es: "Buscando encontraremos el camino." },
        { gr: "Ὁ Σωκράτης ηὗρε τὴν ἀπόκρισιν.", es: "Sócrates halló la respuesta." },
        { gr: "Οὐ ῥᾴδιον εὑρεῖν ἄνδρα σοφόν.", es: "No es fácil encontrar a un hombre sabio." }
      ]
    },
    manthanw: {
      id: "manthanw",
      lemma: "μανθάνω",
      parts: "μανθάνω, μαθήσομαι, ἔμαθον, μεμάθηκα",
      cls: "aor2",
      es: "aprender, comprender, enterarse",
      pie: "PIE *mendʰ- «dirigir la mente» (cf. matemática).",
      stems: { pres: "μανθαν", impfPre: "ἐ", aor2: "μαθ" },
      ctx: [
        { gr: "Μανθάνομεν τὴν Ἑλληνικὴν γλῶτταν.", es: "Aprendemos la lengua griega." },
        { gr: "Πολλὰ ἔμαθον παρὰ τοῦ διδασκάλου.", es: "Aprendí muchas cosas del maestro." },
        { gr: "Ὁ σοφὸς ἀεὶ μανθάνει τι νέον.", es: "El sabio aprende siempre algo nuevo." }
      ]
    },
    gignomai: {
      id: "gignomai",
      lemma: "γίγνομαι",
      parts: "γίγνομαι, γενήσομαι, ἐγενόμην, γέγονα, γεγένημαι",
      cls: "deponente-aor2",
      es: "llegar a ser, nacer, suceder",
      pie: "PIE *ǵenh₁- «engendrar, nacer» (cf. lat. gignō, génesis, al. Kind).",
      stems: { pres: "γιγν", impfPre: "ἐ", aor2: "γεν" },
      ctx: [
        { gr: "Ἐγένετο θόρυβος μέγας ἐν τῷ θεάτρῳ.", es: "Se produjo un gran alboroto en el teatro." },
        { gr: "Οἱ νέοι γίγνονται ἄνδρες ἀγαθοί.", es: "Los jóvenes llegan a ser hombres buenos." },
        { gr: "Τί ἂν γένοιτο ἄνευ ἀρετῆς;", es: "¿Qué podría llegar a ser sin virtud?" }
      ]
    },
    menw: {
      id: "menw",
      lemma: "μένω",
      parts: "μένω, μενῶ, ἔμεινα, μεμένηκα",
      cls: "líquido",
      es: "permanecer, quedarse, esperar",
      pie: "PIE *men- «permanecer» (cf. lat. maneō, esp. permanecer).",
      stems: { pres: "μεν", impfPre: "ἐ", fut: "μεν", aor1: "μειν" },
      ctx: [
        { gr: "Οἱ φύλακες μένουσιν ἐπὶ τῆς ἀκροπόλεως.", es: "Los guardias permanecen en la acrópolis." },
        { gr: "Μενῶ ἐνθάδε ἕως ἂν ἔλθῃς.", es: "Me quedaré aquí hasta que vengas." },
        { gr: "Ὁ νόμος ἀεὶ βέβαιος μένει.", es: "La ley permanece siempre firme." }
      ]
    },
    aggellw: {
      id: "aggellw",
      lemma: "ἀγγέλλω",
      parts: "ἀγγέλλω, ἀγγελῶ, ἤγγειλα, ἤγγελκα, ἤγγελμαι, ἠγγέλθην",
      cls: "líquido",
      es: "anunciar, dar noticia, informar",
      pie: "De ἄγγελος «mensajero» (cf. ángel, evangelio).",
      stems: { pres: "ἀγγελλ", impfPre: "ἠ", fut: "ἀγγελ" },
      ctx: [
        { gr: "Ὁ ἄγγελος ἀγγελεῖ τὴν νίκην τοῖς πολίταις.", es: "El mensajero anunciará la victoria a los ciudadanos." },
        { gr: "Τί ἀγγέλλεις ἡμῖν σήμερον;", es: "¿Qué nos anuncias hoy?" },
        { gr: "Ταῦτα ἤγγειλαν οἱ πρέσβεις.", es: "Esto anunciaron los embajadores." }
      ]
    },
    gignwskw: {
      id: "gignwskw",
      lemma: "γιγνώσκω",
      parts: "γιγνώσκω, γνώσομαι, ἔγνων, ἔγνωκα, ἔγνωσμαι, ἐγνώσθην",
      cls: "irreg-fut",
      es: "conocer, reconocer, juzgar",
      pie: "PIE *ǵneh₃- «conocer» (cf. lat. nōscō, al. kennen, gnosis).",
      stems: { pres: "γιγνωσκ", impfPre: "ἐ" },
      ctx: [
        { gr: "Γνῶθι σαυτόν.", es: "Conócete a ti mismo." },
        { gr: "Οἱ σοφοὶ γιγνώσκουσι τὴν ἀνθρωπίνην φύσιν.", es: "Los sabios conocen la naturaleza humana." },
        { gr: "Μόλις ἔγνων τὸν παλαιὸν φίλον.", es: "Apenas reconocí al viejo amigo." }
      ]
    },
    akouw: {
      id: "akouw",
      lemma: "ἀκούω",
      parts: "ἀκούω, ἀκούσομαι, ἤκουσα, ἀκήκοα, ἠκούσθην",
      cls: "ω-reg",
      es: "oír, escuchar (+ gen. de persona / ac. de cosa)",
      pie: "PIE *h₂ek-ous- «tener oído agudo» (cf. acústica, al. hören).",
      stems: { pres: "ἀκου", impfPre: "ἠ", aor1: "ἀκουσ" },
      ctx: [
        { gr: "Ἀκούω τῆς φωνῆς τοῦ Σωκράτους.", es: "Escucho la voz de Sócrates." },
        { gr: "Πάντες ἤκουσαν τοὺς λόγους αὐτοῦ.", es: "Todos escucharon sus palabras." },
        { gr: "Ἄκουσόν μου, ὦ ἑταῖρε.", es: "Escúchame, compañero." }
      ]
    },
    // === IRREGULARES ESENCIALES (desde el día 1) ===
    eimi: {
      id: "eimi",
      lemma: "εἰμί",
      parts: "εἰμί, ἔσομαι, (ἐγενόμην)",
      cls: "irreg-esencial",
      es: "ser, estar, haber, existir",
      pie: "PIE *h₁es- «ser» (cf. lat. sum/est, al. ist, ingl. is, fr. est).",
      stems: {},
      ctx: [
        { gr: "Πάντες ἄνθρωποι τοῦ εἰδέναι ὀρέγονται φύσει· ὁ δὲ θεός ἐστιν ἀγαθός.", es: "Todos los hombres desean por naturaleza saber; y Dios es bueno." },
        { gr: "Ἐγώ εἰμι πολίτης τῆς Ἀθηναίων πόλεως.", es: "Yo soy ciudadano de la ciudad de los atenienses." },
        { gr: "Ὁ βίος βραχύς, ἡ δὲ τέχνη μακρά ἐστιν.", es: "La vida es breve, pero el arte es largo." }
      ]
    },
    fhmi: {
      id: "fhmi",
      lemma: "φημί",
      parts: "φημί, φήσω, ἔφησα",
      cls: "irreg-esencial",
      es: "decir, afirmar",
      pie: "PIE *bʰeh₂- «hablar, hacer brillar» (cf. lat. fārī, profeta, fama).",
      stems: {},
      ctx: [
        { gr: "Σωκράτης φησὶν ἀληθῆ λέγειν.", es: "Sócrates afirma decir la verdad." },
        { gr: "Τί φῄς; Οὐ γὰρ μανθάνω.", es: "¿Qué dices? Pues no comprendo." },
        { gr: "Ἔφη ὁ Πλάτων τὸ θαυμάζειν ἀρχὴν εἶναι φιλοσοφίας.", es: "Dijo Platón que el asombro es principio de la filosofía." }
      ]
    },
    oida: {
      id: "oida",
      lemma: "οἶδα",
      parts: "οἶδα (perf. con sentido pres.), ᾔδη (plusc.), εἴσομαι (fut.)",
      cls: "irreg-esencial",
      es: "saber, conocer (lit. «haber visto»)",
      pie: "PIE *weid- «ver, saber» (cf. εἶδον, lat. videō, al. wissen, ingl. wit).",
      stems: {},
      ctx: [
        { gr: "Ἓν οἶδα ὅτι οὐδὲν οἶδα.", es: "Una sola cosa sé: que nada sé." },
        { gr: "Οἴδαμεν τί δεῖ πράττειν.", es: "Sabemos qué es necesario hacer." },
        { gr: "Οὐκ ᾔδη ὅπου εἴη ὁ φίλος.", es: "No sabía dónde estaba su amigo." }
      ]
    },
    eimi_go: {
      id: "eimi_go",
      lemma: "εἶμι",
      parts: "εἶμι (pres. con sentido fut.), ᾖα / ᾔειν (impf.)",
      cls: "irreg-esencial",
      es: "ir, marchar (en indic. pres. significa «iré»)",
      pie: "PIE *h₁ei- «ir» (cf. lat. eō / īre, ἴθι «¡ve!»).",
      stems: {},
      ctx: [
        { gr: "Αὔριον εἶμι εἰς τὸ ἄστυ μετὰ σοῦ.", es: "Mañana iré a la ciudad contigo." },
        { gr: "Ἴθι οὖν, ὦ παῖ, καὶ κάλεσον αὐτόν.", es: "Ve, pues, muchacho, y llámalo." },
        { gr: "Οἱ πολῖται ᾖσαν εἰς τὴν ἀγοράν.", es: "Los ciudadanos iban hacia el ágora." }
      ]
    },
    ecw: {
      id: "ecw",
      lemma: "ἔχω",
      parts: "ἔχω, ἕξω / σχήσω, ἔσχον, ἔσχηκα",
      cls: "irreg-esencial",
      es: "tener, poseer, mantener; (+ adv.) encontrarse",
      pie: "PIE *seǵʰ- «sostener, dominar» (cf. ἐποχή, esquema; *s > h > espíritu áspero en ἕξω).",
      stems: {},
      ctx: [
        { gr: "Ὁ σοφὸς ἀεὶ ἔχει τὴν εἰρήνην ἐν τῇ ψυχῇ.", es: "El sabio tiene siempre paz en el alma." },
        { gr: "Πῶς ἔχεις σήμερον; Καλῶς ἔχω.", es: "¿Cómo estás hoy? Estoy bien." },
        { gr: "Οἱ Ἀθηναῖοι πολλὰς τριήρεις εἶχον.", es: "Los atenienses tenían muchas trirremes." }
      ]
    },
    ercomai: {
      id: "ercomai",
      lemma: "ἔρχομαι",
      parts: "ἔρχομαι, εἶμι (ἐλεύσομαι), ἦλθον, ἐλήλυθα",
      cls: "irreg-esencial",
      es: "ir, venir, llegar",
      pie: "Verbo supletivo: tema ἐρχ- en pres., ἐλ(υ)θ- en aoristo y perfecto.",
      stems: {},
      ctx: [
        { gr: "Ἔρχεται ὁ διδάσκαλος εἰς τὸ διδασκαλεῖον.", es: "El maestro viene a la escuela." },
        { gr: "Χθὲς ἦλθον εἰς τὸν Πειραιᾶ (Plat. Rep. 327a).", es: "Ayer bajé/vine al Pireo." },
        { gr: "Ἐλθὲ δεῦρο καὶ ἄκουσον.", es: "Ven acá y escucha." }
      ]
    },
    legw: {
      id: "legw",
      lemma: "λέγω (aor. εἶπον)",
      parts: "λέγω, ἐρῶ / λέξω, εἶπον, εἴρηκα, εἴρημαι, ἐρρήθην",
      cls: "irreg-esencial",
      es: "decir, hablar, recoger",
      pie: "PIE *leǵ- «recoger, contar» (cf. λόγος, lat. legō, al. lesen).",
      stems: {},
      ctx: [
        { gr: "Λέγε μοι, ὦ Εὐθύφρων, τί ἐστι τὸ ὅσιον;", es: "Dime, Eutifrón, ¿qué es lo piadoso?" },
        { gr: "Τί εἶπεν ὁ ῥήτωρ ἐν τῇ ἐκκλησίᾳ;", es: "¿Qué dijo el orador en la asamblea?" },
        { gr: "Πάντα ταῦτα καλῶς εἴρηκας.", es: "Todas estas cosas las has dicho bien." }
      ]
    },
    oraw: {
      id: "oraw",
      lemma: "ὁράω (aor. εἶδον)",
      parts: "ὁράω (ὁρῶ), ὄψομαι, εἶδον, ἑώρακα, ὦμμαι, ὤφθην",
      cls: "irreg-esencial",
      es: "ver, mirar, percibir",
      pie: "Supletivo: *ser- (ὁράω), *okʷ- (ὄψομαι, óptica) y *weid- (εἶδον, idea).",
      stems: {},
      ctx: [
        { gr: "Ὁρῶμεν τὸν ἥλιον καὶ τὸν οὐρανόν.", es: "Vemos el sol y el cielo." },
        { gr: "Εἶδον τὸν Σωκράτη ἐν τῇ ἀγορᾷ.", es: "Vi a Sócrates en el ágora." },
        { gr: "Ἴδε ὅσα ἀγαθὰ ἔχομεν.", es: "Mira cuántos bienes tenemos." }
      ]
    },
    ferw: {
      id: "ferw",
      lemma: "φέρω",
      parts: "φέρω, οἴσω, ἤνεγκον / ἤνεγκα, ἐνήνοχα, ἐνήνεγμαι, ἠνέχθην",
      cls: "irreg-esencial",
      es: "llevar, traer, soportar",
      pie: "PIE *bʰer- «llevar» (cf. lat. ferō, ingl. bear, al. gebären, metáfora).",
      stems: {},
      ctx: [
        { gr: "Ὁ δοῦλος φέρει τὸ ὕδωρ καὶ τὸν οἶνον.", es: "El esclavo trae el agua y el vino." },
        { gr: "Δεῖ ῥᾳδίως φέρειν τὰς συμφοράς.", es: "Conviene soportar con calma las desgracias." },
        { gr: "Τί ἤνεγκας ἡμῖν ἐκ τῆς ὁδοῦ;", es: "¿Qué nos trajiste del camino?" }
      ]
    },
    // === VERBOS EN -ΜΙ (Bloque 7) ===
    didwmi: {
      id: "didwmi",
      lemma: "δίδωμι",
      parts: "δίδωμι, δώσω, ἔδωκα, δέδωκα, δέδομαι, ἐδόθην",
      cls: "mi",
      es: "dar, conceder, entregar",
      pie: "PIE *deh₃- «dar» (cf. δῶρον, lat. dōnum, dosis, anécdota).",
      stems: {},
      ctx: [
        { gr: "Οἱ θεοὶ διδόασι πολλὰ ἀγαθὰ τοῖς ἀνθρώποις.", es: "Los dioses dan muchos bienes a los hombres." },
        { gr: "Δός μοι τὴν χεῖρα, ὦ φίλε.", es: "Dame la mano, amigo." },
        { gr: "Ὁ βασιλεὺς ἔδωκε δῶρα τοῖς πρέσβεσιν.", es: "El rey dio regalos a los embajadores." }
      ]
    },
    tithhmi: {
      id: "tithhmi",
      lemma: "τίθημι",
      parts: "τίθημι, θήσω, ἔθηκα, τέθεικα, τέθειμαι (κεῖμαι), ἐτέθην",
      cls: "mi",
      es: "poner, colocar, establecer (una ley)",
      pie: "PIE *dʰeh₁- «poner, hacer» (cf. θέσις, biblioteca, al. tun, ingl. do).",
      stems: {},
      ctx: [
        { gr: "Οἱ νομοθέται τιθέασι τοὺς νόμους τῇ πόλει.", es: "Los legisladores establecen las leyes para la ciudad." },
        { gr: "Θὲς τὸ βιβλίον ἐπὶ τῆς τραπέζης.", es: "Pon el libro sobre la mesa." },
        { gr: "Σόλων ἔθηκε νόμους δικαίους.", es: "Solón estableció leyes justas." }
      ]
    },
    isthmi: {
      id: "isthmi",
      lemma: "ἵστημι",
      parts: "ἵστημι, στήσω, ἔστησα (trans.) / ἔστην (intrans.), ἕστηκα",
      cls: "mi",
      es: "colocar en pie (trans.); med./aor. 2º: ponerse/estar en pie",
      pie: "PIE *steh₂- «estar en pie» (cf. στάσις, lat. stō, al. stehen, sistema).",
      stems: {},
      ctx: [
        { gr: "Οἱ Ἀθηναῖοι ἔστησαν τρόπαιον ἐν Σαλαμῖνι.", es: "Los atenienses erigieron un trofeo en Salamina." },
        { gr: "Ὁ ῥήτωρ ἔστη ἐν μέσῳ τῷ δήμῳ.", es: "El orador se puso en pie en medio del pueblo." },
        { gr: "Στῆθι καὶ ἄκουσον τοῦ λόγου.", es: "Detente (ponte en pie) y escucha el discurso." }
      ]
    },
    afihmi: {
      id: "afihmi",
      lemma: "ἀφίημι",
      parts: "ἀφίημι, ἀφήσω, ἀφῆκα, ἀφεῖκα, ἀφεῖμαι, ἀφείθην",
      cls: "mi",
      es: "soltar, dejar ir, perdonar, abandonar",
      pie: "ἀπό + ἵημι (PIE *yeh₁- «lanzar, enviar»).",
      stems: {},
      ctx: [
        { gr: "Οἱ δικασταὶ ἀφῆκαν τὸν ἄνδρα ἐλεύθερον.", es: "Los jueces dejaron libre al hombre." },
        { gr: "Μὴ ἀφῇς τὸν φίλον ἐν τῷ κινδύνῳ.", es: "No abandones al amigo en el peligro." },
        { gr: "Οἱ στρατιῶται ἀφιᾶσι τὰ ὅπλα.", es: "Los soldados sueltan las armas." }
      ]
    },
    deiknumi: {
      id: "deiknumi",
      lemma: "δείκνυμι",
      parts: "δείκνυμι, δείξω, ἔδειξα, δέδειχα, δέδειγμαι, ἐδείχθην",
      cls: "mi",
      es: "mostrar, señalar, demostrar",
      pie: "PIE *deiḱ- «mostrar, indicar» (cf. lat. dīcō, al. zeigen, paradigma).",
      stems: {},
      ctx: [
        { gr: "Δείκνυμι ὑμῖν τὴν ἀληθῆ ὁδόν.", es: "Os muestro el camino verdadero." },
        { gr: "Ὁ φιλόσοφος ἔδειξε τοῦτο σαφῶς.", es: "El filósofo demostró esto claramente." },
        { gr: "Δεῖξον τὰ τεκμήρια τοῖς δικασταῖς.", es: "Muestra las pruebas a los jueces." }
      ]
    }
  };

  // Helper compacto para construir filas [pre, stem, suf, end] y forma completa
  const c = (p, gloss, pre, stem, suf, end, col, full) => ({
    p,
    gloss,
    parts: [pre, stem, suf, end],
    full: full || (pre + stem + suf + end),
    ...(col ? { col } : {})
  });

  const TABLES = [
    // ==================== BLOQUE 0: MAPA MAESTRO ====================
    {
      id: "b0_prim",
      block: "b0",
      title: "Desinencias primarias (Activa y Media-Pasiva)",
      rgRef: "RG §384 · Presente y Futuro",
      formula: "tema + vocal temática (ο/ε) + desinencia primaria",
      notes: "Las desinencias primarias sirven para Presente, Futuro y (en med.-pas.) Perfecto. Fíjate en la simetría: -ω/-ομαι, -εις/-ει, -ει/-εται, -ομεν/-όμεθα, -ετε/-εσθε, -ουσι/-ονται.",
      verbId: "pauw",
      altVerbs: ["luw", "keleuw", "bouleuw", "paideuw"],
      kind: "single",
      hasPre: false,
      rows: [
        c("1s. act.", "yo detengo", "", "παύ", "", "ω", null, "παύω"),
        c("2s. act.", "tú detienes", "", "παύ", "", "εις", null, "παύεις"),
        c("3s. act.", "él/ella detiene", "", "παύ", "", "ει", null, "παύει"),
        c("1pl. act.", "nosotros detenemos", "", "παύ", "ο", "μεν", null, "παύομεν"),
        c("2pl. act.", "vosotros detenéis", "", "παύ", "ε", "τε", null, "παύετε"),
        c("3pl. act.", "ellos detienen", "", "παύ", "", "ουσι(ν)", null, "παύουσι(ν)"),
        c("1s. m-p.", "yo ceso", "", "παύ", "ο", "μαι", null, "παύομαι"),
        c("2s. m-p.", "tú cesas", "", "παύ", "", "ῃ", null, "παύῃ"),
        c("3s. m-p.", "él/ella cesa", "", "παύ", "ε", "ται", null, "παύεται"),
        c("1pl. m-p.", "nosotros cesamos", "", "παυ", "ό", "μεθα", null, "παυόμεθα"),
        c("2pl. m-p.", "vosotros cesáis", "", "παύ", "ε", "σθε", null, "παύεσθε"),
        c("3pl. m-p.", "ellos cesan", "", "παύ", "ο", "νται", null, "παύονται")
      ],
      drills: [
        { pre: "Ὁ νόμος", post: "τὴν ὕβριν.", ans: "παύει", lemma: "παύω", cue: "pres. act. 3s.", es: "La ley detiene la desmesura." },
        { pre: "Οἱ στρατιῶται", post: "τοὺς αἰχμαλώτους.", ans: "λύουσι", lemma: "λύω", cue: "pres. act. 3pl.", es: "Los soldados liberan a los prisioneros." },
        { pre: "Ἡμεῖς περὶ τῆς εἰρήνης", post: ".", ans: "βουλευόμεθα", lemma: "βουλεύομαι", cue: "pres. med. 1pl.", es: "Nosotros deliberamos sobre la paz." }
      ]
    },
    {
      id: "b0_sec",
      block: "b0",
      title: "Desinencias secundarias + Aumento (Imperfecto)",
      rgRef: "RG §384 / §367 · Tiempos pasados",
      formula: "aumento ἐ- + tema + vocal (ο/ε) + desinencia secundaria",
      notes: "Las desinencias secundarias marcan el tiempo pasado en el Indicativo (Imperfecto y Aoristo). El aumento ἐ- va delante del tema (y en verbos con vocal inicial la alarga: ἄρχω → ἦρχον).",
      verbId: "pauw",
      altVerbs: ["luw", "keleuw", "bouleuw", "paideuw"],
      kind: "single",
      hasPre: true,
      rows: [
        c("1s. act.", "yo detenía", "ἔ", "παυ", "ο", "ν", null, "ἔπαυον"),
        c("2s. act.", "tú detenías", "ἔ", "παυ", "ε", "ς", null, "ἔπαυες"),
        c("3s. act.", "él/ella detenía", "ἔ", "παυ", "", "ε(ν)", null, "ἔπαυε(ν)"),
        c("1pl. act.", "nosotros deteníamos", "ἐ", "παύ", "ο", "μεν", null, "ἐπαύομεν"),
        c("2pl. act.", "vosotros deteníais", "ἐ", "παύ", "ε", "τε", null, "ἐπαύετε"),
        c("3pl. act.", "ellos detenían", "ἔ", "παυ", "ο", "ν", null, "ἔπαυον"),
        c("1s. m-p.", "yo cesaba", "ἐ", "παυ", "ό", "μην", null, "ἐπαυόμην"),
        c("2s. m-p.", "tú cesabas", "ἐ", "παύ", "", "ου", null, "ἐπαύου"),
        c("3s. m-p.", "él/ella cesaba", "ἐ", "παύ", "ε", "το", null, "ἐπαύετο"),
        c("1pl. m-p.", "nosotros cesábamos", "ἐ", "παυ", "ό", "μεθα", null, "ἐπαυόμεθα"),
        c("2pl. m-p.", "vosotros cesabais", "ἐ", "παύ", "ε", "σθε", null, "ἐπαύεσθε"),
        c("3pl. m-p.", "ellos cesaban", "ἐ", "παύ", "ο", "ντο", null, "ἐπαύοντο")
      ],
      drills: [
        { pre: "Οἱ ἄρχοντες", post: "τοὺς πολίτας ἀκούειν.", ans: "ἐκέλευον", lemma: "κελεύω", cue: "impf. act. 3pl.", es: "Los magistrados ordenaban a los ciudadanos escuchar." },
        { pre: "Τότε ἡ πόλις", post: "τὴν Ἑλλάδα.", ans: "ἐπαίδευεν", lemma: "παιδεύω", cue: "impf. act. 3s.", es: "Entonces la ciudad educaba a Grecia." },
        { pre: "Ἡμεῖς οὐκ", post: "τοῦ ἀγῶνος.", ans: "ἐπαυόμεθα", lemma: "παύομαι", cue: "impf. med. 1pl.", es: "Nosotros no cesábamos en la lucha." }
      ]
    },

    // ==================== BLOQUE ★: IRREGULARES ESENCIALES ====================
    {
      id: "birr_eimi",
      block: "birr",
      title: "εἰμί («ser, estar»): Presente, Imperfecto y Futuro",
      rgRef: "RG §385",
      formula: "tema ἐσ- (con caída de σ intervocálica) · desinencias atemáticas",
      notes: "Es el verbo más frecuente de toda la prosa griega. En presente, todas las formas salvo εἶ (2s.) son enclíticas. En imperfecto, la 1s. es ἦν (o ἦ) y la 3s. ἦν.",
      verbId: "eimi",
      altVerbs: [],
      kind: "single",
      hasPre: false,
      rows: [
        c("Pres. 1s.", "yo soy", "", "εἰ", "", "μί", null, "εἰμί"),
        c("Pres. 2s.", "tú eres", "", "εἶ", "", "", null, "εἶ"),
        c("Pres. 3s.", "él/ella es", "", "ἐσ", "", "τί(ν)", null, "ἐστί(ν)"),
        c("Pres. 1pl.", "nosotros somos", "", "ἐσ", "", "μέν", null, "ἐσμέν"),
        c("Pres. 2pl.", "vosotros sois", "", "ἐσ", "", "τέ", null, "ἐστέ"),
        c("Pres. 3pl.", "ellos son", "", "εἰ", "", "σί(ν)", null, "εἰσί(ν)"),
        c("Impf. 1s.", "yo era", "ἦ", "", "", "ν", null, "ἦν"),
        c("Impf. 2s.", "tú eras", "ἦ", "σ", "", "θα", null, "ἦσθα"),
        c("Impf. 3s.", "él/ella era", "ἦ", "", "", "ν", null, "ἦν"),
        c("Impf. 1pl.", "nosotros éramos", "ἦ", "", "", "μεν", null, "ἦμεν"),
        c("Impf. 2pl.", "vosotros erais", "ἦ", "", "", "τε", null, "ἦτε"),
        c("Impf. 3pl.", "ellos eran", "ἦ", "σ", "", "αν", null, "ἦσαν")
      ],
      extras: [
        { k: "Infinitivo pres.", v: "εἶναι" },
        { k: "Participio pres.", v: "ὤν, οὖσα, ὄν (gen. ὄντος, οὔσης)" },
        { k: "Imperativo pres.", v: "ἴσθι · ἔστω · ἔστε · ἔστων" },
        { k: "Subj. / Opt. pres.", v: "ὦ, ᾖς, ᾖ, ὦμεν, ἦτε, ὦσι(ν) · εἴην, εἴης, εἴη" },
        { k: "Futuro ind.", v: "ἔσομαι, ἔσῃ, ἔσται, ἐσόμεθα, ἔσεσθε, ἔσονται" }
      ],
      drills: [
        { pre: "Ὁ βίος βραχύς, ἡ δὲ τέχνη μακρά", post: ".", ans: "ἐστίν", lemma: "εἰμί", cue: "pres. 3s.", es: "La vida es breve, pero el arte es largo." },
        { pre: "Ἡμεῖς πολῖται τῶν Ἀθηνῶν", post: ".", ans: "ἐσμέν", lemma: "εἰμί", cue: "pres. 1pl.", es: "Nosotros somos ciudadanos de Atenas." },
        { pre: "Πάλαι οἱ Ἕλληνες ἐλεύθεροι", post: ".", ans: "ἦσαν", lemma: "εἰμί", cue: "impf. 3pl.", es: "Antaño los griegos eran libres." }
      ]
    },
    {
      id: "birr_fhmi",
      block: "birr",
      title: "φημί («decir, afirmar»): Presente e Imperfecto",
      rgRef: "RG §388",
      formula: "tema φη-/φα- + desinencias atemáticas (enclítico en pres. salvo φῄς)",
      notes: "Observa la alternancia vocálica: η en singular activo (φημί, φῄς, φησί) y α breve en plural (φαμέν, φατέ, φασί). El imperfecto ἔφην suele funcionar como aoristo narrativo («dijo»).",
      verbId: "fhmi",
      altVerbs: [],
      kind: "single",
      hasPre: false,
      rows: [
        c("Pres. 1s.", "yo digo", "", "φη", "", "μί", null, "φημί"),
        c("Pres. 2s.", "tú dices", "", "φῄ", "", "ς", null, "φῄς"),
        c("Pres. 3s.", "él/ella dice", "", "φη", "", "σί(ν)", null, "φησί(ν)"),
        c("Pres. 1pl.", "nosotros decimos", "", "φα", "", "μέν", null, "φαμέν"),
        c("Pres. 2pl.", "vosotros decís", "", "φα", "", "τέ", null, "φατέ"),
        c("Pres. 3pl.", "ellos dicen", "", "φα", "", "σί(ν)", null, "φασί(ν)"),
        c("Impf. 1s.", "yo dije/decía", "ἔ", "φη", "", "ν", null, "ἔφην"),
        c("Impf. 2s.", "tú decías", "ἔ", "φη", "", "σθα", null, "ἔφησθα"),
        c("Impf. 3s.", "él/ella dijo", "ἔ", "φη", "", "", null, "ἔφη"),
        c("Impf. 1pl.", "nosotros decíamos", "ἔ", "φα", "", "μεν", null, "ἔφαμεν"),
        c("Impf. 2pl.", "vosotros decíais", "ἔ", "φα", "", "τε", null, "ἔφατε"),
        c("Impf. 3pl.", "ellos decían", "ἔ", "φα", "", "σαν", null, "ἔφασαν")
      ],
      extras: [
        { k: "Infinitivo / Part.", v: "φάναι · φάσκων, -ουσα, -ον" }
      ],
      drills: [
        { pre: "Σωκράτης", post: "ἀληθῆ λέγειν.", ans: "φησίν", lemma: "φημί", cue: "pres. 3s.", es: "Sócrates afirma decir la verdad." },
        { pre: "Τί", post: "; Οὐ γὰρ μανθάνω.", ans: "φῄς", lemma: "φημί", cue: "pres. 2s.", es: "¿Qué dices? Pues no entiendo." },
        { pre: "«Καλῶς»,", post: "ὁ Σωκράτης.", ans: "ἔφη", lemma: "φημί", cue: "impf. 3s.", es: "«Bien», dijo Sócrates." }
      ]
    },
    {
      id: "birr_oida",
      block: "birr",
      title: "οἶδα («saber»): Perfecto con valor presente y Pluscuamperfecto",
      rgRef: "RG §387",
      formula: "tema οἰδ-/εἰδ-/ἰδ- · perfecto antiguo sin reduplicación",
      notes: "Οἶδα significa literalmente «he visto» → «sé». Su plural usa la raíz corta ἰδ- (ἴσμεν, ἴστε, ἴσασι). El pluscuamperfecto ᾔδη significa «sabía».",
      verbId: "oida",
      altVerbs: [],
      kind: "single",
      hasPre: false,
      rows: [
        c("Pres. 1s.", "yo sé", "", "οἶδ", "", "α", null, "οἶδα"),
        c("Pres. 2s.", "tú sabes", "", "οἶ", "", "σθα", null, "οἶσθα"),
        c("Pres. 3s.", "él/ella sabe", "", "οἶδ", "", "ε(ν)", null, "οἶδε(ν)"),
        c("Pres. 1pl.", "nosotros sabemos", "", "ἴσ", "", "μεν", null, "ἴσμεν"),
        c("Pres. 2pl.", "vosotros sabéis", "", "ἴσ", "", "τε", null, "ἴστε"),
        c("Pres. 3pl.", "ellos saben", "", "ἴσ", "", "ασι(ν)", null, "ἴσασι(ν)"),
        c("Pas. 1s.", "yo sabía", "ᾔ", "δ", "", "η", null, "ᾔδη"),
        c("Pas. 2s.", "tú sabías", "ᾔ", "δη", "", "σθα", null, "ᾔδησθα"),
        c("Pas. 3s.", "él/ella sabía", "ᾔ", "δ", "", "ει(ν)", null, "ᾔδει(ν)"),
        c("Pas. 1pl.", "nosotros sabíamos", "ᾖ", "σ", "", "μεν", null, "ᾖσμεν"),
        c("Pas. 2pl.", "vosotros sabíais", "ᾖ", "σ", "", "τε", null, "ᾖστε"),
        c("Pas. 3pl.", "ellos sabían", "ᾖ", "σ", "", "αν", null, "ᾖσαν")
      ],
      extras: [
        { k: "Infinitivo / Part.", v: "εἰδέναι · εἰδώς, εἰδυῖα, εἰδός (gen. εἰδότος)" },
        { k: "Imperativo / Subj.", v: "ἴσθι, ἴστω · εἰδῶ, εἰδῇς, εἰδῇ" }
      ],
      drills: [
        { pre: "Ἓν", post: "ὅτι οὐδὲν οἶδα.", ans: "οἶδα", lemma: "οἶδα", cue: "1s.", es: "Una sola cosa sé: que nada sé." },
        { pre: "Σὺ εὖ", post: "τί δίκαιόν ἐστιν.", ans: "οἶσθα", lemma: "οἶδα", cue: "2s.", es: "Tú sabes bien qué es justo." },
        { pre: "Πάντες οἱ πολῖται", post: "τὸν νόμον.", ans: "ἴσασιν", lemma: "οἶδα", cue: "3pl.", es: "Todos los ciudadanos conocen la ley." }
      ]
    },
    {
      id: "birr_eimi_go",
      block: "birr",
      title: "εἶμι («ir / iré»): Presente (valor futuro) e Imperfecto",
      rgRef: "RG §386",
      formula: "tema εἰ-/ἰ- + desinencias atemáticas",
      notes: "En indicativo, εἶμι suele tener sentido de futuro («iré»). No lo confundas con εἰμί («ser»): fíjate en el acento circunflejo de εἶμι y el agudo de εἰμί.",
      verbId: "eimi_go",
      altVerbs: [],
      kind: "single",
      hasPre: false,
      rows: [
        c("Pres/Fut 1s.", "yo iré", "", "εἶ", "", "μι", null, "εἶμι"),
        c("Pres/Fut 2s.", "tú irás", "", "εἶ", "", "", null, "εἶ"),
        c("Pres/Fut 3s.", "él/ella irá", "", "εἶ", "", "σι(ν)", null, "εἶσι(ν)"),
        c("Pres/Fut 1pl.", "nosotros iremos", "", "ἴ", "", "μεν", null, "ἴμεν"),
        c("Pres/Fut 2pl.", "vosotros iréis", "", "ἴ", "", "τε", null, "ἴτε"),
        c("Pres/Fut 3pl.", "ellos irán", "", "ἴ", "", "ασι(ν)", null, "ἴασι(ν)"),
        c("Impf. 1s.", "yo iba", "ᾖ", "", "", "α", null, "ᾖα"),
        c("Impf. 2s.", "tú ibas", "ᾔ", "", "ει", "σθα", null, "ᾔεισθα"),
        c("Impf. 3s.", "él/ella iba", "ᾔ", "", "", "ει(ν)", null, "ᾔει(ν)"),
        c("Impf. 1pl.", "nosotros íbamos", "ᾖ", "", "", "μεν", null, "ᾖμεν"),
        c("Impf. 2pl.", "vosotros ibais", "ᾖ", "", "", "τε", null, "ᾖτε"),
        c("Impf. 3pl.", "ellos iban", "ᾖ", "", "σ", "αν", null, "ᾖσαν")
      ],
      extras: [
        { k: "Imperativo / Inf. / Part.", v: "ἴθι, ἴτω · ἰέναι · ἰών, ἰοῦσα, ἰόν" }
      ],
      drills: [
        { pre: "Αὔριον", post: "εἰς τὸ ἄστυ μετὰ σοῦ.", ans: "εἶμι", lemma: "εἶμι", cue: "1s.", es: "Mañana iré a la ciudad contigo." },
        { pre: "Ἡμεῖς ἅμα ἕῳ", post: "εἰς τὴν ἀγοράν.", ans: "ἴμεν", lemma: "εἶμι", cue: "1pl.", es: "Iremos al alba al ágora." },
        { pre: "Οἱ ἄνδρες ταχέως", post: "οἴκαδε.", ans: "ᾖσαν", lemma: "εἶμι", cue: "impf. 3pl.", es: "Los hombres iban aprisa a casa." }
      ]
    },
    {
      id: "birr_ecw",
      block: "birr",
      title: "ἔχω («tener»): Presente, Imperfecto (εἶχον) y Aoristo 2º (ἔσχον)",
      rgRef: "RG §389 · Verbo de máxima frecuencia",
      formula: "pres. ἔχ- · impf. εἶχ- (aumento irregular ει-) · aor. ἔ-σχ-ον",
      notes: "Dos anomalías clave: 1) el imperfecto es εἶχον (contracción de *ἐ-σεχ-ον); 2) el aoristo 2º ἔσχον pierde la vocal del tema (*σεχ > σχ) y el futuro es ἕξω con espíritu áspero.",
      verbId: "ecw",
      altVerbs: [],
      kind: "single",
      hasPre: true,
      rows: [
        c("Pres. 1s.", "yo tengo", "", "ἔχ", "", "ω", null, "ἔχω"),
        c("Pres. 3s.", "él tiene", "", "ἔχ", "", "ει", null, "ἔχει"),
        c("Pres. 1pl.", "nosotros tenemos", "", "ἔχ", "ο", "μεν", null, "ἔχομεν"),
        c("Pres. 3pl.", "ellos tienen", "", "ἔχ", "", "ουσι(ν)", null, "ἔχουσι(ν)"),
        c("Impf. 1s.", "yo tenía", "εἶ", "χ", "ο", "ν", null, "εἶχον"),
        c("Impf. 3s.", "él tenía", "εἶ", "χ", "", "ε(ν)", null, "εἶχε(ν)"),
        c("Impf. 3pl.", "ellos tenían", "εἶ", "χ", "ο", "ν", null, "εἶχον"),
        c("Aor. 1s.", "yo obtuve / tuve", "ἔ", "σχ", "ο", "ν", null, "ἔσχον"),
        c("Aor. 2s.", "tú obtuviste", "ἔ", "σχ", "ε", "ς", null, "ἔσχες"),
        c("Aor. 3s.", "él obtuvo", "ἔ", "σχ", "", "ε(ν)", null, "ἔσχε(ν)"),
        c("Aor. 1pl.", "nosotros obtuvimos", "ἔ", "σχ", "ο", "μεν", null, "ἔσχομεν"),
        c("Aor. 3pl.", "ellos obtuvieron", "ἔ", "σχ", "ο", "ν", null, "ἔσχον")
      ],
      extras: [
        { k: "Aor. Inf. / Impv.", v: "σχεῖν · σχές, σχέτω" },
        { k: "Futuro", v: "ἕξω / σχήσω" }
      ],
      drills: [
        { pre: "Πῶς", post: "σήμερον, ὦ Σώκρατες;", ans: "ἔχεις", lemma: "ἔχω", cue: "pres. 2s.", es: "¿Cómo estás hoy, Sócrates?" },
        { pre: "Οἱ Ἀθηναῖοι πολλὰς ναῦς", post: ".", ans: "εἶχον", lemma: "ἔχω", cue: "impf. 3pl.", es: "Los atenienses tenían muchas naves." },
        { pre: "Τότε οἱ σύμμαχοι ἐλπίδα", post: ".", ans: "ἔσχον", lemma: "ἔχω", cue: "aor. 3pl.", es: "Entonces los aliados cobraron esperanza." }
      ]
    },
    {
      id: "birr_supl",
      block: "birr",
      title: "Supletivos esenciales en Aoristo: ἦλθον, εἶπον, εἶδον, ἤνεγκον",
      rgRef: "RG §370 / §388–389",
      formula: "presente + aoristo 2º de raíz distinta · desinencias secundarias",
      notes: "En griego, cuatro verbos cotidianos cambian por completo de tema en el aoristo: ἔρχομαι → ἦλθον («vine»), λέγω → εἶπον («dije»), ὁράω → εἶδον («vi»), φέρω → ἤνεγκον/ἤνεγκα («llevé»).",
      verbId: "ercomai",
      altVerbs: [],
      kind: "single",
      hasPre: true,
      rows: [
        c("1s. (ἦλθον)", "yo vine / fui", "ἦ", "λθ", "ο", "ν", null, "ἦλθον"),
        c("3s. (ἦλθον)", "él vino / fue", "ἦ", "λθ", "", "ε(ν)", null, "ἦλθε(ν)"),
        c("3pl. (ἦλθον)", "ellos vinieron", "ἦ", "λθ", "ο", "ν", null, "ἦλθον"),
        c("1s. (εἶπον)", "yo dije", "εἶ", "π", "ο", "ν", null, "εἶπον"),
        c("3s. (εἶπον)", "él dijo", "εἶ", "π", "", "ε(ν)", null, "εἶπε(ν)"),
        c("3pl. (εἶπον)", "ellos dijeron", "εἶ", "π", "ο", "ν", null, "εἶπον"),
        c("1s. (εἶδον)", "yo vi", "εἶ", "δ", "ο", "ν", null, "εἶδον"),
        c("3s. (εἶδον)", "él vio", "εἶ", "δ", "", "ε(ν)", null, "εἶδε(ν)"),
        c("3pl. (εἶδον)", "ellos vieron", "εἶ", "δ", "ο", "ν", null, "εἶδον"),
        c("1s. (ἤνεγκον)", "yo llevé", "ἤ", "νεγκ", "ο", "ν", null, "ἤνεγκον"),
        c("3s. (ἤνεγκον)", "él llevó", "ἤ", "νεγκ", "", "ε(ν)", null, "ἤνεγκε(ν)"),
        c("3pl. (ἤνεγκον)", "ellos llevaron", "ἤ", "νεγκ", "ο", "ν", null, "ἤνεγκον")
      ],
      extras: [
        { k: "Infinitivos", v: "ἐλθεῖν · εἰπεῖν · ἰδεῖν · ἐνεγκεῖν" },
        { k: "Imperativos 2s.", v: "ἐλθέ · εἰπέ · ἰδέ · ἔνεγκε" }
      ],
      drills: [
        { pre: "Χθὲς", post: "εἰς τὸν Πειραιᾶ.", ans: "ἦλθον", lemma: "ἔρχομαι", cue: "aor. 1s.", es: "Ayer vine al Pireo." },
        { pre: "Τί", post: "ὁ ῥήτωρ ἐν τῇ ἐκκλησίᾳ;", ans: "εἶπεν", lemma: "λέγω", cue: "aor. 3s.", es: "¿Qué dijo el orador en la asamblea?" },
        { pre: "Ἡμεῖς τὸν Σωκράτη ἐν τῇ ἀγορᾷ", post: ".", ans: "εἴδομεν", lemma: "ὁράω", cue: "aor. 1pl.", es: "Nosotros vimos a Sócrates en el ágora." }
      ]
    },

    // ==================== BLOQUE 1: SISTEMA DE PRESENTE ====================
    {
      id: "b1_pres_act",
      block: "b1",
      title: "Presente indicativo activo (-ω)",
      rgRef: "RG §367",
      formula: "raíz + -ω, -εις, -ει, -ομεν, -ετε, -ουσι(ν)",
      notes: "La primera familia de conjugación: acción en curso o habitual en presente. Memoriza las 6 terminaciones de una vez y rótalas con otros verbos.",
      verbId: "pauw",
      altVerbs: ["luw", "keleuw", "bouleuw", "paideuw", "pisteuw", "grafw", "arcw"],
      kind: "single",
      hasPre: false,
      rows: [
        c("1s.", "yo detengo", "", "παύ", "", "ω", null, "παύω"),
        c("2s.", "tú detienes", "", "παύ", "", "εις", null, "παύεις"),
        c("3s.", "él/ella detiene", "", "παύ", "", "ει", null, "παύει"),
        c("1pl.", "nosotros detenemos", "", "παύ", "ο", "μεν", null, "παύομεν"),
        c("2pl.", "vosotros detenéis", "", "παύ", "ε", "τε", null, "παύετε"),
        c("3pl.", "ellos detienen", "", "παύ", "", "ουσι(ν)", null, "παύουσι(ν)")
      ],
      extras: [
        { k: "Infinitivo pres. act.", v: "παύειν" },
        { k: "Imperativo pres. act.", v: "παῦε · παυέτω · παύετε · παυόντων" },
        { k: "Participio pres. act.", v: "παύων, παύουσα, παῦον (παυοντ-)" }
      ],
      drills: [
        { pre: "Πλάτων", post: "τοὺς διαλόγους ἐν Ἀθήναις.", ans: "γράφει", lemma: "γράφω", cue: "pres. act. 3s.", es: "Platón escribe los diálogos en Atenas." },
        { pre: "Ἡμεῖς", post: "τοῖς λόγοις τοῦ διδασκάλου.", ans: "πιστεύομεν", lemma: "πιστεύω", cue: "pres. act. 1pl.", es: "Nosotros confiamos en las palabras del maestro." },
        { pre: "Αἱ τέχναι", post: "τοὺς νέους.", ans: "παιδεύουσιν", lemma: "παιδεύω", cue: "pres. act. 3pl.", es: "Las artes educan a los jóvenes." }
      ]
    },
    {
      id: "b1_pres_mp",
      block: "b1",
      title: "Presente indicativo medio-pasivo (-ομαι)",
      rgRef: "RG §367",
      formula: "raíz + -ομαι, -ῃ, -εται, -όμεθα, -εσθε, -ονται",
      notes: "En presente y en imperfecto, la voz media («para sí») y la pasiva comparten exactamente las mismas formas. Nota cómo -εσαι cayó y contrajo en -ῃ (-ει).",
      verbId: "pauw",
      altVerbs: ["luw", "bouleuw", "paideuw"],
      kind: "single",
      hasPre: false,
      rows: [
        c("1s.", "yo ceso / soy detenido", "", "παύ", "ο", "μαι", null, "παύομαι"),
        c("2s.", "tú cesas", "", "παύ", "", "ῃ", null, "παύῃ"),
        c("3s.", "él/ella cesa", "", "παύ", "ε", "ται", null, "παύεται"),
        c("1pl.", "nosotros cesamos", "", "παυ", "ό", "μεθα", null, "παυόμεθα"),
        c("2pl.", "vosotros cesáis", "", "παύ", "ε", "σθε", null, "παύεσθε"),
        c("3pl.", "ellos cesan", "", "παύ", "ο", "νται", null, "παύονται")
      ],
      extras: [
        { k: "Infinitivo pres. m-p.", v: "παύεσθαι" },
        { k: "Imperativo pres. m-p.", v: "παύου · παυέσθω · παύεσθε · παυέσθων" },
        { k: "Participio pres. m-p.", v: "παυόμενος, -η, -ον" }
      ],
      drills: [
        { pre: "Ἡ βουλὴ περὶ τῆς εἰρήνης", post: ".", ans: "βουλεύεται", lemma: "βουλεύομαι", cue: "pres. med. 3s.", es: "El consejo delibera sobre la paz." },
        { pre: "Τὸ σῶμα", post: ", ἡ δὲ ψυχὴ μένει.", ans: "λύεται", lemma: "λύω", cue: "pres. pas. 3s.", es: "El cuerpo se disuelve, pero el alma permanece." },
        { pre: "Ὑμεῖς νῦν", post: "ὑπὸ τῶν σοφῶν.", ans: "παιδεύεσθε", lemma: "παιδεύω", cue: "pres. pas. 2pl.", es: "Vosotros ahora sois educados por los sabios." }
      ]
    },
    {
      id: "b1_impf_act",
      block: "b1",
      title: "Imperfecto indicativo activo (ἔπαυον)",
      rgRef: "RG §367",
      formula: "aumento ἐ- + raíz + -ον, -ες, -ε(ν), -ομεν, -ετε, -ον",
      notes: "Expresa acción continuada o repetida en el pasado («estaba deteniendo / solía detener»). 1s. y 3pl. son idénticas (ἔπαυον): distingue por el contexto.",
      verbId: "pauw",
      altVerbs: ["luw", "keleuw", "bouleuw", "paideuw", "pisteuw", "grafw"],
      kind: "single",
      hasPre: true,
      rows: [
        c("1s.", "yo detenía", "ἔ", "παυ", "ο", "ν", null, "ἔπαυον"),
        c("2s.", "tú detenías", "ἔ", "παυ", "ε", "ς", null, "ἔπαυες"),
        c("3s.", "él/ella detenía", "ἔ", "παυ", "", "ε(ν)", null, "ἔπαυε(ν)"),
        c("1pl.", "nosotros deteníamos", "ἐ", "παύ", "ο", "μεν", null, "ἐπαύομεν"),
        c("2pl.", "vosotros deteníais", "ἐ", "παύ", "ε", "τε", null, "ἐπαύετε"),
        c("3pl.", "ellos detenían", "ἔ", "παυ", "ο", "ν", null, "ἔπαυον")
      ],
      drills: [
        { pre: "Ὁ στρατηγὸς", post: "τοὺς ὁπλίτας μένειν.", ans: "ἐκέλευεν", lemma: "κελεύω", cue: "impf. act. 3s.", es: "El general ordenaba a los hoplitas permanecer." },
        { pre: "Οὐδεὶς", post: "τοῖς ψεύδεσιν αὐτοῦ.", ans: "ἐπίστευεν", lemma: "πιστεύω", cue: "impf. act. 3s.", es: "Nadie creía sus mentiras." },
        { pre: "Ἡμεῖς πάλαι πολλὰς ἐπιστολὰς", post: ".", ans: "ἐγράφομεν", lemma: "γράφω", cue: "impf. act. 1pl.", es: "Nosotros antaño escribíamos muchas cartas." }
      ]
    },
    {
      id: "b1_impf_mp",
      block: "b1",
      title: "Imperfecto indicativo medio-pasivo (ἐπαυόμην)",
      rgRef: "RG §367",
      formula: "aumento ἐ- + raíz + -όμην, -ου, -ετο, -όμεθα, -εσθε, -οντο",
      notes: "Fíjate en 2s. -ου (viene de *-ε-σο) y en el ritmo paralelo a -ομαι/-εσθε/-ονται: aquí termina en -ομην/-ετο/-οντο.",
      verbId: "pauw",
      altVerbs: ["luw", "bouleuw", "paideuw"],
      kind: "single",
      hasPre: true,
      rows: [
        c("1s.", "yo cesaba", "ἐ", "παυ", "ό", "μην", null, "ἐπαυόμην"),
        c("2s.", "tú cesabas", "ἐ", "παύ", "", "ου", null, "ἐπαύου"),
        c("3s.", "él/ella cesaba", "ἐ", "παύ", "ε", "το", null, "ἐπαύετο"),
        c("1pl.", "nosotros cesábamos", "ἐ", "παυ", "ό", "μεθα", null, "ἐπαυόμεθα"),
        c("2pl.", "vosotros cesabais", "ἐ", "παύ", "ε", "σθε", null, "ἐπαύεσθε"),
        c("3pl.", "ellos cesaban", "ἐ", "παύ", "ο", "ντο", null, "ἐπαύοντο")
      ],
      drills: [
        { pre: "Οἱ σύμμαχοι περὶ τοῦ πολέμου", post: ".", ans: "ἐβουλεύοντο", lemma: "βουλεύομαι", cue: "impf. med. 3pl.", es: "Los aliados deliberaban sobre la guerra." },
        { pre: "Σὺ καλῶς", post: "ὑπὸ τοῦ διδασκάλου.", ans: "ἐπαιδεύου", lemma: "παιδεύω", cue: "impf. pas. 2s.", es: "Tú eras bien educado por el maestro." },
        { pre: "Ἐγὼ οὐδαμῶς", post: "τοῦ ἔργου.", ans: "ἐπαυόμην", lemma: "παύομαι", cue: "impf. med. 1s.", es: "Yo en modo alguno cesaba en la tarea." }
      ]
    },

    // ==================== BLOQUE 2: VERBOS CONTRACTOS ====================
    {
      id: "b2_a_pres",
      block: "b2",
      title: "Contractos en -άω: Presente activo y medio-pasivo (τιμάω)",
      rgRef: "RG §373–374",
      formula: "α + ε/ει → ᾱ / ᾳ · α + ο/ου/ω → ω (con circunflejo por contracción)",
      notes: "Si la vocal del tema es α + cualquier sonido O (ο, ω, ου), gana ω; si es α + sonido E (ε, η), gana ᾱ (con ᾳ si había ι).",
      verbId: "timaw",
      altVerbs: ["nikaw"],
      kind: "single",
      hasPre: false,
      rows: [
        c("1s. act.", "yo honro (τιμά-ω)", "", "τιμ", "", "ῶ", null, "τιμῶ"),
        c("2s. act.", "tú honras (τιμά-εις)", "", "τιμ", "", "ᾷς", null, "τιμᾷς"),
        c("3s. act.", "él honra (τιμά-ει)", "", "τιμ", "", "ᾷ", null, "τιμᾷ"),
        c("1pl. act.", "honramos (τιμά-ομεν)", "", "τιμ", "ῶ", "μεν", null, "τιμῶμεν"),
        c("2pl. act.", "honráis (τιμά-ετε)", "", "τιμ", "ᾶ", "τε", null, "τιμᾶτε"),
        c("3pl. act.", "honran (τιμά-ουσι)", "", "τιμ", "", "ῶσι(ν)", null, "τιμῶσι(ν)"),
        c("1s. m-p.", "yo estimo (τιμά-ομαι)", "", "τιμ", "ῶ", "μαι", null, "τιμῶμαι"),
        c("2s. m-p.", "tú estimas (τιμά-ῃ)", "", "τιμ", "", "ᾷ", null, "τιμᾷ"),
        c("3s. m-p.", "él estima (τιμά-εται)", "", "τιμ", "ᾶ", "ται", null, "τιμᾶται"),
        c("1pl. m-p.", "estimamos (τιμα-όμεθα)", "", "τιμ", "ώ", "μεθα", null, "τιμώμεθα"),
        c("2pl. m-p.", "estimáis (τιμά-εσθε)", "", "τιμ", "ᾶ", "σθε", null, "τιμᾶσθε"),
        c("3pl. m-p.", "estiman (τιμά-ονται)", "", "τιμ", "ῶ", "νται", null, "τιμῶνται")
      ],
      extras: [
        { k: "Infinitivos", v: "τιμᾶν (act.) · τιμᾶσθαι (m-p.)" },
        { k: "Imperativo", v: "τίμα, τιμάτω · τιμῶ, τιμάσθω" }
      ],
      drills: [
        { pre: "Οἱ πολῖται", post: "τοὺς ἀγαθοὺς ἄνδρας.", ans: "τιμῶσιν", lemma: "τιμάω", cue: "pres. act. 3pl.", es: "Los ciudadanos honran a los hombres buenos." },
        { pre: "Ὁ δίκαιος λόγος", post: "τὸν ἄδικον.", ans: "νικᾷ", lemma: "νικάω", cue: "pres. act. 3s.", es: "El argumento justo vence al injusto." },
        { pre: "Σωκράτης ἀεὶ", post: "τί ἐστιν ἡ ἀρετή.", ans: "ἐρωτᾷ", lemma: "ἐρωτάω", cue: "pres. act. 3s.", es: "Sócrates pregunta siempre qué es la virtud." }
      ]
    },
    {
      id: "b2_e_pres",
      block: "b2",
      title: "Contractos en -έω: Presente activo y medio-pasivo (ποιέω)",
      rgRef: "RG §373–374",
      formula: "ε + ε → ει · ε + ο → ου · ε desaparece ante vocal larga o diptongo (ω, ῃ, ου)",
      notes: "Es la clase contracta más abundante (ποιέω, φιλέω, ζητέω, νοέω). En 2pl. y 3s. aparecen los diptongos ει y ου.",
      verbId: "poiew",
      altVerbs: ["zhtew", "noew", "filew"],
      kind: "single",
      hasPre: false,
      rows: [
        c("1s. act.", "yo hago (ποιέ-ω)", "", "ποι", "", "ῶ", null, "ποιῶ"),
        c("2s. act.", "tú haces (ποιέ-εις)", "", "ποι", "", "εῖς", null, "ποιεῖς"),
        c("3s. act.", "él hace (ποιέ-ει)", "", "ποι", "", "εῖ", null, "ποιεῖ"),
        c("1pl. act.", "hacemos (ποιέ-ομεν)", "", "ποι", "οῦ", "μεν", null, "ποιοῦμεν"),
        c("2pl. act.", "hacéis (ποιέ-ετε)", "", "ποι", "εῖ", "τε", null, "ποιεῖτε"),
        c("3pl. act.", "hacen (ποιέ-ουσι)", "", "ποι", "", "οῦσι(ν)", null, "ποιοῦσι(ν)"),
        c("1s. m-p.", "yo considero", "", "ποι", "οῦ", "μαι", null, "ποιοῦμαι"),
        c("2s. m-p.", "tú consideras", "", "ποι", "", "ῇ", null, "ποιῇ"),
        c("3s. m-p.", "él considera", "", "ποι", "εῖ", "ται", null, "ποιεῖται"),
        c("1pl. m-p.", "consideramos", "", "ποι", "ού", "μεθα", null, "ποιούμεθα"),
        c("2pl. m-p.", "consideráis", "", "ποι", "εῖ", "σθε", null, "ποιεῖσθε"),
        c("3pl. m-p.", "consideran", "", "ποι", "οῦ", "νται", null, "ποιοῦνται")
      ],
      extras: [
        { k: "Infinitivos", v: "ποιεῖν (act.) · ποιεῖσθαι (m-p.)" },
        { k: "Imperativo", v: "ποίει, ποιείτω · ποιοῦ, ποιείσθω" }
      ],
      drills: [
        { pre: "Τί", post: "ἐνθάδε, ὦ ἑταῖρε;", ans: "ποιεῖς", lemma: "ποιέω", cue: "pres. act. 2s.", es: "¿Qué haces aquí, compañero?" },
        { pre: "Ἡμεῖς", post: "τὴν ἀλήθειαν μετὰ σοῦ.", ans: "ζητοῦμεν", lemma: "ζητέω", cue: "pres. act. 1pl.", es: "Buscamos la verdad contigo." },
        { pre: "Πάντες ἄνθρωποι", post: "τὸ ζῆν καὶ τὸ ὁρᾶν.", ans: "φιλοῦσιν", lemma: "φιλέω", cue: "pres. act. 3pl.", es: "Todos los hombres aman vivir y ver." }
      ]
    },
    {
      id: "b2_o_pres",
      block: "b2",
      title: "Contractos en -όω: Presente activo y medio-pasivo (δηλόω)",
      rgRef: "RG §373–374",
      formula: "ο + vocal breve/ου → ου · ο + ει/ῃ → οι · ο + ω → ω",
      notes: "Fíjate en cómo ο + ει da οι en 2s./3s. act. (δηλοῖς, δηλοῖ), mientras que ο + ε y ο + ο dan ου (δηλοῦμεν, δηλοῦτε).",
      verbId: "dhlow",
      altVerbs: ["doulow"],
      kind: "single",
      hasPre: false,
      rows: [
        c("1s. act.", "yo muestro", "", "δηλ", "", "ῶ", null, "δηλῶ"),
        c("2s. act.", "tú muestras", "", "δηλ", "", "οῖς", null, "δηλοῖς"),
        c("3s. act.", "él muestra", "", "δηλ", "", "οῖ", null, "δηλοῖ"),
        c("1pl. act.", "mostramos", "", "δηλ", "οῦ", "μεν", null, "δηλοῦμεν"),
        c("2pl. act.", "mostráis", "", "δηλ", "οῦ", "τε", null, "δηλοῦτε"),
        c("3pl. act.", "muestran", "", "δηλ", "", "οῦσι(ν)", null, "δηλοῦσι(ν)"),
        c("1s. m-p.", "soy mostrado", "", "δηλ", "οῦ", "μαι", null, "δηλοῦμαι"),
        c("2s. m-p.", "eres mostrado", "", "δηλ", "", "οῖ", null, "δηλοῖ"),
        c("3s. m-p.", "es mostrado", "", "δηλ", "οῦ", "ται", null, "δηλοῦται"),
        c("1pl. m-p.", "somos mostrados", "", "δηλ", "ού", "μεθα", null, "δηλούμεθα"),
        c("2pl. m-p.", "sois mostrados", "", "δηλ", "οῦ", "σθε", null, "δηλοῦσθε"),
        c("3pl. m-p.", "son mostrados", "", "δηλ", "οῦ", "νται", null, "δηλοῦνται")
      ],
      extras: [
        { k: "Infinitivos", v: "δηλοῦν (act.) · δηλοῦσθαι (m-p.)" },
        { k: "Imperativo", v: "δήλου, δηλούτω · δηλοῦ, δηλούσθω" }
      ],
      drills: [
        { pre: "Ὁ λόγος", post: "τὴν διάνοιαν τοῦ ἀνδρός.", ans: "δηλοῖ", lemma: "δηλόω", cue: "pres. act. 3s.", es: "El discurso manifiesta el pensamiento del hombre." },
        { pre: "Αἱ ἐπιθυμίαι", post: "τὴν ψυχήν.", ans: "δουλοῦνται", lemma: "δουλόομαι", cue: "pres. med. 3pl.", es: "Los deseos someten al alma." },
        { pre: "Διὰ τούτων", post: "τὴν ἀλήθειαν.", ans: "δηλοῦμεν", lemma: "δηλόω", cue: "pres. act. 1pl.", es: "Por medio de esto mostramos la verdad." }
      ]
    },
    {
      id: "b2_impf",
      block: "b2",
      title: "Imperfecto activo de contractos (-άω, -έω, -όω)",
      rgRef: "RG §375",
      formula: "aumento ἐ- + tema + contracción secundaria (α+ο>ω / ε+ο>ου / ε+ε>ει / ο+ο,ε>ου)",
      notes: "Tabla comparada de las 3 clases: 1s./3pl. de -άω terminan en -ων; en -έω y -όω terminan en -ουν, pero 2s./3s. distinguen -εις/-ει frente a -ους/-ου.",
      verbId: "poiew",
      altVerbs: [],
      kind: "single",
      hasPre: true,
      rows: [
        c("-άω 1s.", "yo honraba", "ἐ", "τίμ", "", "ων", null, "ἐτίμων"),
        c("-άω 3s.", "él honraba", "ἐ", "τίμ", "", "α", null, "ἐτίμα"),
        c("-άω 1pl.", "honrábamos", "ἐ", "τιμ", "ῶ", "μεν", null, "ἐτιμῶμεν"),
        c("-άω 3pl.", "honraban", "ἐ", "τίμ", "", "ων", null, "ἐτίμων"),
        c("-έω 1s.", "yo hacía", "ἐ", "ποί", "", "ουν", null, "ἐποίουν"),
        c("-έω 3s.", "él hacía", "ἐ", "ποί", "", "ει", null, "ἐποίει"),
        c("-έω 1pl.", "hacíamos", "ἐ", "ποι", "οῦ", "μεν", null, "ἐποιοῦμεν"),
        c("-έω 3pl.", "hacían", "ἐ", "ποί", "", "ουν", null, "ἐποίουν"),
        c("-όω 1s.", "yo mostraba", "ἐ", "δήλ", "", "ουν", null, "ἐδήλουν"),
        c("-όω 3s.", "él mostraba", "ἐ", "δήλ", "", "ου", null, "ἐδήλου"),
        c("-όω 1pl.", "mostrábamos", "ἐ", "δηλ", "οῦ", "μεν", null, "ἐδηλοῦμεν"),
        c("-όω 3pl.", "mostraban", "ἐ", "δήλ", "", "ουν", null, "ἐδήλουν")
      ],
      drills: [
        { pre: "Πάντες", post: "τὸν Σωκράτη διὰ τὴν ἀρετήν.", ans: "ἐτίμων", lemma: "τιμάω", cue: "impf. act. 3pl.", es: "Todos honraban a Sócrates por su virtud." },
        { pre: "Ὁ δῆμος", post: "εἰρήνην πρὸς τοὺς συμμάχους.", ans: "ἐποίει", lemma: "ποιέω", cue: "impf. act. 3s.", es: "El pueblo hacía la paz con los aliados." },
        { pre: "Οἱ μάρτυρες", post: "τὰ γενόμενα.", ans: "ἐδήλουν", lemma: "δηλόω", cue: "impf. act. 3pl.", es: "Los testigos manifestaban lo sucedido." }
      ]
    },

    // ==================== BLOQUE 3: SISTEMA DE AORISTO ====================
    {
      id: "b3_aor1_act",
      block: "b3",
      title: "Aoristo 1º (sigmático) activo: ἔπαυσα",
      rgRef: "RG §368",
      formula: "aumento ἐ- + raíz + -σα- + desinencias secundarias",
      notes: "El aoristo indica la acción pura y simple (sin duración: «detuvo»). En los contractos la vocal del tema se alarga antes de -σα- (ἐτίμησα, ἐποίησα, ἐδήλωσα).",
      verbId: "pauw",
      altVerbs: ["luw", "keleuw", "bouleuw", "paideuw", "pisteuw", "nomizw"],
      kind: "single",
      hasPre: true,
      rows: [
        c("1s.", "yo detuve", "ἔ", "παυ", "σα", "", null, "ἔπαυσα"),
        c("2s.", "tú detuviste", "ἔ", "παυ", "σα", "ς", null, "ἔπαυσας"),
        c("3s.", "él/ella detuvo", "ἔ", "παυ", "σε", "(ν)", null, "ἔπαυσε(ν)"),
        c("1pl.", "nosotros detuvimos", "ἐ", "παύ", "σα", "μεν", null, "ἐπαύσαμεν"),
        c("2pl.", "vosotros detuvisteis", "ἐ", "παύ", "σα", "τε", null, "ἐπαύσατε"),
        c("3pl.", "ellos detuvieron", "ἔ", "παυ", "σα", "ν", null, "ἔπαυσαν")
      ],
      extras: [
        { k: "Infinitivo aor. 1º act.", v: "παῦσαι" },
        { k: "Imperativo aor. 1º act.", v: "παῦσον · παυσάτω · παύσατε · παυσάντων" },
        { k: "Participio aor. 1º act.", v: "παύσᾱς, παύσᾱσα, παῦσαν (παυσαντ-)" }
      ],
      drills: [
        { pre: "Ἡ βουλὴ", post: "τὴν ἐκκλησίαν.", ans: "ἔλυσεν", lemma: "λύω", cue: "aor. 1º act. 3s.", es: "El consejo disolvió la asamblea." },
        { pre: "Σωκράτης", post: "τὸν παῖδα καλέσαι αὐτόν.", ans: "ἐκέλευσεν", lemma: "κελεύω", cue: "aor. 1º act. 3s.", es: "Sócrates ordenó al muchacho llamarlo." },
        { pre: "Πάντες", post: "αὐτὸν δίκαιον εἶναι.", ans: "ἐνόμισαν", lemma: "νομίζω", cue: "aor. 1º act. 3pl.", es: "Todos pensaron que él era justo." }
      ]
    },
    {
      id: "b3_aor1_med",
      block: "b3",
      title: "Aoristo 1º (sigmático) medio: ἐπαυσάμην",
      rgRef: "RG §368",
      formula: "aumento ἐ- + raíz + -σα- + desinencias secundarias medias",
      notes: "Fíjate en la 2s. ἐπαύσω (contracción de *-σα-σο) y en el infinitivo παύσασθαι. Recuerda que el aoristo medio NO significa pasiva: es voz media («cesé / decidí»).",
      verbId: "pauw",
      altVerbs: ["bouleuw"],
      kind: "single",
      hasPre: true,
      rows: [
        c("1s.", "yo cesé", "ἐ", "παυ", "σά", "μην", null, "ἐπαυσάμην"),
        c("2s.", "tú cesaste", "ἐ", "παύ", "", "σω", null, "ἐπαύσω"),
        c("3s.", "él/ella cesó", "ἐ", "παύ", "σα", "το", null, "ἐπαύσατο"),
        c("1pl.", "nosotros cesamos", "ἐ", "παυ", "σά", "μεθα", null, "ἐπαυσάμεθα"),
        c("2pl.", "vosotros cesasteis", "ἐ", "παύ", "σα", "σθε", null, "ἐπαύσασθε"),
        c("3pl.", "ellos cesaron", "ἐ", "παύ", "σα", "ντο", null, "ἐπαύσαντο")
      ],
      extras: [
        { k: "Infinitivo aor. 1º med.", v: "παύσασθαι" },
        { k: "Imperativo aor. 1º med.", v: "παῦσαι · παυσάσθω · παύσασθε · παυσάσθων" },
        { k: "Participio aor. 1º med.", v: "παυσάμενος, -η, -ον" }
      ],
      drills: [
        { pre: "Ἐπεὶ ὁ ῥήτωρ", post: ", πάντες ἐσίγησαν.", ans: "ἐπαύσατο", lemma: "παύομαι", cue: "aor. med. 3s.", es: "Cuando el orador cesó, todos callaron." },
        { pre: "Οἱ σύμμαχοι καλῶς", post: "περὶ τῆς πόλεως.", ans: "ἐβουλεύσαντο", lemma: "βουλεύομαι", cue: "aor. med. 3pl.", es: "Los aliados deliberaron bien sobre la ciudad." },
        { pre: "Τότε ἡμεῖς", post: "τοῦ ἀγῶνος.", ans: "ἐπαυσάμεθα", lemma: "παύομαι", cue: "aor. med. 1pl.", es: "Entonces nosotros cesamos en la lucha." }
      ]
    },
    {
      id: "b3_aor2_act",
      block: "b3",
      title: "Aoristo 2º (temático) activo: ἔλαβον",
      rgRef: "RG §370",
      formula: "aumento ἐ- + tema de aoristo (sin sufijo -σα-) + desinencias de imperfecto",
      notes: "Lleva exactamente las mismas desinencias que el imperfecto (-ον, -ες, -ε, -ομεν, -ετε, -ον), pero sobre la raíz breve del aoristo (λαμβάνω → λαβ-, μανθάνω → μαθ-, εὑρίσκω → εὑρ-). Ojo al acento agudo en el infinitivo λαβεῖν.",
      verbId: "lambanw",
      altVerbs: ["manthanw", "euriskw"],
      kind: "single",
      hasPre: true,
      rows: [
        c("1s.", "yo tomé", "ἔ", "λαβ", "ο", "ν", null, "ἔλαβον"),
        c("2s.", "tú tomaste", "ἔ", "λαβ", "ε", "ς", null, "ἔλαβες"),
        c("3s.", "él/ella tomó", "ἔ", "λαβ", "", "ε(ν)", null, "ἔλαβε(ν)"),
        c("1pl.", "nosotros tomamos", "ἐ", "λάβ", "ο", "μεν", null, "ἐλάβομεν"),
        c("2pl.", "vosotros tomasteis", "ἐ", "λάβ", "ε", "τε", null, "ἐλάβετε"),
        c("3pl.", "ellos tomaron", "ἔ", "λαβ", "ο", "ν", null, "ἔλαβον")
      ],
      extras: [
        { k: "Infinitivo aor. 2º", v: "λαβεῖν (con acento circunflejo en la final)" },
        { k: "Imperativo 2s.", v: "λαβέ · λαβέτω · λάβετε · λαβόντων" },
        { k: "Participio aor. 2º", v: "λαβών, λαβοῦσα, λαβόν (λαβοντ-)" }
      ],
      drills: [
        { pre: "Οἱ στρατιῶται", post: "τὴν πόλιν νυκτός.", ans: "ἔλαβον", lemma: "λαμβάνω", cue: "aor. 2º 3pl.", es: "Los soldados tomaron la ciudad de noche." },
        { pre: "Πολλὰ", post: "παρὰ τοῦ διδασκάλου.", ans: "ἔμαθον", lemma: "μανθάνω", cue: "aor. 2º 1s.", es: "Aprendí muchas cosas del maestro." },
        { pre: "Ὁ Σωκράτης", post: "τὴν ἀληθῆ ἀπόκρισιν.", ans: "ηὗρεν", lemma: "εὑρίσκω", cue: "aor. 2º 3s.", es: "Sócrates halló la respuesta verdadera." }
      ]
    },
    {
      id: "b3_aor2_med",
      block: "b3",
      title: "Aoristo 2º medio: ἐγενόμην (γίγνομαι)",
      rgRef: "RG §370",
      formula: "aumento ἐ- + tema de aoristo + -όμην, -ου, -ετο, -όμεθα, -εσθε, -οντο",
      notes: "Verbos deponentes esenciales como γίγνομαι («llegar a ser, suceder») forman así su aoristo. Infinitivo: γενέσθαι; imperativo 2s.: γενοῦ.",
      verbId: "gignomai",
      altVerbs: [],
      kind: "single",
      hasPre: true,
      rows: [
        c("1s.", "llegué a ser", "ἐ", "γεν", "ό", "μην", null, "ἐγενόμην"),
        c("2s.", "llegaste a ser", "ἐ", "γέν", "", "ου", null, "ἐγένου"),
        c("3s.", "llegó a ser / sucedió", "ἐ", "γέν", "ε", "το", null, "ἐγένετο"),
        c("1pl.", "llegamos a ser", "ἐ", "γεν", "ό", "μεθα", null, "ἐγενόμεθα"),
        c("2pl.", "llegasteis a ser", "ἐ", "γέν", "ε", "σθε", null, "ἐγένεσθε"),
        c("3pl.", "llegaron a ser", "ἐ", "γέν", "ο", "ντο", null, "ἐγένοντο")
      ],
      extras: [
        { k: "Infinitivo / Part.", v: "γενέσθαι · γενόμενος, -η, -ον" }
      ],
      drills: [
        { pre: "Τότε", post: "θόρυβος μέγας ἐν τῷ θεάτρῳ.", ans: "ἐγένετο", lemma: "γίγνομαι", cue: "aor. med. 3s.", es: "Entonces se produjo un gran alboroto en el teatro." },
        { pre: "Οἱ νέοι", post: "ἄνδρες ἀγαθοί.", ans: "ἐγένοντο", lemma: "γίγνομαι", cue: "aor. med. 3pl.", es: "Los jóvenes llegaron a ser hombres buenos." },
        { pre: "Ἡμεῖς φίλοι", post: "ἐν τῷ διδασκαλείῳ.", ans: "ἐγενόμεθα", lemma: "γίγνομαι", cue: "aor. med. 1pl.", es: "Nos hicimos amigos en la escuela." }
      ]
    },
    {
      id: "b3_aor_pas",
      block: "b3",
      title: "Aoristo pasivo: ἐπαύθην («fui detenido»)",
      rgRef: "RG §369",
      formula: "aumento ἐ- + raíz + -θη- + desinencias ACTIVAS atemáticas (-ν, -ς, -, -μεν, -τε, -σαν)",
      notes: "¡Regla de oro! Aunque el significado es pasivo («fui detenido»), sus desinencias son activas secundarias sobre el sufijo -θη- (o -η- en aoristo 2º pasivo como ἐγράφην).",
      verbId: "pauw",
      altVerbs: ["luw", "bouleuw", "paideuw", "pisteuw"],
      kind: "single",
      hasPre: true,
      rows: [
        c("1s.", "fui detenido", "ἐ", "παύ", "θη", "ν", null, "ἐπαύθην"),
        c("2s.", "fuiste detenido", "ἐ", "παύ", "θη", "ς", null, "ἐπαύθης"),
        c("3s.", "fue detenido", "ἐ", "παύ", "θη", "", null, "ἐπαύθη"),
        c("1pl.", "fuimos detenidos", "ἐ", "παύ", "θη", "μεν", null, "ἐπαύθημεν"),
        c("2pl.", "fuisteis detenidos", "ἐ", "παύ", "θη", "τε", null, "ἐπαύθητε"),
        c("3pl.", "fueron detenidos", "ἐ", "παύ", "θη", "σαν", null, "ἐπαύθησαν")
      ],
      extras: [
        { k: "Infinitivo aor. pas.", v: "παυθῆναι" },
        { k: "Participio aor. pas.", v: "παυθείς, παυθεῖσα, παυθέν (παυθεντ-)" }
      ],
      drills: [
        { pre: "Οἱ αἰχμάλωτοι χθὲς", post: "ὑπὸ τοῦ βασιλέως.", ans: "ἐλύθησαν", lemma: "λύω", cue: "aor. pas. 3pl.", es: "Los prisioneros fueron liberados ayer por el rey." },
        { pre: "Ὁ παῖς καλῶς", post: "ὑπὸ τοῦ Σωκράτους.", ans: "ἐπαιδεύθη", lemma: "παιδεύω", cue: "aor. pas. 3s.", es: "El muchacho fue bien educado por Sócrates." },
        { pre: "Ἡ τυραννὶς τέλος", post: ".", ans: "ἐπαύθη", lemma: "παύω", cue: "aor. pas. 3s.", es: "La tiranía por fin fue detenida." }
      ]
    },

    // ==================== BLOQUE 4: SISTEMA DE FUTURO ====================
    {
      id: "b4_fut_am",
      block: "b4",
      title: "Futuro activo y medio (παύσω / παύσομαι)",
      rgRef: "RG §371",
      formula: "raíz + -σ- + desinencias primarias (-ω, -εις, -ει / -ομαι, -ῃ, -εται) · SIN aumento",
      notes: "Fácil de reconocer: tiene la -σ- del aoristo sigmático, pero SIN aumento y con las desinencias del presente. Muchos verbos activos muy frecuentes usan futuro medio (λήψομαι, γνώσομαι, ἀκούσομαι).",
      verbId: "pauw",
      altVerbs: ["luw", "keleuw", "bouleuw", "paideuw"],
      kind: "single",
      hasPre: false,
      rows: [
        c("1s. act.", "detendré", "", "παύ", "σ", "ω", null, "παύσω"),
        c("2s. act.", "detendrás", "", "παύ", "σ", "εις", null, "παύσεις"),
        c("3s. act.", "detendrá", "", "παύ", "σ", "ει", null, "παύσει"),
        c("1pl. act.", "detendremos", "", "παύ", "σ", "ομεν", null, "παύσομεν"),
        c("2pl. act.", "detendréis", "", "παύ", "σ", "ετε", null, "παύσετε"),
        c("3pl. act.", "detendrán", "", "παύ", "σ", "ουσι(ν)", null, "παύσουσι(ν)"),
        c("1s. med.", "cesaré", "", "παύ", "σο", "μαι", null, "παύσομαι"),
        c("2s. med.", "cesarás", "", "παύ", "σ", "ῃ", null, "παύσῃ"),
        c("3s. med.", "cesará", "", "παύ", "σε", "ται", null, "παύσεται"),
        c("1pl. med.", "cesaremos", "", "παυ", "σό", "μεθα", null, "παυσόμεθα"),
        c("2pl. med.", "cesaréis", "", "παύ", "σε", "σθε", null, "παύσεσθε"),
        c("3pl. med.", "cesarán", "", "παύ", "σο", "νται", null, "παύσονται")
      ],
      extras: [
        { k: "Infinitivos / Part.", v: "παύσειν · παύσεσθαι · παύσων / παυσόμενος" }
      ],
      drills: [
        { pre: "Οἱ σύμμαχοι αὔριον", post: "τὸν πόλεμον.", ans: "παύσουσιν", lemma: "παύω", cue: "fut. act. 3pl.", es: "Los aliados detendrán mañana la guerra." },
        { pre: "Μετὰ τὸν ἀγῶνα", post: "τὸν στέφανον.", ans: "λήψονται", lemma: "λαμβάνω", cue: "fut. med. 3pl.", es: "Después del certamen recibirán la corona." },
        { pre: "Σὺ ὕστερον", post: "τὴν ἀλήθειαν.", ans: "γνώσῃ", lemma: "γιγνώσκω", cue: "fut. med. 2s.", es: "Tú más tarde conocerás la verdad." }
      ]
    },
    {
      id: "b4_fut_pas",
      block: "b4",
      title: "Futuro pasivo (παυθήσομαι) y Futuro líquido (μενῶ)",
      rgRef: "RG §371",
      formula: "pasivo: raíz + -θησ- + -ομαι · líquidos (λ, μ, ν, ρ): raíz + -ῶ, -εῖς, -εῖ",
      notes: "El futuro pasivo se construye directamente sobre el tema -θη- del aoristo pasivo más -σομαι. Los verbos líquidos (μένω, ἀγγέλλω) pierden la σ y contraen como -έω.",
      verbId: "menw",
      altVerbs: [],
      kind: "single",
      hasPre: false,
      rows: [
        c("Líq. 1s.", "permaneceré", "", "μεν", "", "ῶ", null, "μενῶ"),
        c("Líq. 2s.", "permanecerás", "", "μεν", "", "εῖς", null, "μενεῖς"),
        c("Líq. 3s.", "permanecerá", "", "μεν", "", "εῖ", null, "μενεῖ"),
        c("Líq. 1pl.", "permaneceremos", "", "μεν", "οῦ", "μεν", null, "μενοῦμεν"),
        c("Líq. 2pl.", "permaneceréis", "", "μεν", "εῖ", "τε", null, "μενεῖτε"),
        c("Líq. 3pl.", "permanecerán", "", "μεν", "", "οῦσι(ν)", null, "μενοῦσι(ν)"),
        c("Pas. 1s.", "seré detenido", "", "παυ", "θήσο", "μαι", null, "παυθήσομαι"),
        c("Pas. 2s.", "serás detenido", "", "παυ", "θήσ", "ῃ", null, "παυθήσῃ"),
        c("Pas. 3s.", "será detenido", "", "παυ", "θήσε", "ται", null, "παυθήσεται"),
        c("Pas. 1pl.", "seremos detenidos", "", "παυ", "θησό", "μεθα", null, "παυθησόμεθα"),
        c("Pas. 2pl.", "seréis detenidos", "", "παυ", "θήσε", "σθε", null, "παυθήσεσθε"),
        c("Pas. 3pl.", "serán detenidos", "", "παυ", "θήσο", "νται", null, "παυθήσονται")
      ],
      drills: [
        { pre: "Ἐγὼ", post: "ἐνθάδε ἕως ἂν ἔλθῃς.", ans: "μενῶ", lemma: "μένω", cue: "fut. act. 1s.", es: "Me quedaré aquí hasta que vengas." },
        { pre: "Ὁ ἄγγελος", post: "τὴν νίκην τοῖς πολίταις.", ans: "ἀγγελεῖ", lemma: "ἀγγέλλω", cue: "fut. act. 3s.", es: "El mensajero anunciará la victoria a los ciudadanos." },
        { pre: "Οἱ ἀγαθοὶ ἀεὶ", post: "ὑπὸ τῆς πόλεως.", ans: "τιμηθήσονται", lemma: "τιμάω", cue: "fut. pas. 3pl.", es: "Los buenos siempre serán honrados por la ciudad." }
      ]
    },

    // ==================== BLOQUE 5: MODOS OBLICUOS (VISTA RG 4 COLUMNAS) ====================
    {
      id: "b5_pres_rg4",
      block: "b5",
      title: "Presente activo: 4 modos (Ind. · Imp. · Opt. · Subj.)",
      rgRef: "RG §367 · Vista 4 columnas",
      formula: "Optativo: vocal temática + -οι- + desinencias secundarias · Subjuntivo: alargamiento ω / η",
      notes: "En Reading Greek los 4 modos se estudian juntos para ver el contraste: el Subjuntivo simplemente alarga ε/ο en η/ω (como un presente «engordado»); el Optativo inserta siempre -οι-.",
      verbId: "pauw",
      altVerbs: [],
      kind: "rg4",
      hasPre: false,
      rows: [
        c("1s.", "Ind.", "", "παύ", "", "ω", "ind", "παύω"),
        c("1s.", "Opt.", "", "παύ", "οι", "μι", "opt", "παύοιμι"),
        c("1s.", "Subj.", "", "παύ", "", "ω", "subj", "παύω"),
        c("2s.", "Ind.", "", "παύ", "", "εις", "ind", "παύεις"),
        c("2s.", "Imp.", "", "παῦ", "", "ε", "imp", "παῦε"),
        c("2s.", "Opt.", "", "παύ", "οι", "ς", "opt", "παύοις"),
        c("2s.", "Subj.", "", "παύ", "", "ῃς", "subj", "παύῃς"),
        c("3s.", "Ind.", "", "παύ", "", "ει", "ind", "παύει"),
        c("3s.", "Imp.", "", "παυ", "έ", "τω", "imp", "παυέτω"),
        c("3s.", "Opt.", "", "παύ", "οι", "", "opt", "παύοι"),
        c("3s.", "Subj.", "", "παύ", "", "ῃ", "subj", "παύῃ"),
        c("1pl.", "Ind.", "", "παύ", "ο", "μεν", "ind", "παύομεν"),
        c("1pl.", "Opt.", "", "παύ", "οι", "μεν", "opt", "παύοιμεν"),
        c("1pl.", "Subj.", "", "παύ", "ω", "μεν", "subj", "παύωμεν"),
        c("2pl.", "Ind.", "", "παύ", "ε", "τε", "ind", "παύετε"),
        c("2pl.", "Imp.", "", "παύ", "ε", "τε", "imp", "παύετε"),
        c("2pl.", "Opt.", "", "παύ", "οι", "τε", "opt", "παύοιτε"),
        c("2pl.", "Subj.", "", "παύ", "η", "τε", "subj", "παύητε"),
        c("3pl.", "Ind.", "", "παύ", "", "ουσι(ν)", "ind", "παύουσι(ν)"),
        c("3pl.", "Imp.", "", "παυ", "ό", "ντων", "imp", "παυόντων"),
        c("3pl.", "Opt.", "", "παύ", "οι", "εν", "opt", "παύοιεν"),
        c("3pl.", "Subj.", "", "παύ", "", "ωσι(ν)", "subj", "παύωσι(ν)")
      ],
      drills: [
        { pre: "Σπεύδω ἵνα", post: "τὸν ἄνδρα.", ans: "παύω", lemma: "παύω", cue: "pres. subj. 1s.", es: "Me apresuro para detener al hombre." },
        { pre: "Εἰ ταῦτα", post: ", σοφὸς ἂν εἴης.", ans: "λέγοις", lemma: "λέγω", cue: "pres. opt. 2s.", es: "Si dijeras esto, serías sabio." },
        { pre: "Ἐὰν καλῶς", post: ", εὐδαίμονες ἔσεσθε.", ans: "πράττητε", lemma: "πράττω", cue: "pres. subj. 2pl.", es: "Si obráis bien, seréis felices." }
      ]
    },
    {
      id: "b5_aor1_rg4",
      block: "b5",
      title: "Aoristo 1º activo: 4 modos (Ind. · Imp. · Opt. · Subj.)",
      rgRef: "RG §368 · Sin aumento fuera del Indicativo",
      formula: "el aumento ἐ- SOLO aparece en el Indicativo · Subj. usa ω/η sobre παυσ-",
      notes: "Fíjate en la regla fundamental: fuera del Indicativo desaparece el aumento ἐ- y el aoristo expresa aspecto puntual (no tiempo pasado). El subjuntivo aoristo παύσω/παύσῃς tiene las mismas terminaciones que el presente.",
      verbId: "pauw",
      altVerbs: [],
      kind: "rg4",
      hasPre: false,
      rows: [
        c("1s.", "Ind.", "ἔ", "παυ", "σα", "", "ind", "ἔπαυσα"),
        c("1s.", "Opt.", "", "παύ", "σαι", "μι", "opt", "παύσαιμι"),
        c("1s.", "Subj.", "", "παύ", "σ", "ω", "subj", "παύσω"),
        c("2s.", "Ind.", "ἔ", "παυ", "σα", "ς", "ind", "ἔπαυσας"),
        c("2s.", "Imp.", "", "παῦ", "σο", "ν", "imp", "παῦσον"),
        c("2s.", "Opt.", "", "παύ", "σει", "ας", "opt", "παύσειας"),
        c("2s.", "Subj.", "", "παύ", "σ", "ῃς", "subj", "παύσῃς"),
        c("3s.", "Ind.", "ἔ", "παυ", "σε", "(ν)", "ind", "ἔπαυσε(ν)"),
        c("3s.", "Imp.", "", "παυ", "σά", "τω", "imp", "παυσάτω"),
        c("3s.", "Opt.", "", "παύ", "σει", "ε(ν)", "opt", "παύσειε(ν)"),
        c("3s.", "Subj.", "", "παύ", "σ", "ῃ", "subj", "παύσῃ"),
        c("1pl.", "Ind.", "ἐ", "παύ", "σα", "μεν", "ind", "ἐπαύσαμεν"),
        c("1pl.", "Opt.", "", "παύ", "σαι", "μεν", "opt", "παύσαιμεν"),
        c("1pl.", "Subj.", "", "παύ", "σ", "ωμεν", "subj", "παύσωμεν"),
        c("2pl.", "Ind.", "ἐ", "παύ", "σα", "τε", "ind", "ἐπαύσατε"),
        c("2pl.", "Imp.", "", "παύ", "σα", "τε", "imp", "παύσατε"),
        c("2pl.", "Opt.", "", "παύ", "σαι", "τε", "opt", "παύσαιτε"),
        c("2pl.", "Subj.", "", "παύ", "σ", "ητε", "subj", "παύσητε"),
        c("3pl.", "Ind.", "ἔ", "παυ", "σα", "ν", "ind", "ἔπαυσαν"),
        c("3pl.", "Imp.", "", "παυ", "σά", "ντων", "imp", "παυσάντων"),
        c("3pl.", "Opt.", "", "παύ", "σει", "αν", "opt", "παύσειαν"),
        c("3pl.", "Subj.", "", "παύ", "σ", "ωσι(ν)", "subj", "παύσωσι(ν)")
      ],
      drills: [
        { pre: "Ἐὰν τὸν πόλεμον", post: ", εἰρήνη ἔσται.", ans: "παύσητε", lemma: "παύω", cue: "aor. subj. 2pl.", es: "Si detenéis la guerra, habrá paz." },
        { pre: "Μὴ", post: "τὰ γεγραμμένα!", ans: "λύσῃς", lemma: "λύω", cue: "aor. subj. 2s.", es: "¡No deshagas lo escrito!" },
        { pre: "Εἴθε ὁ θεὸς", post: "τὰ κακά.", ans: "παύσειεν", lemma: "παύω", cue: "aor. opt. 3s.", es: "¡Ojalá el dios detuviera los males!" }
      ]
    },
    {
      id: "b5_aor2_rg4",
      block: "b5",
      title: "Aoristo 2º activo: 4 modos (ἔλαβον / λαβ-)",
      rgRef: "RG §370 · Sin aumento fuera del Indicativo",
      formula: "tema breve λαβ- + desinencias modales idénticas al presente",
      notes: "Ventaja enorme del aoristo 2º: fuera del Indicativo (ἔλαβον), su Imperativo (λάβε), Optativo (λάβοιμι) y Subjuntivo (λάβω) tienen exactamente las mismas terminaciones que el presente, sobre la raíz breve.",
      verbId: "lambanw",
      altVerbs: [],
      kind: "rg4",
      hasPre: false,
      rows: [
        c("1s.", "Ind.", "ἔ", "λαβ", "ο", "ν", "ind", "ἔλαβον"),
        c("1s.", "Opt.", "", "λάβ", "οι", "μι", "opt", "λάβοιμι"),
        c("1s.", "Subj.", "", "λάβ", "", "ω", "subj", "λάβω"),
        c("2s.", "Ind.", "ἔ", "λαβ", "ε", "ς", "ind", "ἔλαβες"),
        c("2s.", "Imp.", "", "λαβ", "", "έ", "imp", "λαβέ"),
        c("2s.", "Opt.", "", "λάβ", "οι", "ς", "opt", "λάβοις"),
        c("2s.", "Subj.", "", "λάβ", "", "ῃς", "subj", "λάβῃς"),
        c("3s.", "Ind.", "ἔ", "λαβ", "", "ε(ν)", "ind", "ἔλαβε(ν)"),
        c("3s.", "Imp.", "", "λαβ", "έ", "τω", "imp", "λαβέτω"),
        c("3s.", "Opt.", "", "λάβ", "οι", "", "opt", "λάβοι"),
        c("3s.", "Subj.", "", "λάβ", "", "ῃ", "subj", "λάβῃ"),
        c("1pl.", "Ind.", "ἐ", "λάβ", "ο", "μεν", "ind", "ἐλάβομεν"),
        c("1pl.", "Opt.", "", "λάβ", "οι", "μεν", "opt", "λάβοιμεν"),
        c("1pl.", "Subj.", "", "λάβ", "ω", "μεν", "subj", "λάβωμεν"),
        c("2pl.", "Ind.", "ἐ", "λάβ", "ε", "τε", "ind", "ἐλάβετε"),
        c("2pl.", "Imp.", "", "λάβ", "ε", "τε", "imp", "λάβετε"),
        c("2pl.", "Opt.", "", "λάβ", "οι", "τε", "opt", "λάβοιτε"),
        c("2pl.", "Subj.", "", "λάβ", "η", "τε", "subj", "λάβητε"),
        c("3pl.", "Ind.", "ἔ", "λαβ", "ο", "ν", "ind", "ἔλαβον"),
        c("3pl.", "Imp.", "", "λαβ", "ό", "ντων", "imp", "λαβόντων"),
        c("3pl.", "Opt.", "", "λάβ", "οι", "εν", "opt", "λάβοιεν"),
        c("3pl.", "Subj.", "", "λάβ", "", "ωσι(ν)", "subj", "λάβωσι(ν)")
      ],
      drills: [
        { pre: "Πάρεστιν ὁ ἀνήρ, ἵνα", post: "τὸν στέφανον.", ans: "λάβῃ", lemma: "λαμβάνω", cue: "aor. 2º subj. 3s.", es: "El hombre está presente para recibir la corona." },
        { pre: "Τί ἂν", post: "ἄνευ ἀρετῆς;", ans: "γένοιτο", lemma: "γίγνομαι", cue: "aor. 2º opt. 3s.", es: "¿Qué podría llegar a ser sin virtud?" },
        { pre: "Πρόσελθε ἵνα", post: "τὴν ἀλήθειαν.", ans: "μάθῃς", lemma: "μανθάνω", cue: "aor. 2º subj. 2s.", es: "Acércate para que aprendas la verdad." }
      ]
    },

    // ==================== BLOQUE 6: PERFECTO Y PLUSCUAMPERFECTO ====================
    {
      id: "b6_perf_act",
      block: "b6",
      title: "Perfecto indicativo activo (πέπαυκα) y Pluscuamperfecto",
      rgRef: "RG §372",
      formula: "reduplicación (C+ε-) + raíz + -κα/-κας/-κε(ν)/-καμεν/-κατε/-κᾱσι(ν)",
      notes: "El perfecto expresa un estado presente resultado de una acción ya cumplida («he detenido / tengo detenido»). Si el verbo empieza por aspirada (φ, χ, θ), reduplica con la sorda correspondiente (π, κ, τ: φιλέω → πεφίληκα).",
      verbId: "pauw",
      altVerbs: ["luw", "paideuw", "bouleuw"],
      kind: "single",
      hasPre: true,
      rows: [
        c("Perf. 1s.", "he detenido", "πέ", "παυ", "κ", "α", null, "πέπαυκα"),
        c("Perf. 2s.", "has detenido", "πέ", "παυ", "κ", "ας", null, "πέπαυκας"),
        c("Perf. 3s.", "ha detenido", "πέ", "παυ", "κ", "ε(ν)", null, "πέπαυκε(ν)"),
        c("Perf. 1pl.", "hemos detenido", "πε", "παύ", "κ", "αμεν", null, "πεπαύκαμεν"),
        c("Perf. 2pl.", "habéis detenido", "πε", "παύ", "κ", "ατε", null, "πεπαύκατε"),
        c("Perf. 3pl.", "han detenido", "πε", "παύ", "κ", "ασι(ν)", null, "πεπαύκασι(ν)"),
        c("Plusc. 1s.", "había detenido", "ἐπε", "παύ", "κ", "η", null, "ἐπεπαύκη"),
        c("Plusc. 2s.", "habías detenido", "ἐπε", "παύ", "κ", "ης", null, "ἐπεπαύκης"),
        c("Plusc. 3s.", "había detenido", "ἐπε", "παύ", "κ", "ει(ν)", null, "ἐπεπαύκει(ν)"),
        c("Plusc. 1pl.", "habíamos detenido", "ἐπε", "παύ", "κ", "εμεν", null, "ἐπεπαύκεμεν"),
        c("Plusc. 2pl.", "habíais detenido", "ἐπε", "παύ", "κ", "ετε", null, "ἐπεπαύκετε"),
        c("Plusc. 3pl.", "habían detenido", "ἐπε", "παύ", "κ", "εσαν", null, "ἐπεπαύκεσαν")
      ],
      extras: [
        { k: "Infinitivo / Part.", v: "πεπαυκέναι · πεπαυκώς, πεπαυκυῖα, πεπαυκός" }
      ],
      drills: [
        { pre: "Ὁ θεὸς πάντα καλῶς", post: ".", ans: "πεποίηκεν", lemma: "ποιέω", cue: "perf. act. 3s.", es: "Dios ha hecho todas las cosas bellamente." },
        { pre: "Πάντα ταῦτα καλῶς", post: ", ὦ φίλε.", ans: "εἴρηκας", lemma: "λέγω", cue: "perf. act. 2s.", es: "Todas estas cosas las has dicho bien, amigo." },
        { pre: "Ἡμεῖς πολλὰ παρὰ σοῦ", post: ".", ans: "μεμαθήκαμεν", lemma: "μανθάνω", cue: "perf. act. 1pl.", es: "Nosotros hemos aprendido muchas cosas de ti." }
      ]
    },
    {
      id: "b6_perf_mp",
      block: "b6",
      title: "Perfecto medio-pasivo (πέπαυμαι) y Pluscuamperfecto",
      rgRef: "RG §372",
      formula: "reduplicación (πε-) + raíz + desinencias directas SIN vocal temática (-μαι, -σαι, -ται)",
      notes: "En perfecto med.-pas. no hay sufijo -κα ni vocal ο/ε: las desinencias se pegan directo a la raíz (πέπαυ-μαι, γέγραπ-ται, πέπρακ-ται).",
      verbId: "pauw",
      altVerbs: ["luw", "bouleuw", "paideuw"],
      kind: "single",
      hasPre: true,
      rows: [
        c("Perf. 1s.", "he cesado", "πέ", "παυ", "", "μαι", null, "πέπαυμαι"),
        c("Perf. 2s.", "has cesado", "πέ", "παυ", "", "σαι", null, "πέπαυσαι"),
        c("Perf. 3s.", "ha cesado", "πέ", "παυ", "", "ται", null, "πέπαυται"),
        c("Perf. 1pl.", "hemos cesado", "πε", "παύ", "", "μεθα", null, "πεπαύμεθα"),
        c("Perf. 2pl.", "habéis cesado", "πέ", "παυ", "", "σθε", null, "πέπαυσθε"),
        c("Perf. 3pl.", "han cesado", "πέ", "παυ", "", "νται", null, "πέπαυνται"),
        c("Plusc. 1s.", "había cesado", "ἐπε", "παύ", "", "μην", null, "ἐπεπαύμην"),
        c("Plusc. 2s.", "habías cesado", "ἐπέ", "παυ", "", "σο", null, "ἐπέπαυσο"),
        c("Plusc. 3s.", "había cesado", "ἐπέ", "παυ", "", "το", null, "ἐπέπαυτο"),
        c("Plusc. 1pl.", "habíamos cesado", "ἐπε", "παύ", "", "μεθα", null, "ἐπεπαύμεθα"),
        c("Plusc. 2pl.", "habíais cesado", "ἐπέ", "παυ", "", "σθε", null, "ἐπέπαυσθε"),
        c("Plusc. 3pl.", "habían cesado", "ἐπέ", "παυ", "", "ντο", null, "ἐπέπαυντο")
      ],
      extras: [
        { k: "Infinitivo / Part.", v: "πεπαῦσθαι · πεπαυμένος, -η, -ον" },
        { k: "Imperativo perf. m-p.", v: "πέπαυσο · πεπαύσθω" }
      ],
      drills: [
        { pre: "Νῦν ὁ πόλεμος", post: "καὶ εἰρήνη ἐστίν.", ans: "πέπαυται", lemma: "παύομαι", cue: "perf. m-p. 3s.", es: "Ahora la guerra ha cesado y hay paz." },
        { pre: "Ἐν τῇ στήλῃ τὸ ὄνομα", post: ".", ans: "γέγραπται", lemma: "γράφω", cue: "perf. m-p. 3s.", es: "En la estela está escrito el nombre." },
        { pre: "Οἱ λόγοι οὗτοι καλῶς", post: ".", ans: "εἴρηνται", lemma: "λέγω", cue: "perf. m-p. 3pl.", es: "Estas palabras han sido bien dichas." }
      ]
    },

    // ==================== BLOQUE 7: VERBOS EN -ΜΙ ====================
    {
      id: "b7_didwmi",
      block: "b7",
      title: "δίδωμι («dar»): Presente, Imperfecto y Aoristo (ἔδωκα)",
      rgRef: "RG §376",
      formula: "reduplicación en ι (δι-) + tema (δω/δο) + desinencias -μι, -ς, -σι(ν), -μεν, -τε, -ασι(ν)",
      notes: "Rasgo típico de los verbos en -μι: reduplicación en ι en el presente (δί-δω-μι, τί-θη-μι, ἵ-στη-μι) y vocal larga en el singular frente a breve en el plural (δίδωμι vs. δίδομεν). En aoristo activo ἔδωκα usa -κ- en singular y vuelve a δο- en plural (ἔδομεν).",
      verbId: "didwmi",
      altVerbs: [],
      kind: "single",
      hasPre: true,
      rows: [
        c("Pres. 1s.", "yo doy", "δί", "δω", "", "μι", null, "δίδωμι"),
        c("Pres. 2s.", "tú das", "δί", "δω", "", "ς", null, "δίδως"),
        c("Pres. 3s.", "él da", "δί", "δω", "", "σι(ν)", null, "δίδωσι(ν)"),
        c("Pres. 1pl.", "damos", "δί", "δο", "", "μεν", null, "δίδομεν"),
        c("Pres. 2pl.", "dais", "δί", "δο", "", "τε", null, "δίδοτε"),
        c("Pres. 3pl.", "dan", "δι", "δό", "", "ασι(ν)", null, "διδόασι(ν)"),
        c("Aor. 1s.", "yo di", "ἔ", "δω", "κ", "α", null, "ἔδωκα"),
        c("Aor. 2s.", "tú diste", "ἔ", "δω", "κ", "ας", null, "ἔδωκας"),
        c("Aor. 3s.", "él dio", "ἔ", "δω", "κ", "ε(ν)", null, "ἔδωκε(ν)"),
        c("Aor. 1pl.", "dimos", "ἔ", "δο", "", "μεν", null, "ἔδομεν"),
        c("Aor. 2pl.", "disteis", "ἔ", "δο", "", "τε", null, "ἔδοτε"),
        c("Aor. 3pl.", "dieron", "ἔ", "δο", "", "σαν", null, "ἔδοσαν")
      ],
      extras: [
        { k: "Infinitivos", v: "διδόναι (pres.) · δοῦναι (aor.)" },
        { k: "Imperativo 2s.", v: "δίδου (pres.) · δός (aor.)" }
      ],
      drills: [
        { pre: "Οἱ θεοὶ", post: "πολλὰ ἀγαθὰ τοῖς ἀνθρώποις.", ans: "διδόασιν", lemma: "δίδωμι", cue: "pres. act. 3pl.", es: "Los dioses dan muchos bienes a los hombres." },
        { pre: "Ὁ βασιλεὺς", post: "δῶρα τοῖς πρέσβεσιν.", ans: "ἔδωκεν", lemma: "δίδωμι", cue: "aor. act. 3s.", es: "El rey dio regalos a los embajadores." },
        { pre: "", post: "μοι τὴν χεῖρα, ὦ φίλε.", ans: "Δός", lemma: "δίδωμι", cue: "aor. impv. 2s.", es: "Dame la mano, amigo." }
      ]
    },
    {
      id: "b7_tithhmi",
      block: "b7",
      title: "τίθημι («poner») e ἵστημι («colocar / estar en pie»)",
      rgRef: "RG §377–381",
      formula: "τί-θη-μι / τί-θε-μεν · ἵ-στη-μι / ἵ-στα-μεν (aor. ἔστησα trans. vs. ἔστην intrans.)",
      notes: "Τίθημι sigue el mismo esquema que δίδωμι (con θ/θε y aoristo ἔθηκα / ἔθεμεν). Ἵστημι distingue dos aoristos clave: ἔστησα («coloqué algo») y ἔστην («me puse en pie»).",
      verbId: "tithhmi",
      altVerbs: [],
      kind: "single",
      hasPre: true,
      rows: [
        c("τίθημι 1s.", "yo pongo", "τί", "θη", "", "μι", null, "τίθημι"),
        c("τίθημι 3s.", "él pone", "τί", "θη", "", "σι(ν)", null, "τίθησι(ν)"),
        c("τίθημι 1pl.", "ponemos", "τί", "θε", "", "μεν", null, "τίθεμεν"),
        c("τίθημι 3pl.", "ponen", "τι", "θέ", "", "ασι(ν)", null, "τιθέασι(ν)"),
        c("τίθημι aor. 3s.", "él puso", "ἔ", "θη", "κ", "ε(ν)", null, "ἔθηκε(ν)"),
        c("τίθημι aor. 1pl.", "pusimos", "ἔ", "θε", "", "μεν", null, "ἔθεμεν"),
        c("ἵστημι 1s.", "coloco", "ἵ", "στη", "", "μι", null, "ἵστημι"),
        c("ἵστημι 3s.", "coloca", "ἵ", "στη", "", "σι(ν)", null, "ἵστησι(ν)"),
        c("ἵστημι 1pl.", "colocamos", "ἵ", "στα", "", "μεν", null, "ἵσταμεν"),
        c("ἵστημι 3pl.", "colocan", "ἱ", "στᾶ", "", "σι(ν)", null, "ἱστᾶσι(ν)"),
        c("ἔστην 1s.", "me puse en pie", "ἔ", "στη", "", "ν", null, "ἔστην"),
        c("ἔστην 3s.", "se puso en pie", "ἔ", "στη", "", "", null, "ἔστη")
      ],
      extras: [
        { k: "Infinitivos", v: "τιθέναι · θεῖναι · ἱστάναι · στῆσαι / στῆναι" },
        { k: "Imperativo 2s.", v: "τίθει / θές · ἵστη / στῆθι" }
      ],
      drills: [
        { pre: "Σόλων", post: "νόμους δικαίους τοῖς Ἀθηναίοις.", ans: "ἔθηκεν", lemma: "τίθημι", cue: "aor. 3s.", es: "Solón estableció leyes justas para los atenienses." },
        { pre: "Ὁ ῥήτωρ", post: "ἐν μέσῳ τῷ δήμῳ.", ans: "ἔστη", lemma: "ἵστημι", cue: "aor. 2º intrans. 3s.", es: "El orador se puso en pie en medio del pueblo." },
        { pre: "", post: "τὸ βιβλίον ἐπὶ τῆς τραπέζης.", ans: "Θές", lemma: "τίθημι", cue: "aor. impv. 2s.", es: "Pon el libro sobre la mesa." }
      ]
    },
    {
      id: "b7_afihmi_deik",
      block: "b7",
      title: "ἀφίημι («soltar») y δείκνυμι («mostrar»)",
      rgRef: "RG §382–383",
      formula: "ἀφ-ί-η-μι / ἀφ-ί-ε-μεν · δείκ-νῡ-μι / δείκ-νυ-μεν",
      notes: "Los verbos en -νυμι (δείκνυμι, ῥήγνυμι) solo son atemáticos en Presente e Imperfecto; su Futuro (δείξω) y Aoristo (ἔδειξα) son regulares en -ω.",
      verbId: "deiknumi",
      altVerbs: [],
      kind: "single",
      hasPre: true,
      rows: [
        c("δείκ. pres. 1s.", "muestro", "", "δείκ", "νυ", "μι", null, "δείκνυμι"),
        c("δείκ. pres. 3s.", "muestra", "", "δείκ", "νυ", "σι(ν)", null, "δείκνυσι(ν)"),
        c("δείκ. pres. 1pl.", "mostramos", "", "δείκ", "νυ", "μεν", null, "δείκνυμεν"),
        c("δείκ. pres. 3pl.", "muestran", "", "δεικ", "νύ", "ασι(ν)", null, "δεικνύασι(ν)"),
        c("δείκ. aor. 3s.", "mostró", "ἔ", "δειξ", "", "ε(ν)", null, "ἔδειξε(ν)"),
        c("ἀφίημι 1s.", "suelto", "ἀφ", "ίη", "", "μι", null, "ἀφίημι"),
        c("ἀφίημι 3s.", "suelta", "ἀφ", "ίη", "", "σι(ν)", null, "ἀφίησι(ν)"),
        c("ἀφίημι 1pl.", "soltamos", "ἀφ", "ίε", "", "μεν", null, "ἀφίεμεν"),
        c("ἀφίημι 3pl.", "sueltan", "ἀφ", "ιᾶ", "", "σι(ν)", null, "ἀφιᾶσι(ν)"),
        c("ἀφίημι aor. 3s.", "soltó", "ἀφ", "ῆκ", "", "ε(ν)", null, "ἀφῆκε(ν)"),
        c("ἀφίημι aor. 3pl.", "soltaron", "ἀφ", "ῆκ", "", "αν", null, "ἀφῆκαν")
      ],
      extras: [
        { k: "Infinitivos", v: "δεικνύναι · δεῖξαι · ἀφιέναι · ἀφεῖναι" }
      ],
      drills: [
        { pre: "Ὁ φιλόσοφος", post: "τοῦτο σαφῶς.", ans: "ἔδειξεν", lemma: "δείκνυμι", cue: "aor. 3s.", es: "El filósofo demostró esto claramente." },
        { pre: "Οἱ δικασταὶ", post: "τὸν ἄνδρα ἐλεύθερον.", ans: "ἀφῆκαν", lemma: "ἀφίημι", cue: "aor. 3pl.", es: "Los jueces dejaron libre al hombre." },
        { pre: "Ἐγὼ", post: "ὑμῖν τὴν ἀληθῆ ὁδόν.", ans: "δείκνυμι", lemma: "δείκνυμι", cue: "pres. 1s.", es: "Yo os muestro el camino verdadero." }
      ]
    },

    // ==================== BLOQUE 8: MAESTRÍA Y LECTURA REAL ====================
    {
      id: "b8_partes",
      block: "b8",
      title: "Las 6 partes principales: reconocimiento y producción mixta",
      rgRef: "RG §389 + Lecturas reales",
      formula: "Pres. (1) · Fut. (2) · Aor. (3) · Perf. act. (4) · Perf. m-p. (5) · Aor. pas. (6)",
      notes: "Si conoces las 6 formas base de un verbo, puedes deducir toda su conjugación. Aquí mezclas verbos clave de Reading Greek, Antología Mikra, Platón y Aristóteles.",
      verbId: "lambanw",
      altVerbs: [],
      kind: "single",
      hasPre: true,
      rows: [
        c("1. Pres. (λαμβ.)", "tomo", "", "λαμβάν", "", "ω", null, "λαμβάνω"),
        c("2. Fut. (λαμβ.)", "tomaré", "", "λήψ", "ο", "μαι", null, "λήψομαι"),
        c("3. Aor. (λαμβ.)", "tomé", "ἔ", "λαβ", "ο", "ν", null, "ἔλαβον"),
        c("4. Perf. act.", "he tomado", "εἴ", "ληφ", "", "α", null, "εἴληφα"),
        c("5. Perf. m-p.", "ha sido tomado", "εἴ", "λημ", "", "μαι", null, "εἴλημμαι"),
        c("6. Aor. pas.", "fui tomado", "ἐ", "λήφ", "θη", "ν", null, "ἐλήφθην"),
        c("1. Pres. (γιγν.)", "conozco", "", "γιγνώσκ", "", "ω", null, "γιγνώσκω"),
        c("2. Fut. (γιγν.)", "conoceré", "", "γνώ", "σο", "μαι", null, "γνώσομαι"),
        c("3. Aor. (γιγν.)", "conocí", "ἔ", "γνω", "", "ν", null, "ἔγνων"),
        c("4. Perf. act.", "he conocido", "ἔ", "γνω", "κ", "α", null, "ἔγνωκα"),
        c("5. Perf. m-p.", "es conocido", "ἔ", "γνω", "σ", "μαι", null, "ἔγνωσμαι"),
        c("6. Aor. pas.", "fue conocido", "ἐ", "γνώσ", "θη", "ν", null, "ἐγνώσθην")
      ],
      drills: [
        { pre: "Πάντες ἄνθρωποι τοῦ εἰδέναι", post: "φύσει. (Arist. Met. 980a)", ans: "ὀρέγονται", lemma: "ὀρέγομαι", cue: "pres. med. 3pl.", es: "Todos los hombres desean por naturaleza saber." },
        { pre: "Πρὸς ἐμαυτὸν οὖν", post: "ὅτι σοφώτερός εἰμι. (Plat. Ap. 21d)", ans: "ἐλογιζόμην", lemma: "λογίζομαι", cue: "impf. med. 1s.", es: "Razonaba conmigo mismo que soy más sabio." },
        { pre: "Τίς μοι παρὰ τοῦ Σωκράτους τὴν ἀλήθειαν", post: ";", ans: "δείξει", lemma: "δείκνυμι", cue: "fut. act. 3s.", es: "¿Quién me mostrará la verdad de parte de Sócrates?" }
      ]
    }
  ];

  // 6 niveles sucesivos con umbral de ejercicios requeridos (req) para desbloquear el siguiente
  const LEVELS = [
    {
      id: "lv1",
      num: 1,
      badge: "A1",
      title: "Primeros pasos y Presente",
      desc: "El verbo ser (εἰμί), las desinencias primarias y el Presente regular.",
      req: 4,
      tables: ["birr_eimi", "b0_prim", "b1_pres_act", "b1_pres_mp", "birr_fhmi", "birr_ecw"]
    },
    {
      id: "lv2",
      num: 2,
      badge: "A1+",
      title: "El pasado cotidiano",
      desc: "Aumento temporal, Imperfecto activo/medio e irregulares clave (οἶδα, εἶμι).",
      req: 4,
      tables: ["b0_sec", "b1_impf_act", "b1_impf_mp", "birr_oida", "birr_eimi_go"]
    },
    {
      id: "lv3",
      num: 3,
      badge: "A2",
      title: "Verbos contractos (-άω, -έω, -όω)",
      desc: "Contracciones vocálicas en Presente e Imperfecto (τιμάω, ποιέω, δηλόω).",
      req: 3,
      tables: ["b2_a_pres", "b2_e_pres", "b2_o_pres", "b2_impf"]
    },
    {
      id: "lv4",
      num: 4,
      badge: "B1",
      title: "Narración y futuro (Aoristo y Futuro)",
      desc: "Supletivos esenciales (ἦλθον, εἶπον, εἶδον), Aoristo 1º/2º/pasivo y Futuro.",
      req: 6,
      tables: ["birr_supl", "b3_aor1_act", "b3_aor1_med", "b3_aor2_act", "b3_aor2_med", "b3_aor_pas", "b4_fut_am", "b4_fut_pas"]
    },
    {
      id: "lv5",
      num: 5,
      badge: "B2",
      title: "Modos oblicuos y Perfecto",
      desc: "Subjuntivo y Optativo en vista de 4 columnas (Reading Greek) y sistema de Perfecto.",
      req: 4,
      tables: ["b5_pres_rg4", "b5_aor1_rg4", "b5_aor2_rg4", "b6_perf_act", "b6_perf_mp"]
    },
    {
      id: "lv6",
      num: 6,
      badge: "C1",
      title: "Maestría: verbos en -μι y lectura real",
      desc: "δίδωμι, τίθημι, ἵστημι, ἀφίημι, δείκνυμι y las 6 partes principales.",
      req: 4,
      tables: ["b7_didwmi", "b7_tithhmi", "b7_afihmi_deik", "b8_partes"]
    }
  ];

  window.CONJ_DATA = { BLOCKS, LEVELS, VERBS, TABLES };
})();
