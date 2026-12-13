// Envío de formularios sin recargar la página.
// Los endpoints /api/subscribe y /api/cv son funciones serverless (carpeta /functions).
(function () {
  document.querySelectorAll("form[data-endpoint]").forEach(function (form) {
    var msg = form.querySelector(".form-msg");
    var btn = form.querySelector("button[type=submit]");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      msg.className = "form-msg";
      var file = form.querySelector("input[type=file]");
      if (file && file.files[0] && file.files[0].size > 5 * 1024 * 1024) {
        msg.textContent = form.dataset.msgSize;
        msg.className = "form-msg err";
        return;
      }
      var label = btn.textContent;
      btn.disabled = true;
      btn.textContent = form.dataset.msgSending;
      fetch(form.dataset.endpoint, { method: "POST", body: new FormData(form) })
        .then(function (r) {
          if (!r.ok) throw new Error(r.status);
          msg.textContent = form.dataset.msgOk;
          msg.className = "form-msg ok";
          form.reset();
          if (window.gtag) window.gtag("event", "generate_lead", { form: form.id });
        })
        .catch(function () {
          msg.textContent = form.dataset.msgErr;
          msg.className = "form-msg err";
        })
        .finally(function () {
          btn.disabled = false;
          btn.textContent = label;
        });
    });
  });
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
