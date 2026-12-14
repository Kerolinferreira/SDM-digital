/* SDM Digital — formulário acessível de proposta */
(function () {
  "use strict";
  var form = document.getElementById("form-proposta");
  if (!form) return;
  var status = document.getElementById("status-form");
  var select = document.getElementById("interesse");

  // Botões dos pacotes pré-selecionam a opção no formulário
  document.querySelectorAll("[data-pacote]").forEach(function (a) {
    a.addEventListener("click", function () {
      var alvo = "Pacote " + a.getAttribute("data-pacote");
      for (var i = 0; i < select.options.length; i++) {
        if (select.options[i].text === alvo) { select.selectedIndex = i; break; }
      }
    });
  });

  function campoDe(el) { return document.getElementById("erro-" + el.id); }
  function mostrarErro(el, ligado) {
    var msg = campoDe(el);
    if (msg) msg.classList.toggle("visivel", ligado);
    if (ligado) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid");
  }
  function valido(el) {
    var v = (el.type === "checkbox") ? el.checked : el.value.trim();
    if (!v) return false;
    if (el.id === "whatsapp") {
      var d = el.value.replace(/\D/g, "");
      if (d.indexOf("55") === 0 && d.length > 11) d = d.slice(2);
      return d.length === 10 || d.length === 11;
    }
    if (el.id === "email") return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value.trim());
    return true;
  }
  var obrigatorios = Array.prototype.slice.call(form.querySelectorAll("[required]"));
  obrigatorios.forEach(function (el) {
    el.addEventListener("blur", function () { if (el.value || el.type === "checkbox") mostrarErro(el, !valido(el)); });
    el.addEventListener("input", function () { if (el.getAttribute("aria-invalid")) mostrarErro(el, !valido(el)); });
    el.addEventListener("change", function () { if (el.getAttribute("aria-invalid")) mostrarErro(el, !valido(el)); });
  });

  function aviso(tipo, html) {
    status.className = "status " + tipo;
    status.innerHTML = html;
    status.focus();
  }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    status.className = "status"; status.textContent = "";
    var primeiro = null, erros = 0;
    obrigatorios.forEach(function (el) {
      var ruim = !valido(el);
      mostrarErro(el, ruim);
      if (ruim) { erros++; if (!primeiro) primeiro = el; }
    });
    if (erros) {
      aviso("falha", "Faltam informações em " + erros + (erros === 1 ? " campo" : " campos") + ". Corrija o que está marcado e envie novamente.");
      primeiro.focus();
      return;
    }
    var botao = form.querySelector("button[type=submit]");
    botao.disabled = true; botao.textContent = "Enviando...";
    var dados = new URLSearchParams(new FormData(form)).toString();
    fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: dados })
      .then(function (r) {
        if (!r.ok) throw new Error("falha");
        form.reset();
        aviso("ok", "Pedido enviado! Recebemos as suas informações e vamos entrar em contato em breve.");
      })
      .catch(function () {
        aviso("falha", "Não conseguimos enviar agora. Tente de novo ou fale conosco pelo WhatsApp: <a href=\"https://wa.me/5511917971811\">(11) 91797-1811</a>.");
      })
      .then(function () { botao.disabled = false; botao.textContent = "Enviar pedido de proposta"; });
  });
})();
