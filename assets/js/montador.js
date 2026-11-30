/* Montador de looks: três faixas (parte de cima, parte de baixo, sapato) para rolar e combinar */
(function () {
  "use strict";

  var root = document.querySelector("[data-montador]");
  if (!root) return;

  var IMG = "assets/img/looks/3d/";

  /* ângulos de cada tipo de peça (fotos reais publicadas pelas lojas) */
  var VISTAS = {
    sapato: { giro: ["lado", "frente", "outro", "costas"], cima: "cima", baixo: "sola" },
    roupa: { giro: ["frente", "costas"], cima: null, baixo: null },
  };
  var NOMES_VISTA = { lado: "Lado", frente: "Frente", outro: "Outro lado", costas: "Costas", cima: "De cima", sola: "Sola", detalhe: "De perto" };

  var FAIXAS = [
    {
      id: "cima",
      rotulo: "Parte de cima",
      pecas: [
        { nome: "Colete de tricô", marca: "Aimé Leon Dore", id: "colete", tipo: "roupa", semCostas: true },
        { nome: "Blusão gola alta", marca: "Ami Paris", id: "gola", tipo: "roupa" },
        { nome: "Camisa social listrada", marca: "Aimé Leon Dore × Drake's", id: "listrada", tipo: "roupa", semCostas: true },
        { nome: "Camisa com gravata branca", marca: "Jil Sander", id: "gravatabranca", tipo: "roupa" },
        { nome: "Camisa com gravata pistache", marca: "Lemaire", id: "pistache", tipo: "roupa", semCostas: true },
      ],
    },
    {
      id: "baixo",
      rotulo: "Parte de baixo",
      pecas: [
        { nome: "Calça de alfaiataria", marca: "Ami Paris", id: "alfaiataria", tipo: "roupa", semCostas: true },
        { nome: "Bermuda longa", marca: "Givenchy", id: "bermuda", tipo: "roupa" },
        { nome: "Calça de linho branca", marca: "Aimé Leon Dore", id: "linho", tipo: "roupa" },
      ],
    },
    {
      id: "sapato",
      rotulo: "Sapato",
      pecas: [
        { nome: "Birkenstock Boston", marca: "Birkenstock", id: "boston", tipo: "sapato" },
        { nome: "Sandália Arizona", marca: "Birkenstock", id: "arizona", tipo: "sapato" },
        { nome: "Tabi loafer", marca: "Maison Margiela", id: "tabi", tipo: "sapato" },
        { nome: "Sapato social 1461", marca: "Dr. Martens", id: "social", tipo: "sapato" },
        { nome: "Samba prateado", marca: "adidas", id: "samba", tipo: "sapato" },
        { nome: "Samba Hello Kitty", marca: "adidas × Hello Kitty", id: "hk", tipo: "sapato" },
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
        '<img src="' + IMG + p.id + "-" + (p.tipo === "sapato" ? "lado" : "frente") + '.webp" alt="' + p.nome + ", " + p.marca + '" loading="lazy" decoding="async" draggable="false">' +
        "</figure>";
    });
    html += "</div>" +
      '<button type="button" class="lb__nav lb__nav--next" aria-label="' + f.rotulo + ': próxima">' + SETA_D + "</button>" +
      '<p class="lb__caption" aria-live="polite"></p>' +
      '<button type="button" class="lb__3d" aria-label="Ver ' + f.rotulo.toLowerCase() + ' em 3D"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3zm0 0v9m0 0l8-4.5M12 12L4 7.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>Ver em 3D</button>' +
      "</div>";
  });
  html += "</div>";

  html += '<aside class="lb__card">' +
    '<p class="label">Provador do Luke</p>' +
    '<p class="lb__title">Monte o seu look</p>' +
    '<p class="lb__hint">Arraste cada faixa para o lado e veja as combinações. Toque na peça do meio para girar em 3D.</p>' +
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
        el.classList.toggle("is-left", j < i);
        el.classList.toggle("is-right", j > i);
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
      el.addEventListener("click", function () {
        if (j === indice()) abrir3D(f.pecas[j], el.querySelector("img"));
        else irPara(j);
      });
    });
    row.querySelector(".lb__3d").addEventListener("click", function () {
      abrir3D(f.pecas[indice()], itens[indice()].querySelector("img"));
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

  /* ============================================================
     Visualizador 3D: gira a peça entre as fotos de cada ângulo
     ============================================================ */
  var v3d, cena, giro, foto, sombra, nomeEl, marcaEl, chipsEl, vistaEl, btnCima, btnBaixo, ultimoFoco;
  var estado = null; // { peca, lista, gi, vert }
  var animando = false;

  function criarViewer() {
    v3d = document.createElement("div");
    v3d.className = "v3d";
    v3d.hidden = true;
    v3d.setAttribute("role", "dialog");
    v3d.setAttribute("aria-modal", "true");
    v3d.setAttribute("aria-label", "Ver a peça em 3D");
    v3d.innerHTML =
      '<div class="v3d__backdrop" data-fechar></div>' +
      '<div class="v3d__panel">' +
      '<button type="button" class="v3d__close" data-fechar aria-label="Fechar">×</button>' +
      '<p class="label v3d__kicker">Provador do Luke · 3D</p>' +
      '<p class="v3d__name"></p><p class="v3d__brand"></p>' +
      '<div class="v3d__scene">' +
      '<div class="v3d__turn"><img class="v3d__img" alt="" draggable="false"></div>' +
      '<div class="v3d__shadow"></div>' +
      '<p class="v3d__view" aria-live="polite"></p>' +
      "</div>" +
      '<div class="v3d__pad">' +
      '<button type="button" class="v3d__btn v3d__btn--up" data-dir="up">' + SETA_E.replace("M15 5l-7 7 7 7", "M5 15l7-7 7 7") + '<span></span></button>' +
      '<button type="button" class="v3d__btn v3d__btn--left" data-dir="left" aria-label="Girar para a esquerda">' + SETA_E + "</button>" +
      '<button type="button" class="v3d__btn v3d__btn--right" data-dir="right" aria-label="Girar para a direita">' + SETA_D + "</button>" +
      '<button type="button" class="v3d__btn v3d__btn--down" data-dir="down">' + SETA_E.replace("M15 5l-7 7 7 7", "M5 9l7 7 7-7") + '<span></span></button>' +
      "</div>" +
      '<div class="v3d__chips" role="group" aria-label="Ângulos"></div>' +
      '<p class="v3d__tip">Arraste a peça para os lados para girar. Para cima e para baixo para ver de outros ângulos.</p>' +
      "</div>";
    document.body.appendChild(v3d);

    cena = v3d.querySelector(".v3d__scene");
    giro = v3d.querySelector(".v3d__turn");
    foto = v3d.querySelector(".v3d__img");
    sombra = v3d.querySelector(".v3d__shadow");
    nomeEl = v3d.querySelector(".v3d__name");
    marcaEl = v3d.querySelector(".v3d__brand");
    chipsEl = v3d.querySelector(".v3d__chips");
    vistaEl = v3d.querySelector(".v3d__view");
    btnCima = v3d.querySelector(".v3d__btn--up");
    btnBaixo = v3d.querySelector(".v3d__btn--down");

    v3d.addEventListener("click", function (e) {
      if (e.target.closest("[data-fechar]")) fechar3D();
      var b = e.target.closest(".v3d__btn");
      if (b) mover(b.getAttribute("data-dir"));
      var c = e.target.closest(".v3d__chip");
      if (c) irVista(c.getAttribute("data-vista"));
    });

    document.addEventListener("keydown", function (e) {
      if (v3d.hidden) return;
      if (e.key === "Escape") fechar3D();
      else if (e.key === "ArrowLeft") { e.preventDefault(); mover("left"); }
      else if (e.key === "ArrowRight") { e.preventDefault(); mover("right"); }
      else if (e.key === "ArrowUp") { e.preventDefault(); mover("up"); }
      else if (e.key === "ArrowDown") { e.preventDefault(); mover("down"); }
      else if (e.key === "Tab") prenderFoco(e);
    });

    /* arrastar para girar (mouse e dedo) */
    var arr = null;
    cena.addEventListener("pointerdown", function (e) {
      if (animando) return;
      arr = { x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
      cena.setPointerCapture(e.pointerId);
      giro.style.transition = "none";
      cena.classList.add("is-dragging");
    });
    cena.addEventListener("pointermove", function (e) {
      if (!arr) {
        // sem arrastar: a peça acompanha o cursor de leve
        if (e.pointerType === "mouse" && !animando) {
          var r = cena.getBoundingClientRect();
          var px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
          giro.style.transform = "rotateY(" + (px * 16).toFixed(1) + "deg) rotateX(" + (-py * 12).toFixed(1) + "deg)";
        }
        return;
      }
      arr.dx = e.clientX - arr.x;
      arr.dy = e.clientY - arr.y;
      var horizontal = Math.abs(arr.dx) >= Math.abs(arr.dy);
      var ry = horizontal ? Math.max(-80, Math.min(80, arr.dx * 0.45)) : 0;
      var rx = horizontal ? 0 : Math.max(-70, Math.min(70, -arr.dy * 0.45));
      giro.style.transform = "rotateY(" + ry + "deg) rotateX(" + rx + "deg)";
      sombra.style.transform = "scaleX(" + (1 - Math.abs(ry) / 200) + ")";
    });
    function soltar() {
      if (!arr) return;
      var a = arr;
      arr = null;
      cena.classList.remove("is-dragging");
      giro.style.transition = "";
      var horizontal = Math.abs(a.dx) >= Math.abs(a.dy);
      if (horizontal && Math.abs(a.dx) > 50) mover(a.dx < 0 ? "right" : "left");
      else if (!horizontal && Math.abs(a.dy) > 50) mover(a.dy > 0 ? "up" : "down");
      else voltarAoCentro();
    }
    cena.addEventListener("pointerup", soltar);
    cena.addEventListener("pointercancel", soltar);
    cena.addEventListener("pointerleave", function () {
      if (!arr && !animando) voltarAoCentro();
    });
  }

  function src(peca, vista) {
    return IMG + peca.id + "-" + vista + ".webp";
  }

  function vistasDe(peca) {
    var V = VISTAS[peca.tipo];
    return {
      giro: peca.semCostas ? ["frente"] : V.giro,
      cima: V.cima,
      baixo: V.baixo,
    };
  }

  function vistaAtual() {
    var s = estado;
    if (s.vert === 1) return s.lista.cima;
    if (s.vert === -1) return s.lista.baixo;
    return s.lista.giro[s.gi];
  }

  function voltarAoCentro() {
    giro.style.transform = "rotateY(0deg) rotateX(0deg)";
    sombra.style.transform = "";
  }

  /* gira até 90° (a peça "some de lado"), troca a foto e volta do outro lado */
  function trocar(novaVista, eixo, sinal) {
    if (animando) return;
    animando = true;
    var fora = eixo === "y" ? "rotateY(" + 90 * sinal + "deg)" : "rotateX(" + 90 * sinal + "deg)";
    var dentro = eixo === "y" ? "rotateY(" + -90 * sinal + "deg)" : "rotateX(" + -90 * sinal + "deg)";
    giro.style.transition = "transform .22s cubic-bezier(.5,0,.9,.6)";
    giro.style.transform = fora;
    sombra.style.transform = eixo === "y" ? "scaleX(.45)" : "scaleX(.8)";
    setTimeout(function () {
      foto.src = src(estado.peca, novaVista);
      giro.style.transition = "none";
      giro.style.transform = dentro;
      setTimeout(function () {
        giro.style.transition = "transform .42s cubic-bezier(.2,.9,.25,1.15)";
        giro.style.transform = "rotateY(0deg) rotateX(0deg)";
        sombra.style.transform = "";
        setTimeout(function () { giro.style.transition = ""; animando = false; }, 430);
      }, 30);
      atualizarInfo();
    }, 230);
  }

  function mover(dir) {
    if (!estado || animando) return;
    var s = estado, n = s.lista.giro.length;
    if (dir === "left" || dir === "right") {
      if (s.vert !== 0) { s.vert = 0; trocar(vistaAtual(), "x", dir === "left" ? 1 : -1); return; }
      if (n < 2) { voltarAoCentro(); return; }
      s.gi = (s.gi + (dir === "right" ? 1 : -1) + n) % n;
      trocar(vistaAtual(), "y", dir === "right" ? -1 : 1);
    } else if (dir === "up") {
      // ver de cima: a parte de cima da peça vem na sua direção
      if (s.vert === -1) { s.vert = 0; trocar(vistaAtual(), "x", -1); }
      else if (s.vert === 0 && s.lista.cima) { s.vert = 1; trocar(vistaAtual(), "x", -1); }
      else voltarAoCentro();
    } else if (dir === "down") {
      if (s.vert === 1) { s.vert = 0; trocar(vistaAtual(), "x", 1); }
      else if (s.vert === 0 && s.lista.baixo) { s.vert = -1; trocar(vistaAtual(), "x", 1); }
      else voltarAoCentro();
    }
  }

  function irVista(v) {
    if (!estado || animando || v === vistaAtual()) return;
    var s = estado, l = s.lista;
    if (v === l.cima) { s.vert = 1; trocar(v, "x", -1); return; }
    if (v === l.baixo) { s.vert = -1; trocar(v, "x", 1); return; }
    var alvo = l.giro.indexOf(v), eixo = s.vert !== 0 ? "x" : "y";
    var sinal = eixo === "x" ? (s.vert === 1 ? 1 : -1) : (alvo > s.gi ? -1 : 1);
    s.vert = 0;
    s.gi = alvo;
    trocar(v, eixo, sinal);
  }

  function atualizarInfo() {
    var s = estado, v = vistaAtual(), l = s.lista;
    vistaEl.textContent = NOMES_VISTA[v];
    chipsEl.querySelectorAll(".v3d__chip").forEach(function (c) {
      var on = c.getAttribute("data-vista") === v;
      c.classList.toggle("is-on", on);
      c.setAttribute("aria-pressed", on ? "true" : "false");
    });
    // os botões de cima/baixo dizem o que vão mostrar
    var up = s.vert === -1 ? NOMES_VISTA[l.giro[s.gi]] : (s.vert === 0 && l.cima ? NOMES_VISTA[l.cima] : "");
    var down = s.vert === 1 ? NOMES_VISTA[l.giro[s.gi]] : (s.vert === 0 && l.baixo ? NOMES_VISTA[l.baixo] : "");
    btnCima.querySelector("span").textContent = up;
    btnBaixo.querySelector("span").textContent = down;
    var temVertical = !!(l.cima || l.baixo);
    btnCima.hidden = !temVertical;
    btnBaixo.hidden = !temVertical;
    btnCima.disabled = !up;
    btnBaixo.disabled = !down;
    btnCima.setAttribute("aria-label", up ? "Ver: " + up : "Sem outro ângulo");
    btnBaixo.setAttribute("aria-label", down ? "Ver: " + down : "Sem outro ângulo");
    var lados = l.giro.length > 1;
    v3d.querySelector(".v3d__btn--left").disabled = !lados;
    v3d.querySelector(".v3d__btn--right").disabled = !lados;
  }

  function abrir3D(peca, origem) {
    if (!v3d) criarViewer();
    var lista = vistasDe(peca);
    estado = { peca: peca, lista: lista, gi: 0, vert: 0 };
    v3d.classList.toggle("v3d--sapato", peca.tipo === "sapato");
    nomeEl.textContent = peca.nome;
    marcaEl.textContent = peca.marca;
    foto.src = src(peca, lista.giro[0]);
    foto.alt = peca.nome + ", " + peca.marca;

    var todas = lista.giro.concat(lista.cima ? [lista.cima] : [], lista.baixo ? [lista.baixo] : []);
    chipsEl.innerHTML = todas.map(function (v) {
      return '<button type="button" class="v3d__chip" data-vista="' + v + '" aria-pressed="false">' + NOMES_VISTA[v] + "</button>";
    }).join("");
    todas.forEach(function (v) { var i = new Image(); i.src = src(peca, v); }); // pré-carrega
    chipsEl.hidden = todas.length < 2;
    v3d.querySelector(".v3d__tip").textContent = todas.length < 2
      ? "A loja só publicou a foto da frente desta peça. Arraste para inclinar."
      : (lista.cima || lista.baixo
        ? "Arraste a peça para os lados para girar. Para cima e para baixo para ver de cima e a sola."
        : "Arraste a peça para os lados para ver a frente e as costas.");

    atualizarInfo();
    ultimoFoco = origem || document.activeElement;
    v3d.hidden = false;
    document.body.classList.add("no-scroll");
    // entrada: a peça chega girando
    giro.style.transition = "none";
    giro.style.transform = "rotateY(-70deg) scale(.85)";
    setTimeout(function () {
      giro.style.transition = "transform .6s cubic-bezier(.2,.9,.25,1.1)";
      giro.style.transform = "rotateY(0deg) rotateX(0deg)";
      v3d.classList.add("is-open");
      setTimeout(function () { giro.style.transition = ""; }, 620);
    }, 20);
    v3d.querySelector(".v3d__close").focus();
  }

  function fechar3D() {
    if (!v3d || v3d.hidden) return;
    v3d.classList.remove("is-open");
    document.body.classList.remove("no-scroll");
    setTimeout(function () { v3d.hidden = true; }, 200);
    if (ultimoFoco && ultimoFoco.focus) {
      var alvo = ultimoFoco.closest ? (ultimoFoco.closest(".lb__row") || {}).querySelector : null;
      var btn = alvo ? ultimoFoco.closest(".lb__row").querySelector(".lb__3d") : ultimoFoco;
      (btn || ultimoFoco).focus();
    }
  }

  function prenderFoco(e) {
    var f = v3d.querySelectorAll("button:not([disabled])");
    if (!f.length) return;
    var primeiro = f[0], ultimo = f[f.length - 1];
    if (e.shiftKey && document.activeElement === primeiro) { e.preventDefault(); ultimo.focus(); }
    else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primeiro.focus(); }
  }
})();
