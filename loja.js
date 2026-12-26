(function () {
  "use strict";
  var REPO = "GildoAugusto-tec/ESSEMETECNOCONTAS";
  var $ = function (id) { return document.getElementById(id); };
  var apps = [], contagens = null, categoria = "Todos", chave = "";

  function el(tag, texto, classe) {
    var e = document.createElement(tag);
    if (texto) e.textContent = texto;
    if (classe) e.className = classe;
    return e;
  }
  function semAcentos(t) { return t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }
  function ficheiro(url) { return decodeURIComponent(url.split("/").pop()).toLowerCase(); }
  function seguro(url) { return /^https:\/\//i.test(url || ""); }

  function cartao(a) {
    var c = el("article", "", "app"), img = el("img"), d = el("div"), h = el("h3", a.nome), acoes = el("div", "", "acoes");
    c.dataset.id = a.id;
    img.src = a.icone; img.alt = ""; img.loading = "lazy";
    if (a.novo) h.appendChild(el("span", "NOVO", "tag"));
    if (a.destaque) h.appendChild(el("span", "DESTAQUE", "tag"));
    var meta = [a.categoria];
    if (a.versao) meta.push("versão " + a.versao);
    if (contagens && a.apk) meta.push((contagens[ficheiro(a.apk)] || 0).toLocaleString("pt-PT") + " downloads");
    if (seguro(a.apk)) {
      var l = el("a", "Download", "btn"); l.href = a.apk; acoes.appendChild(l);
    } else {
      acoes.appendChild(el("span", "Em breve", "breve"));
      var i = el("button", "Tenho interesse", "opinar");
      i.onclick = function () { window.contarEvento("interesse", a.id); i.textContent = "Obrigado!"; i.disabled = true; };
      acoes.appendChild(i);
    }
    if (seguro(a.video)) {
      var v = el("a", "Ver funcionamento"); v.href = a.video; v.target = "_blank"; v.rel = "noopener"; acoes.appendChild(v);
    }
    if (seguro(a.apk)) {
      var o = el("button", "Opinar", "opinar"); o.onclick = function () { opinar(a.nome); }; acoes.appendChild(o);
    }
    d.append(h, el("small", meta.join(" · ")), el("p", a.descricao), acoes);
    c.append(img, d);
    return c;
  }

  function mostrar() {
    var q = semAcentos($("pesquisa").value.trim());
    var lista = apps.filter(function (a) {
      var cat = categoria === "Todos" || (categoria === "Destaques" ? a.destaque : a.categoria === categoria);
      return cat && semAcentos(a.nome + " " + a.descricao).indexOf(q) !== -1;
    });
    $("apps").replaceChildren.apply($("apps"), lista.length ? lista.map(cartao) : [el("p", "Nenhum aplicativo encontrado.")]);
  }

  function categorias() {
    var nomes = ["Todos", "Destaques"];
    apps.forEach(function (a) { if (nomes.indexOf(a.categoria) === -1) nomes.push(a.categoria); });
    $("chips").replaceChildren.apply($("chips"), nomes.map(function (n) {
      var b = el("button", n);
      b.setAttribute("aria-pressed", n === categoria);
      b.onclick = function () { categoria = n; categorias(); mostrar(); };
      return b;
    }));
  }

  function contar() {
    function usar(c) {
      contagens = c;
      var t = 0;
      apps.forEach(function (a) { if (a.apk) t += c[ficheiro(a.apk)] || 0; });
      $("total").textContent = t.toLocaleString("pt-PT");
      $("contador").hidden = false;
      mostrar();
    }
    var guardado = null;
    try { guardado = JSON.parse(localStorage.getItem("essemeContagens")); } catch (e) {}
    if (guardado && Date.now() - guardado.t < 600000) return usar(guardado.c);
    fetch("https://api.github.com/repos/" + REPO + "/releases?per_page=100")
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (rs) {
        var c = {};
        rs.forEach(function (r) { (r.assets || []).forEach(function (a) {
          var k = a.name.toLowerCase(); c[k] = (c[k] || 0) + a.download_count;
        }); });
        try { localStorage.setItem("essemeContagens", JSON.stringify({ t: Date.now(), c: c })); } catch (e) {}
        usar(c);
      })
      .catch(function () { if (guardado) usar(guardado.c); });
  }

  function estatisticas(token) {
    if (!token) return;
    var s = document.createElement("script");
    s.defer = true; s.src = "https://static.cloudflareinsights.com/beacon.min.js";
    s.setAttribute("data-cf-beacon", JSON.stringify({ token: token }));
    document.body.appendChild(s);
  }

  fetch("apps.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw 0; return r.json(); })
    .then(function (d) { apps = d.apps; chave = d.chaveOpiniao || ""; categorias(); mostrar(); contar(); estatisticas(d.analyticsToken); })
    .catch(function () { $("apps").replaceChildren(el("p", "Não foi possível carregar os aplicativos. Verifique a internet e tente de novo.")); });
  $("pesquisa").addEventListener("input", mostrar);

  var nota = 0;
  function estrelas(n) {
    nota = n;
    Array.prototype.forEach.call($("estrelas").children, function (b, i) { b.setAttribute("aria-pressed", i < n); });
  }
  [1, 2, 3, 4, 5].forEach(function (n) {
    var b = el("button", "★");
    b.setAttribute("aria-label", n + " de 5 estrelas");
    b.onclick = function () { estrelas(n); };
    $("estrelas").appendChild(b);
  });
  function opinar(nome) {
    var nomes = ["Loja / empresa"].concat(apps.map(function (a) { return a.nome; }));
    $("opApp").replaceChildren.apply($("opApp"), nomes.map(function (n) { return new Option(n, n); }));
    $("opApp").value = nome || nomes[0];
    $("opTexto").value = ""; $("opAviso").hidden = true; $("opEstado").hidden = true; estrelas(0);
    $("opEmail").textContent = chave ? "Enviar" : "Enviar por email";
    $("opEmail").disabled = false; $("opFechar").textContent = "Cancelar";
    $("opPrivacidade").hidden = !chave;
    $("opiniao").showModal();
  }
  function avisar(texto) { $("opAviso").textContent = texto; $("opAviso").hidden = false; return null; }
  function enviado() {
    try { localStorage.setItem("essemeOpiniao", Date.now()); } catch (e) {}
    $("opiniao").close();
  }
  function mensagem() {
    var t = $("opTexto").value.trim(), ultimo = 0;
    try { ultimo = Number(localStorage.getItem("essemeOpiniao")) || 0; } catch (e) {}
    var falta = Math.ceil((ultimo + 120000 - Date.now()) / 1000);
    if (!nota && !t) return avisar("Escolha as estrelas ou escreva um comentário.");
    if (/(https?:|www\.|[a-z0-9-]+\.(com|net|org|ao|info|xyz|ly|me)\b)/i.test(t)) return avisar("Retire as ligações do comentário.");
    if (falta > 0 && falta <= 120) return avisar("Aguarde " + falta + " segundos antes de enviar outra opinião.");
    $("opAviso").hidden = true;
    return "Opinião sobre: " + $("opApp").value + (nota ? "\nAvaliação: " + nota + "/5" : "") + (t ? "\nComentário: " + t : "");
  }
  $("abrirOpiniao").onclick = function () { opinar(); };
  $("opFechar").onclick = function () { $("opiniao").close(); };
  $("opWhats").onclick = function () {
    var m = mensagem(); if (!m) return;
    window.open("https://wa.me/244956578410?text=" + encodeURIComponent(m), "_blank", "noopener");
    enviado();
  };
  $("opEmail").onclick = function () {
    var m = mensagem(); if (!m) return;
    var assunto = "Opinião sobre " + $("opApp").value;
    if (!chave) {
      location.href = "mailto:suporteessetec@gmail.com?subject=" + encodeURIComponent(assunto) + "&body=" + encodeURIComponent(m);
      return enviado();
    }
    var botao = $("opEmail");
    botao.disabled = true; botao.textContent = "A enviar...";
    fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ access_key: chave, subject: assunto, from_name: "Loja ESSEME", message: m })
    })
      .then(function (r) { return r.json(); })
      .then(function (r) {
        if (!r.success) throw 0;
        try { localStorage.setItem("essemeOpiniao", Date.now()); } catch (e) {}
        botao.textContent = "Enviado"; $("opFechar").textContent = "Fechar";
        $("opEstado").textContent = "Obrigado pela sua opinião!"; $("opEstado").hidden = false;
      })
      .catch(function () {
        botao.disabled = false; botao.textContent = "Enviar";
        avisar("Não foi possível enviar. Verifique a internet ou use o WhatsApp.");
      });
  };

  var pedido;
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); pedido = e; $("instalar").hidden = false; });
  $("instalar").onclick = function () { if (pedido) pedido.prompt(); pedido = null; $("instalar").hidden = true; };
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(function () {});
})();
