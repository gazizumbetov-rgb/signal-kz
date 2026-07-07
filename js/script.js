(function () {
  "use strict";

  // ---------- Audience switch (hero + tariffs section) ----------
  var audienceButtons = document.querySelectorAll(".audience-btn");
  var tariffPanels = document.querySelectorAll(".tariff-grid[data-panel]");
  var tariffOptgroups = document.querySelectorAll("#tariff-select optgroup");
  var clientTypeRadios = document.querySelectorAll('input[name="client-type"]');

  function setAudience(audience) {
    audienceButtons.forEach(function (btn) {
      var active = btn.dataset.audience === audience;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    tariffPanels.forEach(function (panel) {
      panel.hidden = panel.dataset.panel !== audience;
    });

    tariffOptgroups.forEach(function (group) {
      group.hidden = group.dataset.group !== audience;
    });

    clientTypeRadios.forEach(function (radio) {
      radio.checked = radio.value === audience;
    });

    updateNameLabel(audience);
    var select = document.getElementById("tariff-select");
    var firstVisibleOption = select.querySelector(
      'optgroup[data-group="' + audience + '"] option'
    );
    if (firstVisibleOption) select.value = firstVisibleOption.textContent;
  }

  audienceButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setAudience(btn.dataset.audience);
    });
  });

  clientTypeRadios.forEach(function (radio) {
    radio.addEventListener("change", function () {
      setAudience(radio.value);
    });
  });

  function updateNameLabel(audience) {
    var label = document.getElementById("request-name-label");
    var input = document.getElementById("request-name");
    if (audience === "business") {
      label.textContent = "Название компании";
      input.placeholder = "ТОО «Ваша компания»";
    } else {
      label.textContent = "Имя";
      input.placeholder = "Как к вам обращаться";
    }
  }

  // ---------- Tariff card "Подключить" -> prefill request form ----------
  document.querySelectorAll(".tariff-select").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var tariff = btn.dataset.tariff;
      var isBusiness = tariff.indexOf("юр.") !== -1;
      setAudience(isBusiness ? "business" : "person");

      var select = document.getElementById("tariff-select");
      select.value = tariff;

      document.getElementById("request").scrollIntoView({ behavior: "smooth" });
    });
  });

  // ---------- Request form submit (mock, no backend in MVP) ----------
  var form = document.getElementById("request-form");
  var success = document.getElementById("form-success");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    success.hidden = false;
    form.querySelectorAll("input[type=text], input[type=tel]").forEach(function (input) {
      input.value = "";
    });
    setTimeout(function () {
      success.hidden = true;
    }, 6000);
  });

  // ---------- Mobile nav (burger placeholder for future nav drawer) ----------
  var burger = document.getElementById("burger");
  if (burger) {
    burger.addEventListener("click", function () {
      document.body.classList.toggle("nav-open");
    });
  }

  // ---------- Animated network diagram (hero background) ----------
  var canvas = document.getElementById("net-canvas");
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var nodes = [];
    var width, height;
    var NODE_COUNT = 46;
    var LINK_DIST = 140;
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function resize() {
      var rect = canvas.parentElement.getBoundingClientRect();
      width = canvas.width = rect.width;
      height = canvas.height = rect.height;
    }

    function initNodes() {
      nodes = [];
      for (var i = 0; i < NODE_COUNT; i++) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3
        });
      }
    }

    function step() {
      ctx.clearRect(0, 0, width, height);

      nodes.forEach(function (n) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;
      });

      for (var i = 0; i < nodes.length; i++) {
        for (var j = i + 1; j < nodes.length; j++) {
          var dx = nodes[i].x - nodes[j].x;
          var dy = nodes[i].y - nodes[j].y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < LINK_DIST) {
            ctx.strokeStyle = "rgba(33, 224, 176, " + (1 - dist / LINK_DIST) * 0.35 + ")";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();
          }
        }
      }

      nodes.forEach(function (n) {
        ctx.fillStyle = "rgba(33, 224, 176, 0.8)";
        ctx.beginPath();
        ctx.arc(n.x, n.y, 2, 0, Math.PI * 2);
        ctx.fill();
      });

      if (!reduceMotion) requestAnimationFrame(step);
    }

    resize();
    initNodes();
    step();

    window.addEventListener("resize", function () {
      resize();
      initNodes();
      if (reduceMotion) step();
    });
  }
})();
