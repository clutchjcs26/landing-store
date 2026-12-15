const PRODUCTS = [
    { id: "pro-phone", cat: "smartphones", badge: "Mais vendido", name: "Pro Titanium 256GB", price: 785000, img: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=900&q=85", desc: "Câmara tripla 48MP, ecrã OLED 120Hz, 5G e acabamento em titânio." },
    { id: "nova-phone", cat: "smartphones", badge: "Custo-benefício", name: "Galaxy Ultra 5G 256GB", price: 620000, img: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=900&q=85", desc: "Ecrã AMOLED brilhante, carregamento super-rápido e 12 meses de garantia." },
    { id: "air-laptop", cat: "laptops", badge: "Para criadores", name: "UltraBook Pro 14\" M-Series", price: 1180000, img: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=85", desc: "16GB RAM, SSD 512GB NVMe, bateria até 18h e corpo em alumínio." },
    { id: "work-laptop", cat: "laptops", badge: "Trabalho & Estudos", name: "StudioBook 15\" i7", price: 790000, img: "https://images.unsplash.com/photo-1541807084-5c52b6b3adef?auto=format&fit=crop&w=900&q=85", desc: "Desempenho fluido para design, programação, Excel avançado e multitarefa." },
    { id: "anc-pods", cat: "audio", badge: "Cancelamento ativo", name: "AirSound Pro ANC", price: 125000, img: "https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?auto=format&fit=crop&w=900&q=85", desc: "Cancelamento ativo de ruído, modo transparência e estojo de carregamento sem fios." },
    { id: "watch-fit", cat: "audio", badge: "Smartwatch", name: "Chrono Watch Series 9", price: 185000, img: "https://images.unsplash.com/photo-1603791440384-56cd371ee9a7?auto=format&fit=crop&w=900&q=85", desc: "Chamadas no pulso, monitorização de saúde, GPS e resistência à água." },
    { id: "starter-kit", cat: "audio", badge: "Pack Poupança", name: "Kit Carregamento Rápido 65W + Capa", price: 48000, img: "https://images.unsplash.com/photo-1625723044792-44de16ccb4e9?auto=format&fit=crop&w=900&q=85", desc: "Carregador GaN 65W USB-C, cabo reforçado e proteção magnética." },
];

const STAGE_ITEMS = [
    { productId: "pro-phone", label: "Lançamento", title: "Pro Titanium 256GB", desc: "Câmara tripla profissional, ecrã OLED 120Hz e bateria para o dia inteiro.", price: "785.000 Kz", accent: "#38bdf8", glow: "rgba(56, 189, 248, 0.24)", image: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=1200&q=85" },
    { productId: "air-laptop", label: "Alta performance", title: "UltraBook Pro 14\"", desc: "Potência silenciosa com 16GB RAM e 512GB SSD para trabalhar de qualquer lugar.", price: "1.180.000 Kz", accent: "#a78bfa", glow: "rgba(167, 139, 250, 0.24)", image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1200&q=85" },
    { productId: "anc-pods", label: "Som imersivo", title: "AirSound Pro ANC", desc: "Isolamento acústico premium e até 30 horas de autonomia com estojo.", price: "125.000 Kz", accent: "#34d399", glow: "rgba(52, 211, 153, 0.24)", image: "https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?auto=format&fit=crop&w=1200&q=85" },
];

const FREE_SHIPPING_THRESHOLD = 150000;
const SHIPPING_FEE = 5000;

const cart = new Map();
let activeStage = 0;
let imgSlot = "a";
let currentFilter = "all";
let toastTimer = null;

function formatKz(n) {
    return `${n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")} Kz`;
}

function showToast(msg) {
    const toast = document.getElementById("toast");
    toast.textContent = msg;
    toast.classList.add("is-shown");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-shown"), 2400);
}

/* Stage */
const stageTabs = document.querySelectorAll(".stage-tab");
function setStage(idx) {
    activeStage = idx;
    const item = STAGE_ITEMS[idx];
    document.documentElement.style.setProperty("--stage-accent", item.accent);
    document.documentElement.style.setProperty("--stage-glow", item.glow);
    document.getElementById("stage-counter").textContent = `0${idx + 1} / 0${STAGE_ITEMS.length}`;
    document.getElementById("stage-label").textContent = item.label;
    document.getElementById("stage-title").textContent = item.title;
    document.getElementById("stage-desc").textContent = item.desc;
    document.getElementById("stage-price").textContent = item.price;

    const cur = imgSlot === "a" ? document.getElementById("stage-img-a") : document.getElementById("stage-img-b");
    const next = imgSlot === "a" ? document.getElementById("stage-img-b") : document.getElementById("stage-img-a");
    if (cur.src !== item.image) {
        next.src = item.image;
        next.alt = item.title;
        next.removeAttribute("aria-hidden");
        next.classList.add("is-active");
        cur.classList.remove("is-active");
        cur.setAttribute("aria-hidden", "true");
        imgSlot = imgSlot === "a" ? "b" : "a";
    }

    stageTabs.forEach((t, i) => {
        const on = i === idx;
        t.classList.toggle("is-active", on);
        t.setAttribute("aria-selected", String(on));
    });
}

stageTabs.forEach((btn) => btn.addEventListener("click", () => setStage(Number(btn.dataset.stage))));
document.getElementById("stage-add-btn").addEventListener("click", () => {
    addToCart(STAGE_ITEMS[activeStage].productId);
    openCart();
});

/* Products Catalog */
const productsGrid = document.getElementById("products-grid");

function renderProducts() {
    productsGrid.innerHTML = PRODUCTS.map((p) => {
        const hidden = currentFilter !== "all" && p.cat !== currentFilter;
        const qty = cart.get(p.id) || 0;
        return `
            <article class="product-card${hidden ? " is-hidden" : ""}">
                <div class="product-media">
                    <img src="${p.img}" alt="${p.name}" loading="lazy">
                    <span class="product-badge">${p.badge}</span>
                </div>
                <div class="product-body">
                    <h3>${p.name}</h3>
                    <p>${p.desc}</p>
                    <div class="product-foot">
                        <div class="product-price">
                            <strong>${formatKz(p.price)}</strong>
                            <small>Em stock · Luanda</small>
                        </div>
                        <button type="button" class="add-cart-btn" data-add="${p.id}">
                            ${qty > 0 ? `No carrinho (${qty})` : "+ Adicionar"}
                        </button>
                    </div>
                </div>
            </article>
        `;
    }).join("");

    productsGrid.querySelectorAll("[data-add]").forEach((btn) => {
        btn.addEventListener("click", () => addToCart(btn.dataset.add));
    });
}

document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
        currentFilter = btn.dataset.filter;
        document.querySelectorAll(".filter-btn").forEach((b) => {
            const on = b === btn;
            b.classList.toggle("is-active", on);
            b.setAttribute("aria-pressed", String(on));
        });
        renderProducts();
    });
});

/* Cart Logic */
function addToCart(id) {
    const product = PRODUCTS.find((p) => p.id === id);
    if (!product) return;
    cart.set(id, (cart.get(id) || 0) + 1);
    renderCart();
    renderProducts();
    showToast(`${product.name} adicionado ao carrinho`);
}

function updateQty(id, delta) {
    const next = (cart.get(id) || 0) + delta;
    if (next <= 0) cart.delete(id);
    else cart.set(id, next);
    renderCart();
    renderProducts();
}

function getTotals() {
    let count = 0;
    let subtotal = 0;
    cart.forEach((qty, id) => {
        const p = PRODUCTS.find((item) => item.id === id);
        if (p) {
            count += qty;
            subtotal += p.price * qty;
        }
    });
    const zone = document.getElementById("checkout-zone").value;
    const isPickup = zone.startsWith("Recolha");
    const shipping = count === 0 || isPickup || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
    return { count, subtotal, shipping, total: subtotal + shipping };
}

function renderCart() {
    const itemsEl = document.getElementById("cart-items");
    const { count, subtotal, shipping, total } = getTotals();

    document.getElementById("cart-badge").textContent = String(count);
    document.getElementById("cart-sub-count").textContent = count === 1 ? "1 artigo selecionado" : `${count} artigos selecionados`;
    document.getElementById("cart-subtotal").textContent = formatKz(subtotal);
    document.getElementById("cart-shipping").textContent = shipping === 0 ? "Grátis" : formatKz(shipping);
    document.getElementById("cart-total").textContent = formatKz(total);

    const banner = document.getElementById("delivery-banner");
    if (subtotal >= FREE_SHIPPING_THRESHOLD) {
        banner.textContent = "✓ Parabéns! Tens entrega grátis em Luanda.";
    } else if (count > 0) {
        banner.textContent = `Faltam ${formatKz(FREE_SHIPPING_THRESHOLD - subtotal)} para entrega grátis (ou recolha grátis na loja).`;
    } else {
        banner.textContent = "Entrega grátis em Luanda acima de 150.000 Kz";
    }

    if (count === 0) {
        itemsEl.innerHTML = `<div class="cart-empty"><strong>O teu carrinho está vazio</strong><span>Escolhe um smartphone, portátil ou acessório no catálogo para começar.</span></div>`;
        return;
    }

    itemsEl.innerHTML = Array.from(cart.entries()).map(([id, qty]) => {
        const p = PRODUCTS.find((item) => item.id === id);
        return `
            <div class="cart-row">
                <img src="${p.img}" alt="${p.name}">
                <div class="cart-row-info">
                    <h4>${p.name}</h4>
                    <div class="cart-row-price">${formatKz(p.price * qty)}</div>
                    <div class="cart-row-controls">
                        <div class="qty-box">
                            <button type="button" data-qty-dec="${p.id}" aria-label="Diminuir quantidade">−</button>
                            <span>${qty}</span>
                            <button type="button" data-qty-inc="${p.id}" aria-label="Aumentar quantidade">+</button>
                        </div>
                        <button type="button" class="remove-item-btn" data-remove="${p.id}">Remover</button>
                    </div>
                </div>
            </div>
        `;
    }).join("");

    itemsEl.querySelectorAll("[data-qty-dec]").forEach((b) => b.addEventListener("click", () => updateQty(b.dataset.qtyDec, -1)));
    itemsEl.querySelectorAll("[data-qty-inc]").forEach((b) => b.addEventListener("click", () => updateQty(b.dataset.qtyInc, 1)));
    itemsEl.querySelectorAll("[data-remove]").forEach((b) => b.addEventListener("click", () => {
        cart.delete(b.dataset.remove);
        renderCart();
        renderProducts();
    }));
}

document.getElementById("checkout-zone").addEventListener("change", renderCart);

document.getElementById("checkout-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const feedback = document.getElementById("checkout-feedback");
    const name = document.getElementById("checkout-name").value.trim();
    const zone = document.getElementById("checkout-zone").value;
    const { count, subtotal, shipping, total } = getTotals();

    feedback.classList.remove("is-error");
    if (count === 0) {
        feedback.textContent = "Adiciona pelo menos um produto ao carrinho primeiro.";
        feedback.classList.add("is-error");
        return;
    }
    if (!name) {
        feedback.textContent = "Indica o teu nome para enviarmos o pedido.";
        feedback.classList.add("is-error");
        document.getElementById("checkout-name").focus();
        return;
    }

    const lines = Array.from(cart.entries()).map(([id, qty]) => {
        const p = PRODUCTS.find((item) => item.id === id);
        return `• ${qty}x ${p.name} — ${formatKz(p.price * qty)}`;
    });

    const message = [
        "Olá TechZone Luanda! Quero finalizar este pedido:",
        "",
        `Cliente: ${name}`,
        `Modalidade / Zona: ${zone}`,
        "",
        "Artigos:",
        ...lines,
        "",
        `Subtotal: ${formatKz(subtotal)}`,
        `Entrega: ${shipping === 0 ? "Grátis" : formatKz(shipping)}`,
        `TOTAL: ${formatKz(total)}`,
    ].join("\n");

    feedback.textContent = "A abrir o WhatsApp com o resumo do teu pedido...";
    window.open(`https://wa.me/244959863822?text=${encodeURIComponent(message)}`, "_blank", "noopener");
});

