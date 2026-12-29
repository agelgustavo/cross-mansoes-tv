/* Monta as telas da TV. Quando não cabe, divide em mais telas; a letra só tem
   dois tamanhos e nunca fica menor que o segundo. */
(function () {
  "use strict";
  var L = window.LeitorTreino, $ = function (id) { return document.getElementById(id); };
  var stage = $("stage"), area = $("area"), source = $("source");
  var KEY = "mansoes-prototipo-texto-v1", original = "", pages = [], at = 0;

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
  function item(m) {
    return '<li class="move"><b class="qty">' + esc(m.qty) + '</b><span class="name">' + esc(m.name) +
      (m.detail ? ' <em>' + esc(m.detail) + "</em>" : "") + "</span></li>";
  }
  function group(g) {
    return '<section class="group">' +
      (g.title ? '<h3>' + esc(g.title) + "</h3>" : "") +
      each(g.notes, function (n) { return '<p class="hint">' + esc(n) + "</p>"; }) +
      (g.items.length ? '<ul class="moves">' + each(g.items, item) + "</ul>" : "") + "</section>";
  }
  function kpis(s) {
    return s.kpis.length ? '<div class="kpis">' + each(s.kpis, function (k) {
      return '<div class="kpi"><span>' + esc(k.title) + "</span><strong>" + esc(k.value) + "</strong></div>";
    }) + "</div>" : "";
  }
  function formats(s) {
    return s.formats.length ? '<p class="format">' + each(s.formats, function (f) { return "<span>" + esc(f) + "</span>"; }) + "</p>" : "";
  }
  function notes(s) {
    return s.notes.length ? '<div class="notes">' + each(s.notes, function (n) { return "<p>" + esc(n) + "</p>"; }) + "</div>" : "";
  }

  // Cada seção sabe se desenhar em n telas.
  var draw = {
    warmup: function (s, n) {
      return chunk(s.groups, n).map(function (gs, i, all) {
        var last = i === all.length - 1;
        return formats(s) + '<div class="columns cols-' + Math.min(gs.length, 3) + '">' + each(gs, group) + "</div>" +
          (last ? notes(s) + kpis(s) : "");
      });
    },
    wod: function (s, n) {
      var sets = s.groups.length ? chunk(s.groups, n) : [[]];
      return sets.map(function (gs, i, all) {
        var last = i === all.length - 1;
        return '<div class="art"></div><div class="lead">' +
          (s.title ? "<h2>" + esc(s.title) + "</h2>" : "") + formats(s) +
          '<div class="stack">' + each(gs, group) + (last ? notes(s) : "") + "</div>" + (last ? kpis(s) : "") + "</div>";
      });
    },
    rules: function (s, n) {
      return chunk(s.notes, n).map(function (ns) {
        return "<h2>Regras</h2><ul class=\"rules\">" + each(ns, function (r) { return "<li>" + esc(r) + "</li>"; }) + "</ul>";
      });
    },
    adaptations: function (s, n) {
      var sets = s.movements.length ? chunk(s.movements, n) : [[]];
      return sets.map(function (ms, i, all) {
        return "<h2>Adaptações</h2>" + (ms.length ? '<table class="adapt"><thead><tr><td></td>' +
          each(ms, function (m) { return '<th scope="col">' + esc(m.name) + "</th>"; }) + "</tr></thead><tbody>" +
          each(s.categories, function (c) {
            return '<tr><th scope="row">' + esc(c) + "</th>" +
              each(ms, function (m) {
                var v = m.values[c] || "–";
                return "<td" + (v.length < 14 ? ' class="short"' : "") + ">" + esc(v) + "</td>";
              }) + "</tr>";
          }) + "</tbody></table>" : "") + (i === all.length - 1 ? notes(s) : "");
      });
    },
  };
  draw.skill = draw.accessory = draw.wod;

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
    if (area.scrollWidth > area.clientWidth + 1) return true;
    var wide = [].some.call(area.querySelectorAll(".lead,.group,.name,.rules li,.adapt td,.adapt th,.kpi"), function (el) {
      return el.scrollWidth > el.clientWidth + 1;
    });
    if (wide) return true;
    var pad = parseFloat(getComputedStyle(area).paddingBottom) / 2;
    return [area].concat([].slice.call(area.querySelectorAll(".lead,.stack,.columns .group,.columns .moves,.rules"))).some(function (box) {
      var r = box.getBoundingClientRect(), limit = box === area ? r.bottom - pad : r.bottom + 1;
      return [].some.call(box.children, function (el) {
        var c = el.getBoundingClientRect();
        return el.className !== "art" && (c.bottom > limit || c.top < r.top - 1);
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
      ? Promise.all(["600 20px Barlow Condensed", "700 20px Barlow Condensed", "italic 800 20px Barlow Condensed"].map(function (f) { return document.fonts.load(f); }))
      : Promise.resolve();
    fonts.catch(function () {}).then(function () { resize(); document.body.classList.add("ready"); });
  }
  fetch("./treino.txt", { cache: "no-store" })
    .then(function (r) { if (!r.ok) throw Error(r.status); return r.text(); })
    .then(start, function () { start("WOD:\nNão foi possível carregar o treino."); });
})();
