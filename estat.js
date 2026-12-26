// Contagem anónima. Só funciona depois de preencher estatisticasUrl no apps.json.
(function () {
  "use strict";
  var base = "", fila = [], pronto = false;
  function enviar(tipo, app) {
    if (!pronto) return fila.push([tipo, app]);
    if (!base || !navigator.sendBeacon) return;
    var marca = "esse-" + tipo + "-" + app;
    try { if (sessionStorage.getItem(marca)) return; sessionStorage.setItem(marca, "1"); } catch (e) {}
    navigator.sendBeacon(base + "/evento", JSON.stringify({ tipo: tipo, app: app }));
  }
  window.contarEvento = enviar;
  fetch("apps.json", { cache: "no-cache" }).then(function (r) { return r.json(); }).then(function (d) {
    base = d.estatisticasUrl || ""; pronto = true;
    fila.splice(0).forEach(function (f) { enviar(f[0], f[1]); });
  }).catch(function () {});
  enviar("visita", /loja\.html$/.test(location.pathname) ? "loja" : "site");
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a");
    if (!a) return;
    var cartao = a.closest(".app");
    if (cartao && a.classList.contains("btn")) enviar("clique_download", cartao.dataset.id);
    else if (a.href.indexOf("https://wa.me/") === 0) enviar("contacto", "whatsapp");
  }, true);
})();
