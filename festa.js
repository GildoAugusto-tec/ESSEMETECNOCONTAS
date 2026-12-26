// Enfeites: faixa "Nova Era" (permanente) e festa de 2027 (desaparece a 1 de Fevereiro de 2027).
(function () {
  "use strict";
  var FIM_FESTA = Date.parse("2027-02-01T00:00:00+01:00");
  var VIRADA = Date.parse("2027-01-01T00:00:00+01:00"); // hora de Angola
  var naLoja = /loja\.html$/.test(location.pathname);
  var calmo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var css = document.createElement("style");
  css.textContent =
    ".era{position:relative;overflow:hidden;text-align:center;padding:18px 14px;color:#fff;background:linear-gradient(120deg,#1d0f3a,#3E246C 50%,#1d0f3a);border-top:3px solid #D7A53F;border-bottom:3px solid #D7A53F}" +
    ".era:after{content:'';position:absolute;top:0;bottom:0;width:30%;left:-40%;background:linear-gradient(100deg,transparent,#ffe9a855,transparent);animation:brilho 4s ease-in-out infinite}" +
    "@keyframes brilho{60%,100%{left:130%}}" +
    ".era-titulo{font-family:Georgia,'Times New Roman',serif;font-size:clamp(1.5rem,7vw,2.4rem);letter-spacing:.14em;color:#f2cf77;margin:0;font-weight:700}" +
    ".era-ornamento{color:#D7A53F;letter-spacing:.5em;font-size:.8rem}" +
    ".era p{margin:6px 0 0;font-size:.95rem}" +
    ".era a{display:inline-block;position:relative;z-index:1;margin-top:10px;background:#D7A53F;color:#241246;font-weight:700;padding:8px 20px;border-radius:30px;text-decoration:none}" +
    ".ano{text-align:center;padding:14px;background:#120a26;color:#fff}" +
    ".luzes{display:flex;justify-content:space-around;border-top:2px solid #ffffff33;margin:-6px 0 8px}" +
    ".luzes i{width:10px;height:14px;border-radius:50%;animation:piscar 1.4s ease-in-out infinite alternate}" +
    "@keyframes piscar{from{opacity:.3}to{opacity:1;box-shadow:0 0 10px currentColor}}" +
    ".ano strong{display:block;font-family:Georgia,serif;font-size:clamp(1.6rem,8vw,2.6rem);color:#f2cf77}" +
    ".fogos{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:50}" +
    "@media (prefers-reduced-motion:reduce){.era:after,.luzes i{animation:none}}";
  document.head.appendChild(css);

  var onde = document.querySelector(naLoja ? "header" : "nav");
  if (!onde) return;

  var era = document.createElement("section");
  era.className = "era";
  era.innerHTML = '<div class="era-ornamento">✦ ✦ ✦</div><h2 class="era-titulo">UMA NOVA ERA</h2><p>Cara nova, loja de aplicativos e novidades a caminho.</p>' +
    (naLoja ? "" : '<a href="loja.html">Descubra o que há de novo</a>');
  onde.insertAdjacentElement("afterend", era);

  if (Date.now() >= FIM_FESTA) return;

  var ano = document.createElement("section");
  ano.className = "ano";
  var luzes = "", cores = ["#f2cf77", "#ff6b6b", "#4ade80", "#60a5fa"];
  for (var i = 0; i < 14; i++) luzes += '<i style="background:' + cores[i % 4] + ";color:" + cores[i % 4] + ";animation-delay:" + (i % 5) * 0.25 + 's"></i>';
  ano.innerHTML = '<div class="luzes" aria-hidden="true">' + luzes + "</div><strong></strong><span></span>";
  onde.insertAdjacentElement("afterend", ano);
  var titulo = ano.querySelector("strong"), texto = ano.querySelector("span");

  function relogio() {
    var f = VIRADA - Date.now();
    if (f <= 0) { titulo.textContent = "Feliz Ano Novo 2027!"; texto.textContent = "Votos de saúde e prosperidade da ESSEMETECNOCONTAS."; return; }
    var s = Math.floor(f / 1000), d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60;
    titulo.textContent = "Rumo a 2027";
    texto.textContent = "Faltam " + d + " d " + h + " h " + m + " min " + (s % 60) + " s";
    setTimeout(relogio, 1000);
  }
  relogio();

  // Fogos de artifício durante 6 segundos, uma vez por visita
  if (calmo) return;
  try { if (sessionStorage.getItem("esse-fogos")) return; sessionStorage.setItem("esse-fogos", "1"); } catch (e) {}
  var tela = document.createElement("canvas");
  tela.className = "fogos"; tela.setAttribute("aria-hidden", "true");
  tela.width = innerWidth; tela.height = innerHeight;
  document.body.appendChild(tela);
  var g = tela.getContext("2d"), pontos = [], inicio = performance.now(), ultimo = 0;
  (function quadro(t) {
    if (t - inicio < 5000 && t - ultimo > 450) {
      ultimo = t;
      var x = tela.width * (0.15 + Math.random() * 0.7), y = tela.height * (0.12 + Math.random() * 0.35), c = cores[Math.floor(Math.random() * 4)];
      for (var k = 0; k < 36; k++) {
        var a = (k / 36) * 6.283, v = 1 + Math.random() * 2.2;
        pontos.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 60, c: c });
      }
    }
    g.clearRect(0, 0, tela.width, tela.height);
    pontos = pontos.filter(function (p) { return p.vida-- > 0; });
    pontos.forEach(function (p) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.03;
      g.globalAlpha = p.vida / 60; g.fillStyle = p.c; g.fillRect(p.x, p.y, 3, 3);
    });
    if (t - inicio < 6500) requestAnimationFrame(quadro); else tela.remove();
  })(inicio);
})();
