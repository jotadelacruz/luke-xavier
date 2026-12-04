(function () {
  "use strict";
  var C = window.LUKE_CONTATOS || {};

  /* dois WhatsApps: cada botão vai para o seu. Sem número, leva ao contato. */
  window.linkWhats = function (tipo, mensagem) {
    var c = C[tipo];
    if (!c || !c.whatsapp) return null;
    return "https://wa.me/" + String(c.whatsapp).replace(/\D/g, "") + "?text=" + encodeURIComponent(mensagem || c.mensagem || "");
  };
  document.querySelectorAll("[data-contato]").forEach(function (el) {
    var url = window.linkWhats(el.getAttribute("data-contato"));
    if (url) { el.href = url; el.target = "_blank"; el.rel = "noopener"; }
    else if (!el.getAttribute("href")) el.setAttribute("href", "#contato");
  });
  document.querySelectorAll("[data-email]").forEach(function (el) {
    var e = C.comercial && C.comercial.email;
    if (e) el.href = "mailto:" + e;
  });
  document.querySelectorAll("[data-instagram]").forEach(function (el) {
    if (C.instagram) { el.href = C.instagram; el.target = "_blank"; el.rel = "noopener"; }
  });

  /* cabeçalho: transparente no topo, sólido ao rolar */
  var nav = document.querySelector(".nav");
  var bar = document.querySelector(".preview-bar");
  function onScroll() {
    var h = bar ? bar.offsetHeight : 0;
    nav.classList.toggle("is-solid", window.scrollY > Math.max(h, 30));
    document.documentElement.style.setProperty("--bar-h", Math.max(h - window.scrollY, 0) + "px");
  }
  if (nav) {
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();
  }

  /* menu do celular */
  var sheet = document.querySelector(".sheet");
  var abrir = document.querySelector(".burger-btn");
  if (sheet && abrir) {
    var fechar = sheet.querySelector("[data-close]");
    var set = function (on) {
      sheet.classList.toggle("is-open", on);
      document.body.classList.toggle("menu-open", on);
      abrir.setAttribute("aria-expanded", on ? "true" : "false");
    };
    abrir.addEventListener("click", function () { set(true); fechar.focus(); });
    fechar.addEventListener("click", function () { set(false); abrir.focus(); });
    sheet.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { set(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") set(false); });
  }

  /* filtros da página de conteúdo */
  var filtros = document.querySelectorAll("[data-filtro]");
  filtros.forEach(function (b) {
    b.addEventListener("click", function () {
      var f = b.getAttribute("data-filtro");
      filtros.forEach(function (x) {
        x.classList.toggle("chip--on", x === b);
        x.setAttribute("aria-pressed", x === b ? "true" : "false");
      });
      document.querySelectorAll("[data-cat]").forEach(function (t) {
        t.style.display = f === "todos" || t.getAttribute("data-cat") === f ? "" : "none";
      });
    });
  });
})();