/* Cart & Nav Drawers */
const cartDrawer = document.getElementById("cart-drawer");
const cartBackdrop = document.getElementById("cart-backdrop");
const menuDrawer = document.getElementById("mobile-drawer");
const menuBackdrop = document.getElementById("menu-backdrop");
const menuToggle = document.getElementById("menu-toggle");

function openCart() {
    closeMenu();
    cartDrawer.classList.add("is-open");
    cartDrawer.setAttribute("aria-hidden", "false");
    cartBackdrop.hidden = false;
    requestAnimationFrame(() => cartBackdrop.classList.add("is-visible"));
    document.body.classList.add("drawer-open");
}

function closeCart() {
    cartDrawer.classList.remove("is-open");
    cartDrawer.setAttribute("aria-hidden", "true");
    cartBackdrop.classList.remove("is-visible");
    document.body.classList.remove("drawer-open");
    setTimeout(() => { if (!cartDrawer.classList.contains("is-open")) cartBackdrop.hidden = true; }, 220);
}

function openMenu() {
    closeCart();
    menuDrawer.classList.add("is-open");
    menuDrawer.setAttribute("aria-hidden", "false");
    menuBackdrop.hidden = false;
    requestAnimationFrame(() => menuBackdrop.classList.add("is-visible"));
    menuToggle.setAttribute("aria-expanded", "true");
    document.body.classList.add("drawer-open");
}

function closeMenu() {
    menuDrawer.classList.remove("is-open");
    menuDrawer.setAttribute("aria-hidden", "true");
    menuBackdrop.classList.remove("is-visible");
    menuToggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("drawer-open");
    setTimeout(() => { if (!menuDrawer.classList.contains("is-open")) menuBackdrop.hidden = true; }, 220);
}

document.getElementById("cart-trigger").addEventListener("click", openCart);
document.getElementById("hero-open-cart").addEventListener("click", openCart);
document.getElementById("mid-open-cart").addEventListener("click", openCart);
document.getElementById("drawer-open-cart").addEventListener("click", openCart);
document.getElementById("cart-close").addEventListener("click", closeCart);
cartBackdrop.addEventListener("click", closeCart);

menuToggle.addEventListener("click", openMenu);
document.getElementById("menu-close").addEventListener("click", closeMenu);
menuBackdrop.addEventListener("click", closeMenu);
document.querySelectorAll("[data-menu-close]").forEach((el) => el.addEventListener("click", closeMenu));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeCart(); closeMenu(); } });

renderProducts();
renderCart();
setStage(0);
