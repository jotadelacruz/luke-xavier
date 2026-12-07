(function () {
  "use strict";
  var C = window.LUKE_CONTATOS || {};

  /* dois e-mails: consultoria e agenciamento. Cada botão abre uma mensagem já preenchida. */
  window.linkContato = function (tipo, mensagem) {
    var c = C[tipo];
    if (!c || !c.email) return null;
    return "mailto:" + c.email + "?subject=" + encodeURIComponent(c.assunto || "Contato pelo site") +
      "&body=" + encodeURIComponent(mensagem || c.mensagem || "");
  };
  document.querySelectorAll("[data-contato]").forEach(function (el) {
    var url = window.linkContato(el.getAttribute("data-contato"));
    if (url) el.href = url;
    else if (!el.getAttribute("href")) el.setAttribute("href", "#contato");
  });
  /* endereços escritos na página (para quem não usa programa de e-mail) */
  document.querySelectorAll("[data-endereco]").forEach(function (el) {
    var c = C[el.getAttribute("data-endereco")];
    if (c && c.email) el.textContent = c.email;
  });
  document.querySelectorAll("[data-copiar]").forEach(function (b) {
    b.addEventListener("click", function () {
      var c = C[b.getAttribute("data-copiar")];
      if (!c || !navigator.clipboard) return;
      var texto = b.textContent;
      navigator.clipboard.writeText(c.email).then(function () {
        b.textContent = "Copiado!";
        setTimeout(function () { b.textContent = texto; }, 1800);
      });
    });
  });
  /* botão de e-mail da área de marcas */
  document.querySelectorAll("[data-email]").forEach(function (el) {
    var url = window.linkContato("comercial");
    if (url) el.href = url;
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
