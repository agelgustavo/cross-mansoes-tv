/* Monta as telas da TV. Quando não cabe, divide em mais telas; a letra só tem
   dois tamanhos e nunca fica menor que o segundo. */
(function () {
  "use strict";
  var L = window.LeitorTreino, $ = function (id) { return document.getElementById(id); };
  var stage = $("stage"), area = $("area"), source = $("source");
  var KEY = "mansoes-prototipo-texto-v2", original = "", pages = [], at = 0;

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
  // Pictogramas simples, só para dizer do que é cada quadro.
  var ICON = {
    clock: '<circle cx="24" cy="28" r="16"/><path d="M24 28V18M24 28l7 5M19 4h10M24 4v8M37 12l4 4"/>',
    bar: '<path d="M2 24h44M10 11v26M16 7v34M32 7v34M38 11v26"/>',
    team: '<circle cx="15" cy="13" r="6"/><circle cx="33" cy="13" r="6"/><path d="M4 42V32c0-6 4-9 11-9s9 3 9 9v10M24 32c0-6 3-9 9-9s11 3 11 9v10"/>',
    score: '<path d="M14 5h20v14a10 10 0 0 1-20 0zM14 9H5v4c0 6 4 9 9 9M34 9h9v4c0 6-4 9-9 9M24 29v9M14 43h20"/>',
    alert: '<path d="M24 5 45 42H3zM24 18v12M24 35v2"/>',
  };
  function icon(name) {
    return '<svg class="icon" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="square" aria-hidden="true">' + ICON[name] + "</svg>";
  }
  function title(text, cls) { return '<h2 class="' + (cls || "") + '"><span class="worn">' + esc(text) + "</span></h2>"; }
  function band(text, cls) { return '<span class="band ' + (cls || "") + '"><span>' + esc(text) + "</span></span>"; }
  function item(m) {
    return '<li class="move"><b class="qty"><span>' + esc(m.qty) + '</span></b><span class="name">' + esc(m.name) +
      (m.detail ? ' <em>' + esc(m.detail) + "</em>" : "") + "</span></li>";
  }
  function group(g) {
    return '<section class="group' + (g.title ? " framed" : "") + '">' +
      (g.title ? "<h3>" + band(g.title) + "</h3>" : "") +
      each(g.notes, function (n) { return '<p class="hint">' + esc(n) + "</p>"; }) +
      (g.items.length ? '<ul class="moves">' + each(g.items, item) + "</ul>" : "") + "</section>";
  }
  function kpis(s) {
    return s.kpis.length ? '<div class="kpis">' + each(s.kpis, function (k) {
      return '<div class="kpi">' + icon(/score/i.test(k.title) ? "score" : "clock") + "<span>" + esc(k.title) + ":</span> <strong>" + esc(k.value) + "</strong></div>";
    }) + "</div>" : "";
  }
  function formats(s) {
    return s.formats.length ? '<p class="format">' + each(s.formats, function (f) {
      var team = /team|partner/i.test(f);
      return '<span class="fmt ' + (team ? "team" : "") + '">' + icon(team ? "team" : "clock") + "<span>" + esc(f) + "</span></span>";
    }) + "</p>" : "";
  }
  function notes(s) {
    return s.notes.length ? '<div class="notes">' + each(s.notes, function (n) { return "<p>" + esc(n) + "</p>"; }) + "</div>" : "";
  }
  // Título longo quebra em duas linhas equilibradas.
  function balanced(text) {
    if (text.length < 16) return title(text);
    var words = text.split(" "), cut = 1, gap = 1e9;
    for (var i = 1; i < words.length; i++) {
      var d = Math.abs(words.slice(0, i).join(" ").length - words.slice(i).join(" ").length);
      if (d < gap) { gap = d; cut = i; }
    }
    return '<h2><span class="worn">' + esc(words.slice(0, cut).join(" ")) + ' <br>' + esc(words.slice(cut).join(" ")) + "</span></h2>";
  }

  // Cada seção sabe se desenhar em n telas.
  var draw = {
    warmup: function (s, n) {
      return chunk(s.groups, n).map(function (gs, i, all) {
        return title("Aquecimento") + formats(s) + '<div class="columns">' + each(gs, group) + "</div>" +
          (i === all.length - 1 ? notes(s) + kpis(s) : "");
      });
    },
    skill: function (s, n) {
      var sets = s.groups.length ? chunk(s.groups, n) : [[]];
      return sets.map(function (gs, i, all) {
        var last = i === all.length - 1;
        return '<p class="tag">' + band(s.label, "white") + "</p>" + (s.title ? balanced(s.title) : "") + formats(s) +
          '<div class="stack">' + each(gs, group) + (last ? notes(s) : "") + "</div>" + (last ? kpis(s) : "");
      });
    },
    wod: function (s, n) {
      var sets = s.groups.length ? chunk(s.groups, n) : [[]];
      return sets.map(function (gs, i, all) {
        var last = i === all.length - 1;
        return (s.title ? title(s.title) : "") + formats(s) +
          '<div class="stack">' + each(gs, group) + (last ? notes(s) : "") + "</div>" + (last ? kpis(s) : "");
      });
    },
    rules: function (s, n) {
      var count = 0;
      return chunk(s.notes, n).map(function (ns) {
        return title("Regras") + '<ol class="rules">' + each(ns, function (r) {
          return '<li><b class="qty"><span>' + ++count + "</span></b><span>" + esc(r) + "</span></li>";
        }) + "</ol>";
      });
    },
    adaptations: function (s, n) {
      var sets = s.movements.length ? chunk(s.movements, n) : [[]];
      return sets.map(function (ms, i, all) {
        return title("Adaptações") + '<div class="cards">' + each(ms, function (m) {
          var rows = s.categories.filter(function (c) { return m.values[c]; });
          var short = rows.every(function (c) { return m.values[c].length < 14; });
          return '<section class="card' + (short ? " short" : "") + '"><h3>' + band(m.name) + "</h3><ul>" + each(rows, function (c) {
            return '<li><b class="cat"><span>' + esc(c) + "</span></b><span>" + esc(m.values[c]) + "</span></li>";
          }) + "</ul></section>";
        }) + "</div>" + (i === all.length - 1 && s.notes.length
          ? '<div class="callout">' + icon("alert") + "<div>" + each(s.notes, function (x) { return "<p>" + esc(x) + "</p>"; }) + "</div></div>" : "");
      });
    },
  };
  draw.accessory = draw.skill;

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
    var slack = 1.5 * parseFloat(getComputedStyle(document.documentElement).fontSize);
    var wide = [].some.call(area.querySelectorAll("h2,h3,.format,.group,.name,.rules li,.card,.card li,.kpis,.kpi"), function (el) {
      return el.scrollWidth > el.clientWidth + slack;
    });
    if (wide) return true;
    var pad = parseFloat(getComputedStyle(area).paddingBottom) / 2;
    return [area].concat([].slice.call(area.querySelectorAll(".stack,.columns .group,.columns .moves,.rules,.card,.card ul"))).some(function (box) {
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
    var max = Math.max(1, units(s)), sizes = ["g", "m"], best = null;
    for (var n = 1; n <= max; n++)
      for (var z = 0; z < sizes.length; z++) {
        best = draw[s.kind](s, n).map(function (html) { return { kind: s.kind, label: s.label, size: sizes[z], html: html }; });
        if (best.every(function (p) { put(p); return !overflows(); })) return best;
      }
    var smaller = s.groups.length && splitGroups(s);
    if (smaller) return fit(smaller);
    best.forEach(function (p) { p.tight = true; });
    return best;
  }
  function build() {
    var workout = L.parse(source.value);
    stage.className = "stage " + workout.mode;
    $("mode").textContent = workout.modeLabel;
    pages = [].concat.apply([], workout.sections.map(function (s) {
      var made = fit(s);
      made.forEach(function (p, i) { if (made.length > 1) p.label += " " + (i + 1) + "/" + made.length; });
      return made;
    }));
    $("warning").textContent = pages.some(function (p) { return p.tight; })
      ? "Uma linha é longa demais para a TV. Encurte ou quebre em duas." : "";
    show(at);
  }
  function show(i) {
    at = Math.max(0, Math.min(pages.length - 1, i));
    if (!pages.length) {
      area.className = "area";
      area.innerHTML = '<p class="hint">Cole um treino para ver as telas.</p>';
    } else put(pages[at]);
    $("count").textContent = pages.length ? at + 1 + " / " + pages.length : "0 / 0";
    $("label").textContent = pages.length ? pages[at].label : "";
    $("prev").disabled = at <= 0;
    $("next").disabled = at >= pages.length - 1;
  }
  function resize() {
    var box = $("frame"), w = box.clientWidth, h = box.clientHeight;
    var editing = document.body.classList.contains("editing");
    if (editing || h > w) { h = Math.min(h, w * 9 / 16); w = Math.min(w, h * 16 / 9); }
    stage.style.width = w + "px";
    stage.style.height = h + "px";
    document.documentElement.style.fontSize = Math.min(w / 192, h / 108) + "px";
    build();
  }
  function edit(on) {
    document.body.classList.toggle("editing", on);
    $("edit").textContent = on ? "Tela cheia" : "Editar texto";
    resize();
    if (on) source.focus();
  }
  function clock() {
    var now = new Date(), zone = "America/Sao_Paulo";
    $("clock").textContent = now.toLocaleTimeString("pt-BR", { timeZone: zone, hour: "2-digit", minute: "2-digit" });
    $("date").textContent = now.toLocaleDateString("pt-BR", { timeZone: zone, weekday: "long", day: "2-digit", month: "2-digit", year: "numeric" });
  }

  var timer;
  source.addEventListener("input", function () {
    try { localStorage.setItem(KEY, source.value); } catch (e) { /* sem armazenamento */ }
    clearTimeout(timer);
    timer = setTimeout(build, 200);
  });
  $("restore").addEventListener("click", function () {
    source.value = original;
    try { localStorage.removeItem(KEY); } catch (e) { /* sem armazenamento */ }
    build();
  });
  $("prev").addEventListener("click", function () { show(at - 1); });
  $("next").addEventListener("click", function () { show(at + 1); });
  $("edit").addEventListener("click", function () { edit(!document.body.classList.contains("editing")); });
  window.addEventListener("keydown", function (e) {
    if (e.target === source) return;
    var k = e.keyCode;
    if (e.key === "ArrowRight" || e.key === "Right" || k === 39) { show(at + 1); e.preventDefault(); }
    else if (e.key === "ArrowLeft" || e.key === "Left" || k === 37) { show(at - 1); e.preventDefault(); }
  });
  window.addEventListener("resize", resize);
  clock();
  setInterval(clock, 15000);

  function start(text) {
    original = text.trim();
    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) { /* sem armazenamento */ }
    source.value = saved || original;
    var fonts = document.fonts && document.fonts.load
      ? Promise.all(["20px Anton", "600 20px Fira Sans Condensed", "800 20px Fira Sans Condensed"].map(function (f) { return document.fonts.load(f); }))
      : Promise.resolve();
    fonts.catch(function () {}).then(function () { resize(); document.body.classList.add("ready"); });
  }
  fetch("./treino.txt", { cache: "no-store" })
    .then(function (r) { if (!r.ok) throw Error(r.status); return r.text(); })
    .then(start, function () { start("WOD:\nNão foi possível carregar o treino."); });
})();
