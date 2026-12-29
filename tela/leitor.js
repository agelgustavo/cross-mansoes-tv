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
    ["accessory", "Accessory", /^(optional accessory|accessory|acessorio)(\s*\(.*\)?)?$/],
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
  var LOAD = /^\d+(?:[.,]\d+)?(?:\/\d+(?:[.,]\d+)?)?\s?(?:kg|lb|cm|["”″]|m)\b/i;
  function isFormat(s) {
    return /^(every\b|e\d+mom\b|amrap\b|emom\b|for time\b|not for time\b|teams? of\b|partner\b|tabata\b|on a\b.*clock|\d+(?:\s?[-–]\s?\d+)?\s*(rounds?|sets)\b|[\d:]+(?:-[\d:]+)?\s+flow\b)/i.test(s);
  }
  function movement(line) {
    var s = line, detail = "", index = "";
    var num = s.match(/^(\d+)[.)]\s+(?=\d|max\b)/i);
    if (num) { index = num[1]; s = s.slice(num[0].length); }
    var paren = s.match(/^(.+?)\s*\(([^()]*)\)$/);
    if (paren) { s = paren[1]; detail = paren[2]; }
    var bar = s.match(/^(.+?)\s*\|\s*(.+)$/);
    if (bar) { s = bar[1]; detail = bar[2] + (detail ? " · " + detail : ""); }
    var m = s.match(/^(max|:?\d+(?:[.,:]\d+)?(?:[-–/x]:?\d+(?:[.,:]\d+)?)*(?:\s?(?:m|km|cal|kg|s|min)(?=\s)|["'”’″′])?)\s+(.+)$/i);
    if (!m || (bar && !LOAD.test(bar[2]) && /^\d+\s+\S/.test(bar[2]))) return null;
    var out = { qty: m[1], name: m[2], detail: detail };
    if (index) out.index = index;
    return out;
  }
  function parseProgram(lines, out) {
    var group = null;
    function open(title) {
      var cut = (title || "").match(/^([^(]*[^(\s])\s*\((.+?)\)?$/);
      // "Then into..." seguido de "2 ROUNDS" é um título só.
      var carry = group && group.title && !group.items.length && !group.notes.length ? out.groups.pop().title + " " : "";
      group = { title: carry + (cut ? cut[1] : title || ""), notes: cut ? [cut[2]] : [], items: [] };
      out.groups.push(group);
      return group;
    }
    function last() { return group && group.items[group.items.length - 1]; }
    function under(text) {
      var item = last();
      (item.sub = item.sub || []).push(text);
    }
    lines.forEach(function (raw) {
      // Linha em branco fecha o bloco que já tem movimentos.
      if (!raw) { if (last()) group = null; return; }
      var bullet = /^[-•–]\s+/.test(raw);
      var line = raw.replace(/^[-•–]\s+/, "").replace(/^-(.+)-$/, "$1");
      var parts = line.split(/\s*\|\s*/);
      var kpi = line.match(/^(score|time ?cap|cap|rest|descanso|dura[cç][aã]o(?: total)?)\s*(?::|\sis\s)\s*(.+)$/i);
      if (!kpi) kpi = line.match(/^\((score):?\s+(.+)\)$/i) || line.match(/^(rest|descanso)\s+(\d.*)$/i);
      if (/^\(?no measure\)?$/i.test(line)) return void out.notes.push(line.replace(/[()]/g, ""));
      if (kpi) {
        if (out.kind === "warmup" && group) return void group.notes.push(line);
        return void out.kpis.push({ title: kpi[1], value: kpi[2] });
      }
      if (!bullet && !out.groups.length && !out.mode && /^(crossfit|hybrid run|hyrox)$/i.test(parts[0])) {
        out.mode = /hybrid|hyrox/i.test(parts[0]) ? "hybrid" : "crossfit";
        out.modeLabel = parts[0];
        out.title = parts.slice(1).join(" | ");
        return;
      }
      // "A CADA 5 MINUTOS: 100 m Team Carry", "BUY-IN: 400 m Run"
      var lead = line.match(/^([^:]*[^:\d][^:]*(?::\d\d)?):\s+(.+)$/);
      if (lead && movement(lead[2])) return void open(lead[1]).items.push(movement(lead[2]));
      if (!bullet && parts.some(isFormat)) {
        // No aquecimento, "2 ROUNDS" é título do bloco; no WOD, é o formato da tela.
        if (out.kind === "warmup" || out.groups.length) open(line);
        else if (out.kind === "wod" && !out.title && !isFormat(parts[0])) {
          out.title = parts[0];
          out.formats = out.formats.concat(parts.slice(1));
        } else out.formats = out.formats.concat(parts);
        return;
      }
      // "21-15-9" sozinho vale para os movimentos que vêm abaixo.
      if (/^\d+(?:\s?[-–]\s?\d+){2,}(?:\s+reps)?$/i.test(line)) return void (open(line).scheme = true);
      // Frase com ponto final é observação, mesmo começando com número.
      if (/\.$/.test(line) && !/^\*|\.\.\.$/.test(line)) return void out[out.groups.length ? "notes" : "intro"].push(line);
      var mov = movement(line);
      if (!mov && group && group.scheme && !/^[(*]|[.:]$/.test(line)) {
        var load = line.match(/^(.+?)\s*(?:\((.+)\)|\|\s*(.+))$/);
        mov = { qty: "", name: load ? load[1] : line, detail: load ? load[2] || load[3] : "" };
      }
      if (mov) return void (group || open()).items.push(mov);
      if (/^\(.*\)$/.test(line)) {
        if (last()) under(line.slice(1, -1));
        else (group || open()).notes.push(line.slice(1, -1));
        return;
      }
      if (/(:|\.\.\.|…)$/.test(line) || /^(bloco|parte|round|part|block)\s+\w+$/i.test(line))
        return void open(line.replace(/:$/, ""));
      if (!out.title && !out.groups.length && out.kind !== "warmup") return void (out.title = line);
      if (last()) return void under(line);
      line.split(/\s+·\s+/).forEach(function (piece) {
        var k = piece.match(/^(score)\s+is\s+(.+)$/i);
        if (k) out.kpis.push({ title: k[1], value: k[2] });
        else if (group) group.notes.push(piece);
        else out.intro.push(piece);
      });
    });
    // Sem movimentos, a observação é o próprio conteúdo da tela.
    if (!out.groups.length) out.notes = out.intro.splice(0).concat(out.notes);
    // Sequência com um movimento só: a sequência vira a etiqueta dele.
    out.groups.forEach(function (g) {
      if (g.scheme && g.items.length === 1 && !g.items[0].qty) {
        g.items[0].qty = g.title;
        g.title = "";
      }
      delete g.scheme;
    });
    // Movimentos soltos, separados só por linhas em branco, são um bloco só.
    out.groups = out.groups.reduce(function (all, g) {
      var prev = all[all.length - 1];
      if (prev && !g.title && !prev.title && g.items.length === 1 && prev.single) prev.items = prev.items.concat(g.items);
      else { all.push(g); if (g.items.length === 1) Object.defineProperty(g, "single", { value: true }); }
      return all;
    }, []);
  }
  function parseAdaptations(lines, out) {
    var current = null;
    function add(name) {
      var cut = name.replace(/:$/, "").match(/^(.+?)(?:\s+[—–|]\s+(.+)|\s+\((.+)\))?$/), extra = cut[2] || cut[3];
      current = { name: cut[1], values: {}, notes: extra ? [extra] : [] };
      out.movements.push(current);
    }
    lines.filter(Boolean).forEach(function (raw) {
      var line = raw.replace(/^[-•–]\s+/, "");
      var chunks = line.split(/\s*\|\s*(?=(?:RX\+?|INT|SC|INI)\s*[:/])/i);
      var hits = chunks.map(function (c) {
        return c.match(/^((?:RX\+?|INT|SC|INI)(?:\s*\/\s*(?:RX\+?|INT|SC|INI))*)\s*:\s*(.+)$/i);
      });
      if (hits.every(Boolean)) {
        if (!current) add("");
        hits.forEach(function (h) {
          h[1].split("/").forEach(function (c) { current.values[c.trim().toUpperCase()] = h[2]; });
        });
        return;
      }
      var numbered = line.match(/^\d+[.)]\s+(.+)$/);
      var filled = current && Object.keys(current.values).length;
      if (numbered) add(numbered[1]);
      else if (current && !filled) current.notes.push(line);
      else if (!/[.!]$/.test(line)) add(line);
      else if (current && !/^tod[ao]s\b/i.test(line)) current.notes.push(line);
      else out.notes.push(line);
    });
    out.movements = out.movements.filter(function (m) {
      if (Object.keys(m.values).length) return true;
      out.notes = out.notes.concat(m.name, m.notes);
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
      if (!line) return void (current && current.lines.push(""));
      var head = sectionOf(line);
      if (head) return void found.push((current = { kind: head[0], label: head[0] === "accessory" ? line.replace(/:$/, "") : head[1], lines: [] }));
      // "Wod: ..." com conteúdo na mesma linha
      var inline = line.match(/^([^:]{3,20}):\s*(.+)$/);
      var h2 = inline && sectionOf(inline[1]);
      if (h2) return void found.push((current = { kind: h2[0], label: h2[1], lines: [inline[2]] }));
      // "CROSSFIT | ..." depois de outra seção começa o WOD, mesmo sem a linha "Wod".
      if (current && current.kind !== "wod" && /^(crossfit|hybrid run|hyrox)\s*(\||$)/i.test(line)) current = null;
      if (!current) found.push((current = { kind: "wod", label: "WOD", lines: [] }));
      current.lines.push(line);
    });
    var sections = found.filter(function (s) { return s.lines.some(Boolean); }).map(function (s) {
      var out = { kind: s.kind, label: s.label, title: "", formats: [], groups: [], kpis: [], intro: [], notes: [], movements: [], categories: [] };
      if (s.kind === "adaptations") parseAdaptations(s.lines, out);
      else if (s.kind === "rules") out.notes = s.lines.filter(Boolean).map(function (l) { return l.replace(/^(?:[-•–]|\d+[.)])\s+/, ""); });
      else parseProgram(s.lines, out);
      return out;
    });
    var wod = sections.filter(function (s) { return s.mode; })[0];
    return { mode: wod ? wod.mode : "crossfit", modeLabel: wod ? wod.modeLabel : "CrossFit", sections: sections };
  }
  root.LeitorTreino = { parse: parse, CATS: CATS };
})(typeof window !== "undefined" ? window : globalThis);
