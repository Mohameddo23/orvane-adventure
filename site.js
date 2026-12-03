let orvaneTrips = [];
let orvaneProducts = [];
let cart = [];

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.remove("show"), 2600);
}

async function loadContent() {
  try {
    const [tripsRes, productsRes] = await Promise.all([
      fetch("/content/trips.json", { cache: "no-store" }),
      fetch("/content/products.json", { cache: "no-store" })
    ]);
    if (tripsRes.ok) {
      const tripsData = await tripsRes.json();
      orvaneTrips = Array.isArray(tripsData.items) ? tripsData.items : [];
    }
    if (productsRes.ok) {
      const productsData = await productsRes.json();
      orvaneProducts = Array.isArray(productsData.items) ? productsData.items : [];
    }
  } catch (err) {
    console.info("Chargement des données JSON indisponible en local sans serveur.");
  }

  renderTrips();
  populateTripSelect();
  renderProducts();
}

function formatRoute(trip) {
  const departure = trip.departure || trip.location || "";
  const destination = trip.destination || "";
  if (departure && destination) {
    return `Départ : ${departure} → Destination : ${destination}`;
  }
  return departure || destination || "Itinéraire à préciser";
}

function formatPrice(price) {
  if (price === undefined || price === null || price === "") return "Prix sur demande";
  const num = Number(price);
  if (!Number.isNaN(num) && String(price).trim() !== "") {
    return `${num} DA / personne`;
  }
  return String(price);
}

function selectTripForBooking(trip) {
  const select = document.getElementById("bookingTripSelect");
  const dateInput = document.getElementById("bookingTripDate");
  const priceInput = document.getElementById("bookingTripPrice");
  const participantsInput = document.getElementById("bookingParticipants");
  const summary = document.getElementById("selectedTripSummary");

  const remaining = Math.max(0, Number(trip.remaining ?? trip.seats ?? 0));
  const label = `${trip.title} — ${trip.date || ""}`.trim();

  if (select) {
    let exists = Array.from(select.options).some((opt) => opt.value === label);
    if (!exists) {
      const opt = document.createElement("option");
      opt.value = label;
      opt.textContent = label;
      select.appendChild(opt);
    }
    select.value = label;
  }

  if (dateInput) dateInput.value = trip.date || "";
  if (priceInput) priceInput.value = formatPrice(trip.price);
  if (participantsInput) {
    participantsInput.max = remaining > 0 ? String(remaining) : "";
    if (remaining > 0 && Number(participantsInput.value) > remaining) {
      participantsInput.value = String(remaining);
    }
  }

  if (summary) {
    summary.innerHTML = `<b>Sortie sélectionnée</b><span>${escapeHTML(trip.title)} · ${escapeHTML(trip.date || "")} · ${escapeHTML(formatPrice(trip.price))} · ${remaining} place(s) restante(s)</span>`;
  }

  const section = document.getElementById("reservation");
  section?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderTrips() {
  const host = document.getElementById("tripsGrid");
  if (!host) return;

  const activeTrips = orvaneTrips.filter((t) => t && t.active !== false);

  if (!activeTrips.length) {
    host.innerHTML = '<p class="muted">Aucune sortie disponible pour le moment.</p>';
    return;
  }

  host.innerHTML = activeTrips.map((trip, index) => {
    const remaining = Math.max(0, Number(trip.remaining ?? trip.seats ?? 0));
    const isAvailable = remaining > 0;
    const imageSrc = trip.image ? escapeHTML(trip.image) : "https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=1000&q=80";

    return `
      <article class="trip-card">
        <div class="trip-image">
          <img src="${imageSrc}" alt="${escapeHTML(trip.title)}" loading="lazy">
          <span class="trip-tag">${isAvailable ? "Places disponibles" : "Complet"}</span>
        </div>
        <div class="trip-info">
          <p class="trip-date">${escapeHTML(trip.date || "Date à venir")}</p>
          <h3>${escapeHTML(trip.title || "Sortie ORVANE CREW")}</h3>
          <p>${escapeHTML(trip.description || "")}</p>
          <div class="trip-route">${escapeHTML(formatRoute(trip))}</div>
          <div class="trip-meta">
            <span>Tarif</span>
            <b>${escapeHTML(formatPrice(trip.price))}</b>
          </div>
          <p class="trip-seats">${isAvailable ? `${remaining} place(s) disponible(s)` : "Complet (0 place disponible)"}</p>
          <button class="button primary book-trip" data-trip-index="${index}" ${isAvailable ? "" : "disabled"}>
            Réserver ma place
          </button>
        </div>
      </article>
    `;
  }).join("");

  host.querySelectorAll("[data-trip-index]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.tripIndex);
      const chosen = activeTrips[idx];
      if (chosen) selectTripForBooking(chosen);
    });
  });
}

