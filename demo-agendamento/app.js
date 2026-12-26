const state = {
  config: null,
  selectedServiceIds: new Set(),
  selectedSlot: null,
};

function formatMoney(value) {
  const currency = state.config?.business?.currency || "R$";
  return `${currency} ${Number(value).toFixed(2).replace(".", ",")}`;
}

function formatDateBr(isoDate) {
  if (!isoDate) return "";
  const [y, m, d] = isoDate.split("-");
  return `${d}/${m}/${y}`;
}

function applyHeader() {
  const { business } = state.config;
  document.title = `${business.name} — Agendamento`;
  if (business.primaryColor) {
    document.documentElement.style.setProperty("--primary", business.primaryColor);
  }
  if (business.accentColor) {
    document.documentElement.style.setProperty("--accent", business.accentColor);
  }
  document.getElementById("biz-name").textContent = business.name;
  document.getElementById("biz-tagline").textContent = business.tagline || "";
  document.getElementById("biz-address").textContent = business.address ? `📍 ${business.address}` : "";
}

function renderServices() {
  const container = document.getElementById("services-list");
  container.innerHTML = "";

  state.config.services.forEach((srv) => {
    const isSelected = state.selectedServiceIds.has(srv.id);
    const el = document.createElement("div");
    el.className = `service-item ${isSelected ? "selected" : ""}`;
    el.innerHTML = `
      <div class="service-emoji">${srv.emoji || "✨"}</div>
      <div class="service-info">
        <div class="service-top">
          <span class="service-name"></span>
          ${srv.badge ? `<span class="badge"></span>` : ""}
        </div>
        <p class="service-desc"></p>
        <div class="service-meta">
          <span>⏱️ ${srv.durationMin} min</span>
          <span>${formatMoney(srv.price)}</span>
        </div>
      </div>
    `;
    el.querySelector(".service-name").textContent = srv.name;
    if (srv.badge) el.querySelector(".badge").textContent = srv.badge;
    el.querySelector(".service-desc").textContent = srv.description || "";

    el.addEventListener("click", () => {
      if (state.selectedServiceIds.has(srv.id)) {
        state.selectedServiceIds.delete(srv.id);
      } else {
        state.selectedServiceIds.add(srv.id);
      }
      renderServices();
      updateSummary();
    });

    container.appendChild(el);
  });
}

function renderProfessionals() {
  const select = document.getElementById("pro-select");
  select.innerHTML = "";
  state.config.professionals.forEach((pro) => {
    const opt = document.createElement("option");
    opt.value = pro;
    opt.textContent = pro;
    select.appendChild(opt);
  });
}

function renderSlots() {
  const grid = document.getElementById("slots-grid");
  grid.innerHTML = "";
  state.config.timeSlots.forEach((slot) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `slot-btn ${state.selectedSlot === slot ? "active" : ""}`;
    btn.textContent = slot;
    btn.addEventListener("click", () => {
      state.selectedSlot = slot;
      renderSlots();
    });
    grid.appendChild(btn);
  });
}

function setDefaultDate() {
  const input = document.getElementById("date-input");
  const today = new Date().toISOString().split("T")[0];
  input.min = today;
  input.value = today;
}

function updateSummary() {
  const selected = state.config.services.filter((s) => state.selectedServiceIds.has(s.id));
  const totalMin = selected.reduce((sum, s) => sum + s.durationMin, 0);
  const totalPrice = selected.reduce((sum, s) => sum + s.price, 0);

  document.getElementById("total-duration").textContent = `${totalMin} min`;
  document.getElementById("total-price").textContent = formatMoney(totalPrice);
}

function bindForm() {
  document.getElementById("booking-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const warning = document.getElementById("booking-warning");
    const selected = state.config.services.filter((s) => state.selectedServiceIds.has(s.id));

    if (selected.length === 0) {
      warning.textContent = "Selecione pelo menos 1 serviço.";
      warning.classList.remove("hidden");
      return;
    }
    if (!state.selectedSlot) {
      warning.textContent = "Escolha um horário preferido.";
      warning.classList.remove("hidden");
      return;
    }
    warning.classList.add("hidden");

    const name = document.getElementById("client-name").value.trim();
    const pro = document.getElementById("pro-select").value;
    const date = formatDateBr(document.getElementById("date-input").value);
    const notes = document.getElementById("client-notes").value.trim();
    const totalPrice = selected.reduce((sum, s) => sum + s.price, 0);
    const totalMin = selected.reduce((sum, s) => sum + s.durationMin, 0);

    const lines = [
      `*Solicitação de Agendamento — ${state.config.business.name}*`,
      "",
      `*Cliente:* ${name}`,
      `*Serviços:*`,
      ...selected.map((s) => `• ${s.name} (${formatMoney(s.price)})`),
      "",
      `*Profissional:* ${pro}`,
      `*Data:* ${date}`,
      `*Horário:* ${state.selectedSlot}`,
      `*Duração estimada:* ${totalMin} min`,
      `*Total:* ${formatMoney(totalPrice)}`,
    ];
    if (notes) lines.push(`*Obs.:* ${notes}`);

    const phone = state.config.business.whatsapp.replace(/\D/g, "");
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(url, "_blank", "noopener");
  });
}

async function init() {
  const res = await fetch("./config.json");
  state.config = await res.json();

  applyHeader();
  renderServices();
  renderProfessionals();
  renderSlots();
  setDefaultDate();
  updateSummary();
  bindForm();
}

init();
