/* Página de teste: escolhe o treino, edita o texto e navega. O desenho das
   telas é o mesmo da TV (../tela/render.js). */
(function () {
  "use strict";
  var T = window.MansoesTela, $ = function (id) { return document.getElementById(id); };
  var stage = $("stage"), area = $("area"), source = $("source");
  var KEY = "mansoes-prototipo-texto-v3-", original = "", pages = [], at = 0, list = [], chosen = 0;

  function build() {
    var workout = T.parse(source.value);
    stage.className = "stage tela " + workout.mode;
    $("mode").textContent = workout.modeLabel;
    pages = T.paginate(area, workout);
    $("warning").textContent = pages.some(function (p) { return p.tight; })
      ? "Uma linha é longa demais para a TV. Encurte ou quebre em duas." : "";
    show(at);
  }
  function show(i) {
    at = Math.max(0, Math.min(pages.length - 1, i));
    if (!pages.length) {
      area.className = "area";
      area.innerHTML = '<p class="hint">Cole um treino para ver as telas.</p>';
    } else T.show(area, pages[at]);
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
    var u = Math.min(w / 192, h / 108) + "px";
    document.documentElement.style.fontSize = u;
    stage.style.setProperty("--u", u);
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
    try { localStorage.setItem(KEY + list[chosen][0], source.value); } catch (e) { /* sem armazenamento */ }
    clearTimeout(timer);
    timer = setTimeout(build, 200);
  });
  $("restore").addEventListener("click", function () {
    source.value = original;
    try { localStorage.removeItem(KEY + list[chosen][0]); } catch (e) { /* sem armazenamento */ }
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
    else if (e.key === "ArrowUp" || e.key === "Up" || k === 38) { open(chosen - 1); e.preventDefault(); }
    else if (e.key === "ArrowDown" || e.key === "Down" || k === 40) { open(chosen + 1); e.preventDefault(); }
  });
  window.addEventListener("resize", resize);
  clock();
  setInterval(clock, 15000);

  $("other").addEventListener("click", function () { open(chosen + 1); });
  function open(i) {
    chosen = (i + list.length) % list.length;
    var entry = list[chosen], id = entry[0];
    return get("./treinos/" + id + ".txt").then(function (r) { return r.text(); }).then(function (text) {
      if (list[chosen][0] !== id) return; // já trocou de novo
      original = text.trim();
      var saved = null;
      try { saved = localStorage.getItem(KEY + id); } catch (e) { /* sem armazenamento */ }
      source.value = saved || original;
      $("workout").textContent = entry[1];
      at = 0;
      resize();
      try { history.replaceState(null, "", "#" + id); } catch (e) { /* só o endereço não muda */ }
    }).catch(function () { $("workout").textContent = "Não foi possível abrir " + entry[1]; });
  }
  function get(url) {
    return fetch(url, { cache: "no-store" }).then(function (r) { if (!r.ok) throw Error(r.status); return r; });
  }
  T.ready().then(function () { return get("./treinos/index.json"); }).then(function (r) { return r.json(); }).then(function (all) {
    list = all;
    var ids = list.map(function (w) { return w[0]; });
    return open(Math.max(0, ids.indexOf(location.hash.slice(1))));
  }).catch(function () { area.innerHTML = '<p class="hint">Não foi possível carregar os treinos.</p>'; })
    .then(function () { document.body.classList.add("ready"); });
})();