function populateTripSelect() {
  const select = document.getElementById("bookingTripSelect");
  if (!select) return;

  const currentVal = select.value;
  const availableTrips = orvaneTrips.filter((t) => {
    if (!t || t.active === false) return false;
    const remaining = Math.max(0, Number(t.remaining ?? t.seats ?? 0));
    return remaining > 0;
  });

  select.innerHTML = '<option value="">Sélectionnez une sortie disponible</option>';
  availableTrips.forEach((trip) => {
    const label = `${trip.title} — ${trip.date || ""}`.trim();
    const opt = document.createElement("option");
    opt.value = label;
    opt.textContent = `${label} (${formatPrice(trip.price)})`;
    select.appendChild(opt);
  });

  if (currentVal && Array.from(select.options).some((o) => o.value === currentVal)) {
    select.value = currentVal;
  }

  select.addEventListener("change", () => {
    const match = availableTrips.find((t) => `${t.title} — ${t.date || ""}`.trim() === select.value);
    const summary = document.getElementById("selectedTripSummary");
    const dateInput = document.getElementById("bookingTripDate");
    const priceInput = document.getElementById("bookingTripPrice");
    const participantsInput = document.getElementById("bookingParticipants");

    if (match) {
      const remaining = Math.max(0, Number(match.remaining ?? match.seats ?? 0));
      if (dateInput) dateInput.value = match.date || "";
      if (priceInput) priceInput.value = formatPrice(match.price);
      if (participantsInput) participantsInput.max = String(remaining);
      if (summary) {
        summary.innerHTML = `<b>Sortie sélectionnée</b><span>${escapeHTML(match.title)} · ${escapeHTML(match.date || "")} · ${escapeHTML(formatPrice(match.price))} · ${remaining} place(s) restante(s)</span>`;
      }
    }
  });
}

function renderProducts() {
  const grid = document.getElementById("productGrid");
  if (!grid) return;

  const query = (document.getElementById("productSearch")?.value || "").trim().toLowerCase();
  const category = document.getElementById("categoryFilter")?.value || "all";

  const filtered = orvaneProducts.filter((p) => {
    if (!p || p.active === false) return false;
    const matchCategory = category === "all" || p.category === category;
    const text = `${p.name || ""} ${p.description || ""} ${p.category || ""}`.toLowerCase();
    const matchQuery = !query || text.includes(query);
    return matchCategory && matchQuery;
  });

  if (!filtered.length) {
    grid.innerHTML = '<p class="muted">Aucun produit disponible pour le moment.</p>';
    return;
  }

  grid.innerHTML = filtered.map((prod) => {
    const imgSrc = prod.image ? escapeHTML(prod.image) : "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80";
    const priceNum = Number(prod.price) || 0;
    return `
      <article class="product-card">
        <div class="product-photo">
          <img src="${imgSrc}" alt="${escapeHTML(prod.name)}" loading="lazy">
          <span class="product-category">${escapeHTML(prod.category || "Outdoor")}</span>
        </div>
        <div class="product-info">
          <h3>${escapeHTML(prod.name || "Produit ORVANE CREW")}</h3>
          <p class="product-desc">${escapeHTML(prod.description || "")}</p>
          <div class="product-bottom">
            <span class="product-price">${priceNum > 0 ? `${escapeHTML(priceNum)} DA` : escapeHTML(prod.price || "À définir")}</span>
            <button class="add-button" type="button" data-product-name="${escapeHTML(prod.name)}" data-product-price="${priceNum}" aria-label="Ajouter au panier">+</button>
          </div>
        </div>
      </article>
    `;
  }).join("");

  grid.querySelectorAll("[data-product-name]").forEach((btn) => {
    btn.addEventListener("click", () => {
      addToCart({
        name: btn.dataset.productName,
        price: Number(btn.dataset.productPrice) || 0
      });
    });
  });
}

