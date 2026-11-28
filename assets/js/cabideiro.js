/* Cabideiro interativo: roupas xadrez que balançam e mostram uma dica do Luke */
(function () {
  "use strict";

  var root = document.querySelector("[data-cabideiro]");
  if (!root) return;

  /* ---------- Estampas xadrez (SVG patterns) ---------- */
  function xadrez(id, size, fundo, faixas, rot) {
    // faixas: [cor, posição, largura, opacidade]
    var s = '<pattern id="' + id + '" width="' + size + '" height="' + size + '" patternUnits="userSpaceOnUse"' +
      (rot ? ' patternTransform="rotate(' + rot + ')"' : "") + ">";
    s += '<rect width="' + size + '" height="' + size + '" fill="' + fundo + '"/>';
    faixas.forEach(function (f) {
      s += '<rect x="' + f[1] + '" y="0" width="' + f[2] + '" height="' + size + '" fill="' + f[0] + '" opacity="' + f[3] + '"/>';
      s += '<rect x="0" y="' + f[1] + '" width="' + size + '" height="' + f[2] + '" fill="' + f[0] + '" opacity="' + f[3] + '"/>';
    });
    return s + "</pattern>";
  }

  var defs =
    xadrez("x-tartan", 32, "#d7261e", [["#1d1612", 0, 10, 0.55], ["#1d1612", 14, 2, 0.6], ["#f2c94c", 22, 1.5, 0.9], ["#efe7da", 27, 1, 0.7]]) +
    xadrez("x-gingham", 14, "#fbf7f0", [["#6f93b3", 0, 7, 0.55]]) +
    xadrez("x-gales", 36, "#e6dccb", [["#b8743f", 0, 12, 0.35], ["#4a3d34", 15, 1, 0.55], ["#4a3d34", 18, 1, 0.55], ["#9c3a22", 28, 1.5, 0.7]]) +
    xadrez("x-buffalo", 26, "#9c3a22", [["#1d1612", 0, 13, 0.6]]) +
    xadrez("x-madras", 30, "#cdb8e6", [["#c9d8e4", 0, 10, 0.7], ["#d7261e", 12, 3, 0.55], ["#f2c94c", 20, 6, 0.5], ["#1d1612", 27, 1, 0.4]]) +
    xadrez("x-tabaco", 24, "#b8743f", [["#1d1612", 0, 6, 0.45], ["#efe7da", 9, 1, 0.6], ["#efe7da", 17, 3, 0.35]]);

  /* ---------- Formas das roupas (viewBox 0 0 120 230, gancho em 60,0) ---------- */
  var GANCHO = '<path class="g-hook" d="M60 30 V18 a7 7 0 1 0 -7 -7"/>' +
    '<path class="g-hanger" d="M60 30 L14 54 Q10 57 15 58 H105 Q110 57 106 54 Z"/>';

  var FORMAS = {
    camisa:
      '<path d="M38 50 L52 44 L60 56 L68 44 L82 50 L108 120 L94 126 L84 96 L86 208 Q60 214 34 208 L36 96 L26 126 L12 120 Z"/>' +
      '<path class="g-shade" d="M52 44 L60 56 L68 44 L66 64 L60 58 L54 64 Z"/>' +
      '<path class="g-line" d="M60 58 V206"/>' +
      '<circle class="g-btn" cx="64" cy="80" r="1.8"/><circle class="g-btn" cx="64" cy="110" r="1.8"/><circle class="g-btn" cx="64" cy="140" r="1.8"/><circle class="g-btn" cx="64" cy="170" r="1.8"/>',
    blazer:
      '<path d="M36 50 L52 44 L60 60 L68 44 L84 50 L106 126 L94 130 L86 104 L88 206 L32 206 L34 104 L26 130 L14 126 Z"/>' +
      '<path class="g-shade" d="M52 44 L60 120 L44 84 L48 66 Z"/><path class="g-shade" d="M68 44 L60 120 L76 84 L72 66 Z"/>' +
      '<path class="g-line" d="M40 160 H54 M66 160 H80"/>' +
      '<circle class="g-btn" cx="60" cy="140" r="2.4"/><circle class="g-btn" cx="60" cy="160" r="2.4"/>',
    calca:
      '<rect class="g-shade" x="30" y="54" width="60" height="10" rx="2"/>' +
      '<path d="M30 62 H90 L96 222 L68 222 L60 112 L52 222 L24 222 Z"/>' +
      '<path class="g-line" d="M60 64 V108"/>',
    sobretudo:
      '<path d="M36 50 L52 44 L60 62 L68 44 L84 50 L106 140 L94 144 L86 112 L92 226 L28 226 L34 112 L26 144 L14 140 Z"/>' +
      '<path class="g-shade" d="M52 44 L60 104 L42 78 Z"/><path class="g-shade" d="M68 44 L60 104 L78 78 Z"/>' +
      '<circle class="g-btn" cx="52" cy="124" r="2.4"/><circle class="g-btn" cx="68" cy="124" r="2.4"/><circle class="g-btn" cx="52" cy="154" r="2.4"/><circle class="g-btn" cx="68" cy="154" r="2.4"/>' +
      '<path class="g-line" d="M28 180 H92"/>',
    cachecol:
      '<path d="M18 56 H102 L98 72 H22 Z"/>' +
      '<path d="M26 66 H52 L50 196 H28 Z"/><path d="M68 66 H94 L92 176 H70 Z"/>' +
      '<path class="g-line" d="M30 196 v10 M35 196 v10 M40 196 v10 M45 196 v10 M50 196 v10 M72 176 v10 M77 176 v10 M82 176 v10 M87 176 v10 M92 176 v10"/>',
    colete:
      '<path d="M38 50 L50 46 L60 92 L70 46 L82 50 Q76 72 90 88 L92 184 L64 192 L60 186 L56 192 L28 184 L30 88 Q44 72 38 50 Z"/>' +
      '<path class="g-line" d="M60 92 V186"/>' +
      '<circle class="g-btn" cx="60" cy="112" r="2"/><circle class="g-btn" cx="60" cy="134" r="2"/><circle class="g-btn" cx="60" cy="156" r="2"/>',
  };

  var PECAS = [
    { forma: "camisa", estampa: "x-tartan", nome: "Camisa de flanela tartan", dica: "Aberta por cima de uma camiseta branca. O xadrez vira camada, não fantasia." },
    { forma: "blazer", estampa: "x-gales", nome: "Blazer Príncipe de Gales", dica: "Com camiseta e tênis, ele perde o ar de escritório e ganha o seu." },
    { forma: "calca", estampa: "x-gingham", nome: "Calça vichy", dica: "Se a calça é a estampa, o resto fica liso. Uma protagonista por look." },
    { forma: "sobretudo", estampa: "x-tabaco", nome: "Sobretudo xadrez tabaco", dica: "Peça-chave pro inverno do Sul. Por cima de tudo, combina com tudo." },
    { forma: "cachecol", estampa: "x-buffalo", nome: "Cachecol buffalo check", dica: "O jeito mais fácil de testar xadrez sem medo: pequeno e perto do rosto." },
    { forma: "colete", estampa: "x-madras", nome: "Colete madras", dica: "Por cima de camisa lisa, manga dobrada. Lembra a era Folklore, só que de verão." },
  ];

  /* ---------- Montagem ---------- */
  var html = '<svg class="rack__defs" width="0" height="0" aria-hidden="true"><defs>' + defs + "</defs></svg>";
  html += '<div class="rack__scroll"><div class="rack__frame"><div class="rack__bar" aria-hidden="true"></div><ul class="rack__items" role="list">';
  PECAS.forEach(function (p, i) {
    html +=
      '<li><button type="button" class="hanger hanger--' + p.forma + '" data-i="' + i + '" aria-pressed="false" aria-label="' + p.nome + '">' +
      '<svg viewBox="0 0 120 230" aria-hidden="true">' + GANCHO +
      '<g class="g-body" fill="url(#' + p.estampa + ')">' + FORMAS[p.forma] + "</g></svg></button></li>";
  });
  html += '</ul></div></div>';
  html += '<div class="rack__card" aria-live="polite"><p class="label">Provador do Luke</p><p class="rack__name">Toque numa peça</p>' +
    '<p class="rack__tip">Cada xadrez tem um jeito certo de usar. Escolha uma peça do cabideiro.</p></div>';
  root.innerHTML = html;

  var nome = root.querySelector(".rack__name");
  var dica = root.querySelector(".rack__tip");
  var botoes = root.querySelectorAll(".hanger");

  function balancar(btn, forte) {
    btn.classList.remove("is-swinging", "is-swinging-strong");
    void btn.offsetWidth; // reinicia a animação
    btn.classList.add(forte ? "is-swinging-strong" : "is-swinging");
  }

  botoes.forEach(function (btn) {
    btn.addEventListener("mouseenter", function () {
      if (!btn.classList.contains("is-picked")) balancar(btn, false);
    });
    btn.addEventListener("animationend", function () {
      btn.classList.remove("is-swinging", "is-swinging-strong");
    });
    btn.addEventListener("click", function () {
      var p = PECAS[+btn.getAttribute("data-i")];
      var jaEscolhida = btn.classList.contains("is-picked");
      botoes.forEach(function (b) {
        b.classList.remove("is-picked");
        b.setAttribute("aria-pressed", "false");
      });
      root.classList.toggle("has-pick", !jaEscolhida);
      if (jaEscolhida) {
        nome.textContent = "Toque numa peça";
        dica.textContent = "Cada xadrez tem um jeito certo de usar. Escolha uma peça do cabideiro.";
        balancar(btn, false);
        return;
      }
      btn.classList.add("is-picked");
      btn.setAttribute("aria-pressed", "true");
      nome.textContent = p.nome;
      dica.textContent = p.dica;
      balancar(btn, true);
      // empurra as vizinhas
      var i = +btn.getAttribute("data-i");
      [botoes[i - 1], botoes[i + 1]].forEach(function (b) {
        if (b) balancar(b, false);
      });
    });
  });
})();
