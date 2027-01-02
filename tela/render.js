/* Monta as telas de um treino em texto. Quando não cabe, divide em mais telas;
   a letra só tem tamanhos fixos e nunca fica menor que o último. */
(function (root) {
  "use strict";
  var L = root.LeitorTreino, area;
  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function each(list, fn) { return list.map(fn).join(""); }
  function chunk(list, n) {
    var out = [], size = Math.ceil(list.length / n);
    for (var i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
    return out;
  }
  // Marca cargas e "Sync N" sozinho; *entre asteriscos* marca o que o coach quiser.
  function mark(text) {
    return esc(text).replace(/(\d) (?=[A-Za-zÀ-ú])/g, "$1\u00a0").replace(/\*(\S(?:[^*]*\S)?)\*|(\d+(?:[.,]\d+)?(?:\/\d+(?:[.,]\d+)?)?\s?(?:kg|lb)\b|\bSync \d+)/gi, function (all, own, auto) {
      return "<mark>" + (own || auto) + "</mark>";
    }).replace(/\((<mark>[^<]*<\/mark>)\)| \| (?=<mark>)/g, function (all, only) { return only || " "; });
  }
  // Título à esquerda e formato (AMRAP, FOR TIME…) grande à direita.
  function head(text, s) { return '<div class="head">' + (text ? title(text) : "") + formats(s) + "</div>" +
    each(s.intro, function (x) { return '<p class="intro">' + mark(x) + "</p>"; }); }
  function title(text) { return "<h2>" + esc(text) + "</h2>"; }
  function band(text, cls) { return '<span class="band ' + (cls || "") + '"><span>' + esc(text) + "</span></span>"; }
  function item(m) {
    var long = m.detail.length > 22, sub = (long ? [m.detail] : []).concat(m.sub || []);
    return '<li class="move">' + (m.index ? '<i class="index">' + esc(m.index) + ".</i>" : "") +
       (m.qty ? '<b class="qty"><span>' + esc(m.qty.replace(/^max$/i, "MAX")) + "</span></b>" : "") + '<span class="name">' + mark(m.name) +
      (m.detail && !long ? " <mark>" + esc(m.detail) + "</mark>" : "") +
      each(sub, function (x) { return ' <small>' + mark(x) + "</small>"; }) + "</span></li>";
  }
  function group(g) {
    return '<section class="group' + (g.title ? " framed" : "") + (g.items.length < 2 ? " slim" : "") + '">' +
      (g.title ? "<h3>" + band(g.title) + "</h3>" : "") +
      each(g.notes, function (n) { return '<p class="hint">' + esc(n) + "</p>"; }) +
      (g.items.length ? '<ul class="moves">' + each(g.items, item) + "</ul>" : "") + "</section>";
  }
  function kpis(s) {
    return s.kpis.length ? '<div class="kpis">' + each(s.kpis, function (k) {
      return '<div class="kpi' + (k.value.length > 34 ? " long" : "") + '">' + band(k.title, "white") + " <strong>" + mark(k.value) + "</strong></div>";
    }) + "</div>" : "";
  }
  function formats(s) {
    return s.formats.length ? '<p class="format">' + each(s.formats, function (f) {
      return band(f, /team|partner/i.test(f) ? "white" : "") + " ";
    }) + "</p>" : "";
  }
  function notes(s) {
    return s.notes.length ? '<div class="notes">' + each(s.notes, function (n) { return "<p>" + mark(n) + "</p>"; }) + "</div>" : "";
  }
  function callout(s) {
    return s.notes.length ? '<div class="callout">' + each(s.notes, function (x) { return "<p>" + mark(x) + "</p>"; }) + "</div>" : "";
  }
  // Movimentos nas linhas e categorias nas colunas: cabe mais que os quadros.
  function table(s) {
    return '<div class="grid"><table><thead><tr><th></th>' + each(s.categories, function (c) {
      return '<th><b class="cat"><span>' + esc(c) + "</span></b></th>";
    }) + "</tr></thead><tbody>" + each(s.movements, function (m) {
      return '<tr><th scope="row">' + esc(m.name) + each(m.notes, function (x) { return " <small>" + mark(x) + "</small>"; }) + "</th>" +
        each(s.categories, function (c) { return "<td>" + mark(m.values[c] || "").replace(/(\d+(?:-\d+)+)\u00a0?/g, '<span class="nb">$1</span> ') + "</td>"; }) + "</tr>";
    }) + "</tbody></table></div>";
  }
  // Cada seção sabe se desenhar em n telas.
  var draw = {
    warmup: function (s, n) {
      return chunk(s.groups, n).map(function (gs, i, all) {
        return head(s.label, s) + '<div class="columns">' + each(gs, group) + "</div>" +
          (i === all.length - 1 ? notes(s) + kpis(s) : "");
      });
    },
    wod: function (s, n, cols) {
      var sets = s.groups.length ? chunk(s.groups, n) : [[]];
      return sets.map(function (gs, i, all) {
        var last = i === all.length - 1, wod = s.kind === "wod";
        return head(wod ? s.title || s.label : s.label, s) +
          (!wod && s.title ? '<p class="main">' + mark(s.title) + "</p>" : "") +
          '<div class="stack cols' + cols + (gs.length > 1 ? " many" : "") + (gs.length === 3 && gs[1].items.length < 2 && gs[2].items.length > 1 ? " narrow-mid" : "") + '">' + each(gs, group) + (last ? notes(s) : "") + "</div>" +
          (last ? kpis(s) : "");
      });
    },
    rules: function (s, n) {
      var count = 0;
      return chunk(s.notes, n).map(function (ns) {
        return title("Regras") + '<ol class="rules">' + each(ns, function (r) {
          return '<li><b class="qty"><span>' + ++count + "</span></b><span>" + mark(r).replace(/^([^:<]{2,45}:)/, "<strong>$1</strong>") + "</span></li>";
        }) + "</ol>";
      });
    },
    adaptations: function (s, n, rowCount) {
      if (!rowCount) return [title("Adaptações") + table(s) + callout(s)];
      var sets = s.movements.length ? chunk(s.movements, n) : [[]];
      return sets.map(function (ms, i, all) {
        return title("Adaptações") + '<div class="cards rows' + rowCount + '">' + each(chunk(ms, rowCount), function (row) { return '<div class="row">' + each(row, function (m) {
          var rows = s.categories.filter(function (c) { return m.values[c]; });
          var short = rows.every(function (c) { return m.values[c].length < 14; });
          return '<section class="card' + (short ? " short" : rows.every(function (c) { return m.values[c].length < 21; }) ? " mid" : "") + '"><h3>' + band(m.name) + "</h3>" +
            each(m.notes, function (x) { return '<p class="hint">' + mark(x) + "</p>"; }) + "<ul>" + each(rows, function (c) {
            return '<li><b class="cat"><span>' + esc(c) + "</span></b><span>" + (short ? esc : mark)(m.values[c]) + "</span></li>";
          }) + "</ul></section>";
        }) + "</div>"; }) + "</div>" + (i === all.length - 1 ? callout(s) : "");
      });
    },
  };
  draw.accessory = draw.skill = draw.wod;

  function units(s) {
    return s.kind === "rules" ? s.notes.length : s.kind === "adaptations" ? s.movements.length : s.groups.length;
  }
  function put(page) {
    area.className = "area kind-" + page.kind + " size-" + page.size;
    area.innerHTML = page.html;
  }
  // Compara a posição real dos blocos; scrollHeight acusaria falso estouro
  // porque as letras passam um pouco da entrelinha apertada.
  function overflows() {
    // Letra inclinada passa um pouco da própria caixa; a folga cobre só isso.
    var slack = 1.5 * parseFloat(getComputedStyle(area).fontSize);
    var wide = [].some.call(area.querySelectorAll(".head,h2,h3,.grid td,.grid th,.main,.format,.group,.name,.rules li,.card,.card li,.card li>span,.moves,.kpis,.kpi"), function (el) {
      return el.scrollWidth > el.clientWidth + slack;
    });
    if (wide) return true;
    var pad = parseFloat(getComputedStyle(area).paddingBottom) / 2;
    return [area].concat([].slice.call(area.querySelectorAll(".grid,.stack,.stack .group,.stack .moves,.columns .group,.columns .moves,.rules,.cards,.card,.card ul"))).some(function (box) {
      var r = box.getBoundingClientRect(), limit = box === area ? r.bottom - pad : r.bottom + 1;
      return [].some.call(box.children, function (el) {
        var c = el.getBoundingClientRect();
        return el.tagName !== "H3" && (c.bottom > limit || c.top < r.top - 1);
      });
    });
  }
  // Um grupo grande demais para uma tela vira dois, com o mesmo título.
  function splitGroups(s) {
    var copy = JSON.parse(JSON.stringify(s)), done = false;
    copy.groups = [].concat.apply([], copy.groups.map(function (g) {
      if (g.items.length < 4) return [g];
      done = true;
      return chunk(g.items, 2).map(function (it) { return { title: g.title, notes: g.notes, items: it }; });
    }));
    return done ? copy : null;
  }
  function fit(s) {
    var program = draw[s.kind] === draw.wod, max = Math.max(1, units(s)), best = null;
    // Letra grande antes da menor; uma coluna antes de duas.
    var tries = program ? [["g", 1], ["g", 2], ["m", 1], ["m", 2], ["m", 3]] : [["g", 1], ["m", 1]];
    // Adaptações ficam numa tela só: quadros em até três fileiras e um terceiro
    // tamanho de letra, só delas; se nem assim, uma tabela. Outra tela é exceção.
    if (s.kind === "adaptations") tries = [["g", 1], ["g", 2], ["m", 1], ["m", 2], ["m", 3], ["p", 1], ["p", 2], ["p", 3], ["g", 0], ["m", 0], ["p", 0]];
    var from = s.kind === "warmup" ? Math.ceil(max / 2) : 1;
    for (var n = Math.max(1, from); n <= max; n++)
      for (var z = 0; z < tries.length; z++) {
        // Três colunas e tabela servem para manter tudo em uma tela só.
        if ((!tries[z][1] || (program && tries[z][1] === 3)) && (n > 1 || max < 3)) continue;
        // Mais de três quadros lado a lado deixa a leitura apertada.
        if (s.kind === "adaptations" && tries[z][1] && (Math.ceil(max / n / tries[z][1]) > 3 || tries[z][1] > Math.max(1, Math.ceil(max / n)))) continue;
        best = draw[s.kind](s, n, tries[z][1]).map(function (html) { return { kind: s.kind, label: s.label, size: tries[z][0], html: html }; });
        if (best.every(function (p) { put(p); return !overflows(); })) return best;
      }
    var smaller = s.groups.length && splitGroups(s);
    if (smaller) return fit(smaller);
    best.forEach(function (p) { p.tight = true; });
    return best;
  }
  // O elemento precisa estar na página, com tamanho e dentro de um .tela.
  function paginate(target, workout) {
    area = target;
    var pages = [].concat.apply([], workout.sections.map(function (s) {
      var made = fit(s);
      made.forEach(function (p, i) { if (made.length > 1) p.label += " " + (i + 1) + "/" + made.length; });
      return made;
    }));
    return pages;
  }
  function show(target, page) {
    area = target;
    put(page);
  }
  // Define --u para o tamanho real do .tela.
  function scale(tela) {
    var u = Math.min(tela.clientWidth / 192, tela.clientHeight / 97.6);
    tela.style.setProperty("--u", u + "px");
    return u;
  }
  function ready() {
    return document.fonts && document.fonts.load
      ? Promise.all(["20px Anton", "600 20px Fira Sans Condensed", "800 20px Fira Sans Condensed"].map(function (f) { return document.fonts.load(f); })).catch(function () {})
      : Promise.resolve();
  }
  root.MansoesTela = { parse: L.parse, paginate: paginate, show: show, scale: scale, ready: ready };
})(window);
