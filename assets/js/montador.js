/* Montador de looks: três faixas (parte de cima, parte de baixo, sapato) para rolar e combinar */
(function () {
  "use strict";

  var root = document.querySelector("[data-montador]");
  if (!root) return;

  var IMG = "assets/img/looks/";

  var FAIXAS = [
    {
      id: "cima",
      rotulo: "Parte de cima",
      pecas: [
        { nome: "Colete de tricô", marca: "Aimé Leon Dore", img: "top-colete.webp" },
        { nome: "Blusão gola alta", marca: "Ami Paris", img: "top-gola-alta.webp" },
        { nome: "Camisa social listrada", marca: "Aimé Leon Dore × Drake's", img: "top-listrada.webp" },
        { nome: "Camisa com gravata branca", marca: "Jil Sander", img: "top-gravata-branca.webp" },
        { nome: "Camisa com gravata pistache", marca: "Lemaire", img: "top-gravata-pistache.webp" },
      ],
    },
    {
      id: "baixo",
      rotulo: "Parte de baixo",
      pecas: [
        { nome: "Calça de alfaiataria", marca: "Ami Paris", img: "bot-alfaiataria.webp" },
        { nome: "Bermuda longa", marca: "Givenchy", img: "bot-bermuda.webp" },
        { nome: "Calça de linho branca", marca: "Aimé Leon Dore", img: "bot-linho.webp" },
      ],
    },
    {
      id: "sapato",
      rotulo: "Sapato",
      pecas: [
        { nome: "Birkenstock Boston", marca: "Birkenstock", img: "sap-boston.webp" },
        { nome: "Sandália Arizona", marca: "Birkenstock", img: "sap-arizona.webp" },
        { nome: "Tabi loafer", marca: "Maison Margiela", img: "sap-tabi.webp" },
        { nome: "Sapato social 1461", marca: "Dr. Martens", img: "sap-social.webp" },
        { nome: "Samba prateado", marca: "adidas", img: "sap-samba-prata.webp" },
        { nome: "Samba Hello Kitty", marca: "adidas × Hello Kitty", img: "sap-samba-hello-kitty.webp" },
      ],
    },
  ];

  var SETA_E = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var SETA_D = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ---------- Montagem do HTML ---------- */
  var html = '<div class="lb__stage">';
  FAIXAS.forEach(function (f) {
    html += '<div class="lb__row lb__row--' + f.id + '" data-faixa="' + f.id + '">' +
      '<p class="lb__label">' + f.rotulo + "</p>" +
      '<button type="button" class="lb__nav lb__nav--prev" aria-label="' + f.rotulo + ': anterior">' + SETA_E + "</button>" +
      '<div class="lb__track" tabindex="0" role="listbox" aria-label="' + f.rotulo + '">';
    f.pecas.forEach(function (p, i) {
      html += '<figure class="lb__item" role="option" aria-selected="false" data-i="' + i + '">' +
        '<img src="' + IMG + p.img + '" alt="' + p.nome + ", " + p.marca + '" loading="lazy" decoding="async" draggable="false">' +
        "</figure>";
    });
    html += "</div>" +
      '<button type="button" class="lb__nav lb__nav--next" aria-label="' + f.rotulo + ': próxima">' + SETA_D + "</button>" +
      '<p class="lb__caption" aria-live="polite"></p>' +
      "</div>";
  });
  html += "</div>";

  html += '<aside class="lb__card">' +
    '<p class="label">Provador do Luke</p>' +
    '<p class="lb__title">Monte o seu look</p>' +
    '<p class="lb__hint">Arraste cada faixa para o lado (ou use as setas) e veja as combinações.</p>' +
    '<ol class="lb__summary"></ol>' +
    '<div class="btns">' +
    '<button type="button" class="btn btn--dark lb__shuffle">Sortear look</button>' +
    '<a class="btn btn--primary" data-contato="consultoria" href="#contato">Montar na consultoria</a>' +
    "</div>" +
    '<p class="lb__credit">Imagens de produto: GOAT e adidas. Prévia para aprovação.</p>' +
    "</aside>";

  root.innerHTML = html;

  /* o main.js já ligou os links de contato antes deste script; refaz para o botão novo */
  (function ligarContato() {
    var C = window.LUKE_CONTATOS || {};
    var c = C.consultoria;
    var a = root.querySelector("[data-contato]");
    if (a && c && c.whatsapp) {
      a.href = "https://wa.me/" + String(c.whatsapp).replace(/\D/g, "") + "?text=" + encodeURIComponent(c.mensagem || "");
      a.target = "_blank";
      a.rel = "noopener";
    }
  })();

  var resumo = root.querySelector(".lb__summary");
  var atual = {};

  function atualizarResumo() {
    resumo.innerHTML = FAIXAS.map(function (f) {
      var p = f.pecas[atual[f.id] || 0];
      return "<li><span>" + f.rotulo + "</span>" + p.nome + "</li>";
    }).join("");
  }

  /* ---------- Cada faixa ---------- */
  FAIXAS.forEach(function (f) {
    var row = root.querySelector('[data-faixa="' + f.id + '"]');
    var track = row.querySelector(".lb__track");
    var itens = row.querySelectorAll(".lb__item");
    var legenda = row.querySelector(".lb__caption");
    var prev = row.querySelector(".lb__nav--prev");
    var next = row.querySelector(".lb__nav--next");
    var timer, travado = false, destrava;

    function centroDe(el) {
      return el.offsetLeft + el.offsetWidth / 2;
    }

    function irPara(i, suave) {
      i = (i + itens.length) % itens.length; // dá a volta nas pontas
      var alvo = centroDe(itens[i]) - track.clientWidth / 2;
      // enquanto a rolagem automática acontece, ignora as posições intermediárias
      travado = true;
      clearTimeout(destrava);
      destrava = setTimeout(function () { travado = false; }, 900);
      track.scrollTo({ left: alvo, behavior: suave === false ? "auto" : "smooth" });
      marcar(i);
    }

    function marcar(i) {
      if (atual[f.id] === i && legenda.textContent) return;
      atual[f.id] = i;
      itens.forEach(function (el, j) {
        el.classList.toggle("is-on", j === i);
        el.setAttribute("aria-selected", j === i ? "true" : "false");
      });
      var p = f.pecas[i];
      legenda.innerHTML = "<strong>" + p.nome + "</strong> · " + p.marca;
      atualizarResumo();
    }

    function maisPerto() {
      var meio = track.scrollLeft + track.clientWidth / 2;
      var melhor = 0, dist = Infinity;
      itens.forEach(function (el, j) {
        var d = Math.abs(centroDe(el) - meio);
        if (d < dist) { dist = d; melhor = j; }
      });
      return melhor;
    }

    track.addEventListener("scrollend", function () {
      if (travado) { travado = false; clearTimeout(destrava); }
    });

    track.addEventListener("scroll", function () {
      if (travado) return;
      clearTimeout(timer);
      timer = setTimeout(function () { marcar(maisPerto()); }, 60);
    }, { passive: true });

    function indice() { return atual[f.id] || 0; }
    prev.addEventListener("click", function () { irPara(indice() - 1); });
    next.addEventListener("click", function () { irPara(indice() + 1); });

    track.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); irPara(indice() - 1); }
      if (e.key === "ArrowRight") { e.preventDefault(); irPara(indice() + 1); }
    });

    itens.forEach(function (el, j) {
      el.addEventListener("click", function () { irPara(j); });
    });

    /* arrastar com o mouse no computador */
    var arrastando = false, x0 = 0, s0 = 0, moveu = false;
    track.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse") return;
      arrastando = true; moveu = false; x0 = e.clientX; s0 = track.scrollLeft;
      track.classList.add("is-dragging");
    });
    window.addEventListener("pointermove", function (e) {
      if (!arrastando) return;
      var dx = e.clientX - x0;
      if (Math.abs(dx) > 4) moveu = true;
      track.scrollLeft = s0 - dx;
    });
    window.addEventListener("pointerup", function () {
      if (!arrastando) return;
      arrastando = false;
      track.classList.remove("is-dragging");
      if (moveu) irPara(maisPerto());
    });
    track.addEventListener("click", function (e) {
      if (moveu) { e.stopPropagation(); e.preventDefault(); moveu = false; }
    }, true);

    f.irPara = irPara;

    // começa em uma peça diferente em cada faixa, para o primeiro look já ficar bonito
    var inicio = { cima: 2, baixo: 0, sapato: 4 }[f.id] || 0;
    setTimeout(function () { irPara(inicio, false); }, 0);
    window.addEventListener("resize", function () { irPara(atual[f.id] || 0, false); });
  });

  /* ---------- Sortear ---------- */
  root.querySelector(".lb__shuffle").addEventListener("click", function () {
    FAIXAS.forEach(function (f, k) {
      var n = f.pecas.length, atualI = atual[f.id] || 0;
      var novo = Math.floor(Math.random() * (n - 1));
      if (novo >= atualI) novo++;
      setTimeout(function () { f.irPara(novo); }, k * 140);
    });
  });
})();
