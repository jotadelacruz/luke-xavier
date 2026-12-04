/* Provador do Luke: escolhe as três peças e mostra o look montado */
(function () {
  "use strict";
  var root = document.querySelector("[data-provador]");
  if (!root) return;
  var P = "img/looks/";
  var FAIXAS = [
    { id: "cima", rotulo: "Cima", ini: 2, pecas: [
      ["top-colete", "Colete de tricô", "Aimé Leon Dore"],
      ["top-gola-alta", "Blusão gola alta", "Ami Paris"],
      ["top-listrada", "Camisa listrada", "Aimé Leon Dore × Drake's"],
      ["top-gravata-branca", "Camisa com gravata branca", "Jil Sander"],
      ["top-gravata-pistache", "Camisa com gravata pistache", "Lemaire"] ] },
    { id: "baixo", rotulo: "Baixo", ini: 0, pecas: [
      ["bot-alfaiataria", "Calça de alfaiataria", "Ami Paris"],
      ["bot-bermuda", "Bermuda longa", "Givenchy"],
      ["bot-linho", "Calça de linho branca", "Aimé Leon Dore"] ] },
    { id: "sapato", rotulo: "Sapato", ini: 4, pecas: [
      ["sap-boston", "Birkenstock Boston", "Birkenstock"],
      ["sap-arizona", "Sandália Arizona", "Birkenstock"],
      ["sap-tabi", "Tabi loafer", "Maison Margiela"],
      ["sap-social", "Sapato social 1461", "Dr. Martens"],
      ["sap-samba-prata", "Samba prateado", "adidas"],
      ["sap-samba-hello-kitty", "Samba Hello Kitty", "adidas × Hello Kitty"] ] },
  ];
  var board = root.querySelector(".prov__rows");
  var lista = root.querySelector(".look-list");
  var lay = {
    cima: root.querySelector(".flatlay__top"),
    baixo: root.querySelector(".flatlay__bottom"),
    sapato: root.querySelector(".flatlay__shoe"),
  };
  var sel = {};

  board.innerHTML = FAIXAS.map(function (f) {
    return '<div class="prov__row' + (f.id === "sapato" ? " prov__row--shoe" : "") + '">' +
      '<span class="prov__label">' + f.rotulo + "</span>" +
      '<div class="prov__strip" role="group" aria-label="' + f.rotulo + '" data-faixa="' + f.id + '">' +
      f.pecas.map(function (p, i) {
        return '<button type="button" class="pc" data-i="' + i + '" aria-pressed="false" aria-label="' + p[1] + ", " + p[2] + '" title="' + p[1] + '">' +
          '<img src="' + P + p[0] + '.webp" alt="" draggable="false"></button>';
      }).join("") + "</div></div>";
  }).join("");

  function strip(id) { return board.querySelector('[data-faixa="' + id + '"]'); }

  /* centraliza só a faixa, sem rolar a página */
  function centralizar(s, i, suave) {
    var btn = s.children[i];
    var alvo = btn.offsetLeft - s.offsetLeft - (s.clientWidth - btn.offsetWidth) / 2;
    s.scrollTo({ left: alvo, behavior: suave ? "smooth" : "auto" });
  }

  function textoLook() {
    return FAIXAS.map(function (f) { return f.pecas[sel[f.id]] ? f.pecas[sel[f.id]][1] : ""; })
      .filter(Boolean).join(" + ");
  }

  function atualizar() {
    lista.innerHTML = FAIXAS.map(function (f) {
      var p = f.pecas[sel[f.id] === undefined ? f.ini : sel[f.id]];
      return "<div><b>" + p[1] + "</b><span>" + p[2] + "</span></div>";
    }).join("");
    var a = root.querySelector("[data-look-whats]");
    var url = window.linkWhats && window.linkWhats("consultoria",
      "Oi, Luke! Montei este look no seu site: " + textoLook() + ". Quero montar o meu com você.");
    if (url) { a.href = url; a.target = "_blank"; a.rel = "noopener"; }
  }

  function escolher(f, i, animar) {
    sel[f.id] = i;
    var s = strip(f.id);
    Array.prototype.forEach.call(s.children, function (b, j) {
      b.classList.toggle("pc--on", j === i);
      b.setAttribute("aria-pressed", j === i ? "true" : "false");
    });
    var img = lay[f.id], p = f.pecas[i];
    var trocar = function () {
      img.src = P + p[0] + ".webp";
      img.alt = p[1] + ", " + p[2];
      img.classList.remove("is-swap");
    };
    if (animar) { img.classList.add("is-swap"); setTimeout(trocar, 170); }
    else trocar();
    atualizar();
    if (animar) setTimeout(function () { centralizar(s, i, true); }, 320);
  }

  var toast = document.querySelector(".toast");
  function avisar(msg) {
    toast.textContent = msg;
    toast.classList.add("is-on");
    setTimeout(function () { toast.classList.remove("is-on"); }, 2200);
  }

  board.addEventListener("click", function (e) {
    var b = e.target.closest(".pc");
    if (!b) return;
    var id = b.parentElement.getAttribute("data-faixa");
    var f = FAIXAS.filter(function (x) { return x.id === id; })[0];
    escolher(f, +b.getAttribute("data-i"), true);
  });

  root.querySelector("[data-sortear]").addEventListener("click", function () {
    FAIXAS.forEach(function (f) {
      var n = Math.floor(Math.random() * (f.pecas.length - 1));
      if (n >= sel[f.id]) n++;
      escolher(f, n, true);
    });
  });

  root.querySelector("[data-compartilhar]").addEventListener("click", function () {
    var texto = "Meu look no provador do Luke Xavier: " + textoLook();
    var url = location.href.split("#")[0] + "#provador";
    if (navigator.share) {
      navigator.share({ title: "Provador do Luke", text: texto, url: url }).catch(function () {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(texto + " " + url).then(
        function () { avisar("Look copiado!"); },
        function () { avisar("Não deu para copiar"); });
    }
  });

  FAIXAS.forEach(function (f) { escolher(f, f.ini, false); });
  setTimeout(function () {
    FAIXAS.forEach(function (f) { centralizar(strip(f.id), sel[f.id], false); });
  }, 350);
})();