function addToCart(item) {
  const existing = cart.find((c) => c.name === item.name);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ name: item.name, price: item.price, qty: 1 });
  }
  updateCartUI();
  showToast(`Ajouté au panier : ${item.name}`);
}

function removeFromCart(index) {
  cart.splice(index, 1);
  updateCartUI();
}

function updateCartUI() {
  const countEl = document.getElementById("cartCount");
  const itemsEl = document.getElementById("cartItems");
  const totalEl = document.getElementById("cartTotal");

  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  if (countEl) countEl.textContent = String(totalQty);
  if (totalEl) totalEl.textContent = `${totalAmount} DA`;

  if (!itemsEl) return;
  if (!cart.length) {
    itemsEl.innerHTML = '<p class="muted" style="color:#555560;">Votre panier est vide.</p>';
    return;
  }

  itemsEl.innerHTML = cart.map((item, idx) => `
    <div class="cart-row">
      <div>
        <b>${escapeHTML(item.name)}</b><br>
        <small>${item.qty} × ${item.price} DA</small>
      </div>
      <button class="cart-remove" type="button" data-remove="${idx}">Retirer</button>
    </div>
  `).join("");

  itemsEl.querySelectorAll("[data-remove]").forEach((btn) => {
    btn.addEventListener("click", () => removeFromCart(Number(btn.dataset.remove)));
  });
}

document.addEventListener("DOMContentLoaded", () => {
  loadContent();
  updateCartUI();

  document.getElementById("productSearch")?.addEventListener("input", renderProducts);
  document.getElementById("categoryFilter")?.addEventListener("change", renderProducts);

  const modal = document.getElementById("cartModal");
  document.getElementById("openCart")?.addEventListener("click", () => {
    modal?.classList.add("open");
    modal?.setAttribute("aria-hidden", "false");
  });
  document.getElementById("closeCart")?.addEventListener("click", () => {
    modal?.classList.remove("open");
    modal?.setAttribute("aria-hidden", "true");
  });
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) {
      modal.classList.remove("open");
      modal.setAttribute("aria-hidden", "true");
    }
  });

  document.getElementById("orderButton")?.addEventListener("click", () => {
    if (!cart.length) {
      showToast("Ajoutez au moins un produit avant d’envoyer une demande.");
      return;
    }
    const summary = cart.map((i) => `${i.name} (x${i.qty})`).join(", ");
    const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
    showToast(`Commande préparée (${total} DA). Contactez @orvane_adventure23 sur Instagram.`);
    console.info("Demande de commande :", summary, "Total :", total, "DA");
  });

  const form = document.getElementById("bookingForm");
  if (form) {
    form.addEventListener("submit", (e) => {
      const tripVal = document.getElementById("bookingTripSelect")?.value || "";
      const participantsVal = Number(document.getElementById("bookingParticipants")?.value || 0);
      if (!tripVal) {
        e.preventDefault();
        showToast("Veuillez choisir une sortie disponible.");
        return;
      }
      if (participantsVal < 1) {
        e.preventDefault();
        showToast("Le nombre de participants doit être au moins 1.");
      }
    });
  }

  document.getElementById("menuToggle")?.addEventListener("click", () => {
    document.getElementById("mainNav")?.classList.toggle("open");
  });
});