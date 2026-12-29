/* Lê o treino escrito em texto comum e devolve seções estruturadas.
   Nada é inventado nem descartado: linha não reconhecida vira observação. */
(function (root) {
  "use strict";
  var CATS = ["RX+", "RX", "INT", "SC", "INI"];
  var SECTIONS = [
    ["warmup", "Aquecimento", /^(aquecimento|warm[ -]?up)$/],
    ["skill", "Técnica", /^(tecnica|skill|strength|forca|skill ?\/ ?strength)$/],
    ["wod", "WOD", /^(wod|wod principal|treino|workout)$/],
    ["rules", "Regras", /^(regras?|regras do wod|observacoes)$/],
    ["adaptations", "Adaptações", /^(adaptacoes|adaptacao|scaling)$/],
    ["accessory", "Accessory", /^(optional accessory|accessory|acessorio)$/],
  ];
  function plain(s) {
    return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
      .replace(/^["“”*#\s]+|["“”*:\s]+$/g, "");
  }
  function sectionOf(line) {
    for (var i = 0; i < SECTIONS.length; i++)
      if (SECTIONS[i][2].test(plain(line))) return SECTIONS[i];
    return null;
  }
  function isFormat(s) {
    return /^(every\b|e\d+mom\b|amrap\b|emom\b|for time\b|teams? of\b|partner\b|tabata\b|on a\b.*clock|\d+\s*(rounds?|sets)\b)/i.test(s);
  }
  function movement(line) {
    var s = line, load = "";
    var paren = s.match(/^(.+?)\s*\(([^()]*)\)$/);
    if (paren) { s = paren[1]; load = paren[2]; }
    var m = s.match(/^(max|\d+(?:[.,]\d+)?(?:[-–/x]\d+(?:[.,]\d+)?)*(?:\s?(?:m|km|cal|kg)(?=\s)|["'”’])?)\s+(.+)$/i);
    return m ? { qty: m[1], name: m[2], detail: load } : null;
  }
  function parseProgram(lines, out) {
    var group = null;
    function open(title) {
      group = { title: title || "", notes: [], items: [] };
      out.groups.push(group);
      return group;
    }
    lines.forEach(function (raw) {
      var bullet = /^[-•–]\s+/.test(raw);
      var line = raw.replace(/^[-•–]\s+/, "");
      var kpi = line.match(/^(score|time ?cap|cap|rest|descanso|dura[cç][aã]o(?: total)?)\s*(?::|\sis\s)\s*(.+)$/i);
      if (kpi) return void out.kpis.push({ title: kpi[1], value: kpi[2] });
      var parts = line.split(/\s*\|\s*/);
      if (out.kind === "wod" && !bullet && parts.length > 1 && !out.groups.length &&
        /^(crossfit|hybrid run)$/i.test(parts[0])) {
        out.mode = /hybrid/i.test(parts[0]) ? "hybrid" : "crossfit";
        out.modeLabel = parts[0];
        out.title = parts.slice(1).join(" | ");
        return;
      }
      if (!bullet && isFormat(line)) {
        // No aquecimento, "2 ROUNDS" é título do grupo; no WOD, é o formato da tela.
        if (out.kind === "warmup" || (group && group.items.length)) open(line);
        else out.formats = out.formats.concat(parts);
        return;
      }
      var mov = movement(line);
      if (mov) return void (group || open()).items.push(mov);
      if (/^\(.*\)$/.test(line)) return void (group || open()).notes.push(line.slice(1, -1));
      if (/(:|\.\.\.|…)$/.test(line) || /^(bloco|parte|round|part|block)\s+\w+$/i.test(line))
        return void open(line.replace(/:$/, ""));
      if (out.kind === "skill" && !out.title) return void (out.title = line);
      line.split(/\s+·\s+/).forEach(function (piece) {
        var k = piece.match(/^(score)\s+is\s+(.+)$/i);
        if (k) out.kpis.push({ title: k[1], value: k[2] });
        else if (group) group.notes.push(piece);
        else out.notes.push(piece);
      });
    });
  }
  function parseAdaptations(lines, out) {
    var current = null;
    lines.forEach(function (raw) {
      var line = raw.replace(/^[-•–]\s+/, "");
      var chunks = line.split(/\s*\|\s*(?=(?:RX\+?|INT|SC|INI)\s*[:/])/i);
      var hits = chunks.map(function (c) {
        return c.match(/^((?:RX\+?|INT|SC|INI)(?:\s*\/\s*(?:RX\+?|INT|SC|INI))*)\s*:\s*(.+)$/i);
      });
      if (hits.every(Boolean)) {
        if (!current) out.movements.push((current = { name: "", values: {} }));
        hits.forEach(function (h) {
          h[1].split("/").forEach(function (c) { current.values[c.trim().toUpperCase()] = h[2]; });
        });
        return;
      }
      var numbered = line.match(/^\d+[.)]\s+(.+)$/);
      // Sem número, só é nome de movimento se não terminar como frase.
      if (numbered || !/[.!]$/.test(line)) {
        current = { name: (numbered ? numbered[1] : line).replace(/:$/, ""), values: {} };
        out.movements.push(current);
      } else out.notes.push(line);
    });
    out.movements = out.movements.filter(function (m) {
      if (Object.keys(m.values).length) return true;
      out.notes.push(m.name);
      return false;
    });
    out.categories = CATS.filter(function (c) {
      return out.movements.some(function (m) { return m.values[c]; });
    });
  }
  function parse(text) {
    var found = [], current = null;
    String(text || "").replace(/\r/g, "").split("\n").forEach(function (raw) {
      var line = raw.trim().replace(/^["“”]+|["“”]+$/g, "").trim();
      if (!line) return;
      var head = sectionOf(line);
      if (head) return void found.push((current = { kind: head[0], label: head[1], lines: [] }));
      // "Wod: ..." com conteúdo na mesma linha
      var inline = line.match(/^([^:]{3,20}):\s*(.+)$/);
      var h2 = inline && sectionOf(inline[1]);
      if (h2) return void found.push((current = { kind: h2[0], label: h2[1], lines: [inline[2]] }));
      if (!current) found.push((current = { kind: "wod", label: "WOD", lines: [] }));
      current.lines.push(line);
    });
    var sections = found.filter(function (s) { return s.lines.length; }).map(function (s) {
      var out = { kind: s.kind, label: s.label, title: "", formats: [], groups: [], kpis: [], notes: [], movements: [], categories: [] };
      if (s.kind === "adaptations") parseAdaptations(s.lines, out);
      else if (s.kind === "rules") out.notes = s.lines.map(function (l) { return l.replace(/^[-•–]\s+/, ""); });
      else parseProgram(s.lines, out);
      return out;
    });
    var wod = sections.filter(function (s) { return s.mode; })[0];
    return { mode: wod ? wod.mode : "crossfit", modeLabel: wod ? wod.modeLabel : "CrossFit", sections: sections };
  }
  root.LeitorTreino = { parse: parse, CATS: CATS };
})(typeof window !== "undefined" ? window : globalThis);
