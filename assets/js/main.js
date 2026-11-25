(function () {
  "use strict";

  var C = window.LUKE_CONTATOS || {};

  /* ---------- Links de contato (dois WhatsApps) ---------- */
  function linkWhats(tipo) {
    var c = C[tipo];
    if (!c || !c.whatsapp) return null;
    var num = String(c.whatsapp).replace(/\D/g, "");
    return "https://wa.me/" + num + "?text=" + encodeURIComponent(c.mensagem || "");
  }

  document.querySelectorAll("[data-contato]").forEach(function (el) {
    var tipo = el.getAttribute("data-contato");
    var url = linkWhats(tipo);
    if (url) {
      el.href = url;
      el.target = "_blank";
      el.rel = "noopener";
    } else {
      el.href = "#contato";
      el.setAttribute("data-pendente", "");
    }
  });

  document.querySelectorAll("[data-email]").forEach(function (el) {
    var email = C.comercial && C.comercial.email;
    if (!email) return;
    el.href = "mailto:" + email;
    if (!el.textContent.trim()) el.textContent = email;
  });

  document.querySelectorAll("[data-instagram]").forEach(function (el) {
    if (C.instagram) {
      el.href = C.instagram;
      el.target = "_blank";
      el.rel = "noopener";
    }
  });

  /* ---------- Botão flutuante: escolher qual WhatsApp ---------- */
  var fab = document.querySelector(".fab");
  if (fab) {
    var toggle = fab.querySelector(".fab__toggle");
    toggle.addEventListener("click", function () {
      var aberto = fab.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", aberto ? "true" : "false");
    });
    document.addEventListener("click", function (e) {
      if (!fab.contains(e.target)) {
        fab.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        fab.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- Menu no celular ---------- */
  var navBtn = document.querySelector(".nav__burger");
  var header = document.querySelector(".header");
  if (navBtn && header) {
    navBtn.addEventListener("click", function () {
      var aberto = header.classList.toggle("is-open");
      navBtn.setAttribute("aria-expanded", aberto ? "true" : "false");
      document.body.classList.toggle("no-scroll", aberto);
    });
    header.querySelectorAll(".nav__links a").forEach(function (a) {
      a.addEventListener("click", function () {
        header.classList.remove("is-open");
        document.body.classList.remove("no-scroll");
        navBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- Pulseira da amizade: frase nova a cada visita ---------- */
  var FRASES = [
    "SEM MEDO",
    "LUKE'S VERSION",
    "O SEU ESTILO",
    "CLUBE DO BIGODE",
    "USE SEM MEDO",
    "ERA DO ESTILO",
    "DE PELOTAS PRA SP",
  ];
  var CORES = ["c1", "c2", "c3", "c4", "c5"];

  function montarPulseira(el, frase) {
    el.innerHTML = "";
    var letras = frase.split("");
    // contas lisas antes e depois
    function liso(n) {
      for (var i = 0; i < n; i++) {
        var b = document.createElement("span");
        b.className = "bead bead--plain " + CORES[(i + n) % CORES.length];
        b.setAttribute("aria-hidden", "true");
        el.appendChild(b);
      }
    }
    liso(4);
    letras.forEach(function (l) {
      var b = document.createElement("span");
      if (l === " ") {
        b.className = "bead bead--plain " + CORES[Math.floor(Math.random() * CORES.length)];
      } else {
        b.className = "bead bead--letter";
        b.textContent = l;
      }
      b.setAttribute("aria-hidden", "true");
      el.appendChild(b);
    });
    liso(4);
    el.setAttribute("aria-label", "Pulseira da amizade: " + frase);
  }

  var pulseiras = document.querySelectorAll("[data-pulseira]");
  if (pulseiras.length) {
    var idx = Math.floor(Math.random() * FRASES.length);
    pulseiras.forEach(function (el, i) {
      var fixa = el.getAttribute("data-pulseira");
      montarPulseira(el, fixa || FRASES[(idx + i) % FRASES.length]);
    });
  }

  /* ---------- Ano no rodapé ---------- */
  document.querySelectorAll("[data-ano]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Aparecer ao rolar ---------- */
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    document.querySelectorAll(".reveal").forEach(function (el) {
      io.observe(el);
    });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) {
      el.classList.add("is-in");
    });
  }
})();
