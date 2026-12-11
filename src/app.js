// Lógica principal da Sartoria Aguiar (catálogo, sacola, conta e detalhes)

// Catálogo de peças do atelier
const PRODUCTS_CATALOG = [
  {
    id: 'prod-camisa-giza',
    name: 'Camisa Social Bespoke — Giza 45',
    category: 'camisas',
    fabric: 'Algodão Egípcio Giza 45 • Thomas Mason 140/2',
    desc: 'Colarinho italiano estruturado, punhos franceses para abotoaduras, botões em madrepérola e monograma artesanal.',
    specs: ['Colarinho Italiano', 'Punho Francês', 'Monograma Bordado'],
    tag: 'Ajuste sob medida: Ativo',
    price: 680,
    priceFormatted: 'R$ 680,00',
    badge: 'Essencial Bespoke',
    iconType: 'shirt',
    image: '../assets/images/products/Bespoke-principal.jpg',
    hoverImage: '../assets/images/products/Bespoke-atelier.jpg'
  },
  {
    id: 'prod-calca-gurkha',
    name: 'Calça de Alfaiataria Super 150s',
    category: 'calcas',
    fabric: 'Lã Fria Australiana Super 150s • Loro Piana',
    desc: 'Cós militar Gurkha com fivelas duplas em latão, pregas duplas italianas, vinco permanente e barra italiana de 4,5 cm.',
    specs: ['Cós Gurkha', 'Fivelas Ouro Antigo', 'Barra Italiana 4.5cm'],
    tag: 'Barra Italiana 4.5cm • Pregas',
    price: 980,
    priceFormatted: 'R$ 980,00',
    badge: 'Mais Solicitado',
    iconType: 'trousers',
    image: '../assets/images/products/S150s-principal.jpg',
    hoverImage: '../assets/images/products/S150s-caimento.jpg'
  },
  {
    id: 'prod-costume-fullcanvas',
    name: 'Costume Aguiar Privé — Full Canvas',
    category: 'ternos',
    fabric: 'Lã & Seda Midnight Navy 280g • Scabal',
    desc: 'Entretelamento flutuante em crina de cavalo sem colagem, lapela pontuda milanesa feita à mão e forro em cupro respirável.',
    specs: ['Full Canvas', 'Lapela Peaked Milanesa', 'Forro Seda Cupro'],
    tag: 'Prova Suíte Jardins Agendada',
    price: 3890,
    priceFormatted: 'R$ 3.890,00',
    badge: 'Alta Costura',
    iconType: 'suit',
    image: '../assets/images/products/Fcanvas-principal.jpg',
    hoverImage: '../assets/images/products/Fcanvas-dedatlhe.jpg'
  },
  {
    id: 'prod-blazer-nautico',
    name: 'Blazer Náutico Double-Breasted 6x2',
    category: 'ternos',
    fabric: 'Lã Hopsack Super 130s • Vitale Barberis Canonico',
    desc: 'Ombros napolitanos com franzido spalla camicia suave, botões brasão em ouro velho polido e bolso peito corte barchetta.',
    specs: ['Double-Breasted 6x2', 'Spalla Camicia', 'Botões Dourados'],
    tag: 'Corte Napolitano Privé',
    price: 2290,
    priceFormatted: 'R$ 2.290,00',
    badge: 'Ícone Riviera',
    iconType: 'suit',
    image: '../assets/images/products/Breasted-principal.jpg',
    hoverImage: '../assets/images/products/Breasted-perfil.jpg'
  },
  {
    id: 'prod-calca-pleated-flannel',
    name: 'Calça Sartorial em Flanela Inglesa Fox Brothers',
    category: 'calcas',
    fabric: 'Flanela Pura Lã 340g • Fox Brothers Somerset',
    desc: 'Modelagem com cós estendido e botão interno, ajustadores laterais sem passantes e caimento pesado impecável.',
    specs: ['Flanela Britânica', 'Cós Estendido', 'Ajustadores Laterais'],
    tag: 'Edição Especial de Inverno',
    price: 1150,
    priceFormatted: 'R$ 1.150,00',
    badge: 'Tecido Raro',
    iconType: 'trousers',
    image: '../assets/images/products/Fbrothers-principal.jpg',
    hoverImage: '../assets/images/products/Fbrothers-caimento.jpg'
  },
  {
    id: 'prod-camisa-linho-normandia',
    name: 'Camisa Sob Medida em Puro Linho da Normandia',
    category: 'camisas',
    fabric: 'Linho Puro Orgânico Certificado • Canclini 1925',
    desc: 'Lavagem aero-finish para toque sedoso sem pinicar, colarinho safari desestruturado e costura fina de 9 pontos por centímetro.',
    specs: ['Puro Linho Francês', 'Colarinho Safari', 'Costura Reforçada'],
    tag: 'Respirabilidade Natural',
    price: 740,
    priceFormatted: 'R$ 740,00',
    badge: 'Temporada Quente',
    iconType: 'shirt',
    image: '../assets/images/products/Normandia-principal.jpg',
    hoverImage: '../assets/images/products/Normandia-atelier.jpg'
  }
];

// A sacola sempre vazia até o cliente escolher uma peça
let cart = [];

// Formatação de moeda em reais (BRL)
function formatBRL(amount) {
  return amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeImageUrl(src) {
  const s = String(src || '').trim();
  if (/^\.\.\/assets\/[a-zA-Z0-9_./-]+$/.test(s) || /^https:\/\/[a-zA-Z0-9_./?=&%-]+$/.test(s)) {
    return s;
  }
  return '';
}

// Troca entre as telas principais (início, detalhes do produto e checkout)
function switchMainView(viewName) {
  document.querySelectorAll('.view-container').forEach(el => el.classList.remove('active-view'));
  document.querySelectorAll('.dropdown-item').forEach(btn => btn.classList.remove('active'));

  if (viewName === 'home') {
    document.getElementById('view-home').classList.add('active-view');
    const homeBtn = document.getElementById('dropBtnHome');
    if (homeBtn) homeBtn.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else if (viewName === 'product') {
    const prodView = document.getElementById('view-product');
    if (prodView) prodView.classList.add('active-view');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else if (viewName === 'checkout') {
    renderCheckoutRecap();
    document.getElementById('view-checkout').classList.add('active-view');
    const checkoutBtn = document.getElementById('dropBtnCheckout');
    if (checkoutBtn) checkoutBtn.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

// Controle do menu suspenso no topo
function toggleViewDropdown(event) {
  if (event) {
    event.stopPropagation();
  }
  const wrap = document.getElementById('viewDropdownWrap');
  const btn = document.getElementById('viewDropdownBtn');
  if (!wrap) return;

  const isOpen = wrap.classList.toggle('open');
  if (btn) {
    btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  }
}

function closeViewDropdown() {
  const wrap = document.getElementById('viewDropdownWrap');
  const btn = document.getElementById('viewDropdownBtn');
  if (wrap) {
    wrap.classList.remove('open');
  }
  if (btn) {
    btn.setAttribute('aria-expanded', 'false');
  }
}

function selectViewAndClose(viewName) {
  switchMainView(viewName);
  closeViewDropdown();
}

function selectActionAndClose(action) {
  closeViewDropdown();
  if (action === 'cart') {
    toggleCartDrawer(true);
  } else if (action === 'checkout') {
    switchMainView('checkout');
  } else if (action === 'profile') {
    toggleProfileDrawer(true);
  } else if (action === 'signin') {
    openAuthModal('signin');
  } else if (action === 'signup') {
    openAuthModal('signup');
  } else if (action === 'logout') {
    logoutUser();
  }
}

// Fecha o menu suspenso ao clicar fora ou apertar Esc
document.addEventListener('click', function(e) {
  const wrap = document.getElementById('viewDropdownWrap');
  if (wrap && wrap.classList.contains('open') && !wrap.contains(e.target)) {
    closeViewDropdown();
  }
});

document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') {
    closeViewDropdown();
  }
});

// Rola a página direto até a vitrine de produtos
function scrollToProducts(event) {
  if (event) event.preventDefault();
  const catalogEl = document.getElementById('acervo-produtos');
  if (catalogEl) {
    // Volta para a home antes de rolar, caso esteja em outra tela
    if (!document.getElementById('view-home').classList.contains('active-view')) {
      switchMainView('home');
    }
    catalogEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

// Controle da gaveta lateral da sacola
function toggleCartDrawer(isOpen) {
  const drawer = document.getElementById('cartDrawer');
  const backdrop = document.getElementById('cartBackdrop');
  if (!drawer || !backdrop) return;

  if (isOpen) {
    renderCartDrawer();
    drawer.classList.add('open');
    backdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
  } else {
    drawer.classList.remove('open');
    backdrop.classList.remove('open');
    document.body.style.overflow = '';
  }
}

function addToCart(productId, event, customOptions) {
  if (event && typeof event.stopPropagation === 'function') {
    event.stopPropagation();
  }
  const product = PRODUCTS_CATALOG.find(p => p.id === productId);
  if (!product) return;

  const qtyToAdd = (customOptions && customOptions.qty) ? customOptions.qty : 1;
  const customTag = (customOptions && customOptions.customTag) ? customOptions.customTag : product.tag;
  const cartKey = (customOptions && customOptions.cartKey) ? customOptions.cartKey : `${productId}|default`;

  const existingIndex = cart.findIndex(item => (item.cartKey || `${item.id}|default`) === cartKey);
  if (existingIndex > -1) {
    cart[existingIndex].qty += qtyToAdd;
  } else {
    cart.push({
      ...product,
      tag: customTag,
      cartKey,
      qty: qtyToAdd
    });
  }

  updateCartBadges();
  renderCartDrawer();
  showToastNotice(`${product.name} adicionado à sacola de atelier!`);

  // Feedback visual rápido no botão clicado
  const clickedBtn = document.getElementById(`btn-add-${productId}`);
  if (clickedBtn) {
    const originalText = clickedBtn.innerHTML;
    clickedBtn.innerHTML = 'Adicionado ✓';
    clickedBtn.classList.add('added');
    setTimeout(() => {
      clickedBtn.innerHTML = originalText;
      clickedBtn.classList.remove('added');
    }, 1800);
  }
}

function removeFromCart(index) {
  if (index >= 0 && index < cart.length) {
    const removedItem = cart[index];
    cart.splice(index, 1);
    updateCartBadges();
    renderCartDrawer();
    renderCheckoutRecap();
    showToastNotice(`${removedItem.name} removido da sacola.`);
  }
}

function updateCartBadges() {
  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);

  // Contador no cabeçalho
  const headerBadge = document.getElementById('headerCartBadge');
  if (headerBadge) {
    headerBadge.innerText = totalCount;
    headerBadge.style.display = totalCount > 0 ? 'flex' : 'none';
  }

  // Contador no menu suspenso
  const dropBadge = document.getElementById('dropdownCartBadge');
  if (dropBadge) {
    dropBadge.innerText = totalCount;
    dropBadge.style.display = totalCount > 0 ? 'inline-flex' : 'none';
  }

  // Contador dentro da própria gaveta
  const drawerCountBadge = document.getElementById('drawerCountBadge');
  if (drawerCountBadge) {
    drawerCountBadge.innerText = `${totalCount} ${totalCount === 1 ? 'PEÇA' : 'PEÇAS'}`;
  }
}

function renderCartDrawer() {
  const container = document.getElementById('drawerItemsList');
  const subtotalEl = document.getElementById('drawerSubtotal');
  const totalEl = document.getElementById('drawerTotal');
  const countLabelEl = document.getElementById('drawerItemsCountLabel');
  const installmentEl = document.getElementById('drawerInstallmentText');
  const checkoutBtn = document.getElementById('btnDrawerCheckout');

  if (!container) return;

  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

  if (cart.length === 0) {
    // Sacola vazia
    container.innerHTML = `
      <div class="drawer-empty-state">
        <div class="drawer-empty-icon">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
            <line x1="3" y1="6" x2="21" y2="6"/>
            <path d="M16 10a4 4 0 0 1-8 0"/>
          </svg>
        </div>
        <div class="drawer-empty-title">Sua sacola de atelier está vazia</div>
        <p class="drawer-empty-text">Nenhuma peça sob medida foi adicionada ainda. Explore nosso acervo sartorial e encomende criações com caimento exclusivo.</p>
        <button class="btn-empty-explore" onclick="toggleCartDrawer(false); scrollToProducts();">
          Explorar Acervo Sob Medida →
        </button>
      </div>
    `;

    if (subtotalEl) subtotalEl.innerText = 'R$ 0,00';
    if (totalEl) totalEl.innerText = 'R$ 0,00';
    if (countLabelEl) countLabelEl.innerText = 'Subtotal das Peças (0)';
    if (installmentEl) installmentEl.innerText = 'Ou até 10x sem juros no Cartão Private após adicionar itens';
    if (checkoutBtn) {
      checkoutBtn.classList.add('disabled');
      checkoutBtn.style.opacity = '';
      checkoutBtn.style.cursor = 'not-allowed';
    }
  } else {
    // Lista de peças adicionadas na sacola
    let html = '';
    cart.forEach((item, index) => {
      let iconSvg = '';
      if (item.iconType === 'shirt') {
        iconSvg = `
          <svg width="44" height="44" viewBox="0 0 100 100" fill="none">
            <polygon points="26,24 50,38 74,24 68,44 50,54 32,44" fill="#FFFFFF" stroke="#A47B36" stroke-width="1.8"/>
            <line x1="50" y1="54" x2="50" y2="86" stroke="#A47B36" stroke-width="1.8"/>
            <path d="M 26,24 L 12,34 L 22,82" stroke="#181614" stroke-width="1.8"/>
            <path d="M 74,24 L 88,34 L 78,82" stroke="#181614" stroke-width="1.8"/>
          </svg>
        `;
      } else if (item.iconType === 'trousers') {
        iconSvg = `
          <svg width="44" height="44" viewBox="0 0 100 100" fill="none">
            <path d="M 22,22 L 78,22 L 78,29 L 58,29 L 50,46 L 42,29 L 22,29 Z" fill="#F8F5F0" stroke="#A47B36" stroke-width="1.8"/>
            <path d="M 26,65 L 29,82 L 46,82 L 49,50 L 54,82 L 71,82" stroke="#181614" stroke-width="1.8"/>
          </svg>
        `;
      } else {
        iconSvg = `
          <svg width="44" height="44" viewBox="0 0 100 100" fill="none">
            <polygon points="40,22 60,22 64,34 50,44 36,34" fill="#181614"/>
            <path d="M 36,34 L 20,48 L 16,82 L 50,88 L 84,82 L 80,48 L 64,34" stroke="#181614" stroke-width="1.8"/>
          </svg>
        `;
      }

      const safeImg = safeImageUrl(item.image);
      html += `
        <div class="cart-drawer-item ${index === 0 ? 'highlight' : ''}">
          <div class="drawer-item-thumb">
            ${safeImg ? `<img src="${safeImg}" alt="${escapeHtml(item.name)}" loading="lazy">` : iconSvg}
          </div>
          <div class="drawer-item-info">
            <div style="display: flex; justify-content: space-between; align-items: flex-start;">
              <div class="drawer-item-name">${escapeHtml(item.name)}</div>
              <button class="btn-drawer-remove" onclick="removeFromCart(${index})" title="Remover item">
                ✕ Remover
              </button>
            </div>
            <div class="drawer-item-specs">${escapeHtml(item.fabric)}</div>
            <span class="drawer-item-tag">${escapeHtml(item.tag)}</span>
            <div class="drawer-item-price-row">
              <span style="color: var(--ink-muted);">Qtd: <strong style="color: var(--ink-primary);">${Number(item.qty) || 1} un</strong></span>
              <span class="drawer-item-price">${formatBRL(item.price * item.qty)}</span>
            </div>
          </div>
        </div>
      `;
    });

    container.innerHTML = html;

    const installmentVal = (subtotal / 10);
    if (subtotalEl) subtotalEl.innerText = formatBRL(subtotal);
    if (totalEl) totalEl.innerText = formatBRL(subtotal);
    if (countLabelEl) countLabelEl.innerText = `Subtotal das Peças (${totalCount})`;
    if (installmentEl) installmentEl.innerText = `Ou até 10x de ${formatBRL(installmentVal)} sem juros no Cartão Private`;
    if (checkoutBtn) {
      checkoutBtn.classList.remove('disabled');
      checkoutBtn.style.opacity = '';
      checkoutBtn.style.cursor = 'pointer';
    }
  }
}

function goToPaymentPage() {
  if (cart.length === 0) {
    alert('Sua sacola de compras está vazia. Adicione ao menos uma peça sob medida do acervo antes de prosseguir.');
    return;
  }
  toggleCartDrawer(false);
  switchMainView('checkout');
}

// Sincroniza o resumo do checkout com o que está na sacola
function renderCheckoutRecap() {
  const container = document.getElementById('checkoutItemsCard');
  const countBreadcrumb = document.getElementById('checkoutCountBreadcrumb');
  const pixSubtotalEl = document.getElementById('pixSubtotalVal');
  const pixDiscountEl = document.getElementById('pixDiscountVal');
  const pixFinalEl = document.getElementById('pixFinalTotal');
  const pixFinalBadge = document.getElementById('pixFinalBadge');

  if (!container) return;

  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const pixDiscount = subtotal * 0.05; // 5% discount
  const pixFinal = subtotal - pixDiscount;

  if (countBreadcrumb) {
    countBreadcrumb.innerText = `1. Sacola (${totalCount} ${totalCount === 1 ? 'Item' : 'Itens'})`;
  }

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="checkout-card-header">
        Itens Encomendados • Resumo da Confecção Sob Medida
      </div>
      <div style="padding: 30px; text-align: center; color: var(--ink-muted);">
        <p style="font-size: 14px; margin-bottom: 14px;">Nenhuma peça selecionada ainda para confecção.</p>
        <button class="btn-ink-primary" onclick="switchMainView('home'); scrollToProducts();">
          Explorar Acervo Sob Medida →
        </button>
      </div>
    `;
    if (pixSubtotalEl) pixSubtotalEl.innerText = 'R$ 0,00';
    if (pixDiscountEl) pixDiscountEl.innerText = '- R$ 0,00';
    if (pixFinalEl) pixFinalEl.innerText = 'R$ 0,00';
    if (pixFinalBadge) pixFinalBadge.innerText = 'R$ 0,00';
    return;
  }

  let html = `
    <div class="checkout-card-header">
      Itens Encomendados • Resumo da Confecção Sob Medida (${totalCount} ${totalCount === 1 ? 'Peça' : 'Peças'})
    </div>
  `;

  cart.forEach(item => {
    let iconSvg = '';
    if (item.iconType === 'shirt') {
      iconSvg = `
        <svg width="22" height="22" viewBox="0 0 100 100" fill="none">
          <polygon points="26,24 50,38 74,24 68,44 50,54 32,44" fill="#FFFFFF" stroke="#A47B36" stroke-width="2"/>
          <line x1="50" y1="54" x2="50" y2="86" stroke="#A47B36" stroke-width="2"/>
        </svg>
      `;
    } else if (item.iconType === 'trousers') {
      iconSvg = `
        <svg width="22" height="22" viewBox="0 0 100 100" fill="none">
          <path d="M 22,22 L 78,22 L 78,29 L 58,29 L 50,46 L 42,29 L 22,29 Z" fill="#F8F5F0" stroke="#A47B36" stroke-width="2"/>
          <path d="M 26,65 L 29,82 L 46,82 L 49,50 L 54,82 L 71,82" stroke="#181614" stroke-width="2"/>
        </svg>
      `;
    } else {
      iconSvg = `
        <svg width="22" height="22" viewBox="0 0 100 100" fill="none">
          <polygon points="40,22 60,22 64,34 50,44 36,34" fill="#181614"/>
          <path d="M 36,34 L 20,48 L 16,82 L 50,88 L 84,82 L 80,48 L 64,34" stroke="#181614" stroke-width="2"/>
        </svg>
      `;
    }

    html += `
      <div class="checkout-item-row">
        <div class="checkout-item-left">
          <div class="checkout-mini-icon">
            ${iconSvg}
          </div>
          <div class="checkout-item-titles">
            <h4>${escapeHtml(item.name)} (${Number(item.qty) || 1}x)</h4>
            <p>${escapeHtml(item.fabric)} • ${escapeHtml(item.tag)}</p>
          </div>
        </div>
        <div class="checkout-item-price">${formatBRL(item.price * item.qty)}</div>
      </div>
    `;
  });

  container.innerHTML = html;

  if (pixSubtotalEl) pixSubtotalEl.innerText = formatBRL(subtotal);
  if (pixDiscountEl) pixDiscountEl.innerText = `- ${formatBRL(pixDiscount)}`;
  if (pixFinalEl) pixFinalEl.innerText = formatBRL(pixFinal);
  if (pixFinalBadge) pixFinalBadge.innerText = '5% OFF';
  populateInstallmentOptions();
}

// Montagem dos cards e filtros do catálogo
function renderProductCardHtml(item) {
  let thumbSvg = '';
  if (item.iconType === 'shirt') {
    thumbSvg = `
      <svg width="90" height="90" viewBox="0 0 100 100" fill="none">
        <polygon points="26,24 44,28 50,38 56,28 74,24 68,44 50,54 32,44" fill="#FFFFFF" stroke="#A47B36" stroke-width="1.5"/>
        <polygon points="44,28 56,28 53,38 50,42 47,38" fill="#A47B36"/>
        <line x1="50" y1="54" x2="50" y2="86" stroke="#A47B36" stroke-width="1.5"/>
        <circle cx="50" cy="62" r="1.8" fill="#181614"/>
        <circle cx="50" cy="72" r="1.8" fill="#181614"/>
        <path d="M 26,24 L 12,34 L 16,68 L 22,82" stroke="#181614" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M 74,24 L 88,34 L 84,68 L 78,82" stroke="#181614" stroke-width="1.6" stroke-linecap="round"/>
      </svg>
    `;
  } else if (item.iconType === 'trousers') {
    thumbSvg = `
      <svg width="90" height="90" viewBox="0 0 100 100" fill="none">
        <path d="M 22,22 L 78,22 L 78,29 L 58,29 L 54,33 L 46,33 L 42,29 L 22,29 Z" fill="#FFFFFF" stroke="#A47B36" stroke-width="1.5"/>
        <circle cx="50" cy="26" r="1.8" fill="#A47B36"/>
        <path d="M 22,29 L 26,65 L 29,82 L 46,82 L 49,50 L 50,46 L 51,50 L 54,82 L 71,82 L 74,65 L 78,29" stroke="#181614" stroke-width="1.6" stroke-linejoin="round"/>
        <line x1="38" y1="40" x2="38" y2="82" stroke="#A47B36" stroke-width="1.2" stroke-dasharray="3 2"/>
        <line x1="62" y1="40" x2="62" y2="82" stroke="#A47B36" stroke-width="1.2" stroke-dasharray="3 2"/>
      </svg>
    `;
  } else {
    thumbSvg = `
      <svg width="90" height="90" viewBox="0 0 100 100" fill="none">
        <polygon points="40,20 60,20 66,32 50,44 34,32" fill="#181614"/>
        <polygon points="48,44 52,44 53,56 50,60 47,56" fill="#A47B36"/>
        <line x1="50" y1="60" x2="50" y2="92" stroke="#A47B36" stroke-width="1.3"/>
        <path d="M 34,32 L 18,48 L 26,55 L 14,84 L 26,88 L 50,90 L 74,88 L 86,84 L 74,55 L 82,48 L 66,32" stroke="#181614" stroke-width="1.8" stroke-linejoin="round"/>
        <line x1="24" y1="58" x2="36" y2="56" stroke="#A47B36" stroke-width="1.8"/>
      </svg>
    `;
  }

  const pillsHtml = item.specs.map(spec => `<span class="product-spec-pill">${escapeHtml(spec)}</span>`).join('');
  const meta = getProductRatingSummary(item.id);
  const safeId = escapeHtml(item.id);
  const primaryImg = safeImageUrl(item.image);
  const hoverImg = safeImageUrl(item.hoverImage);

  let mediaHtml = '';
  if (primaryImg) {
    mediaHtml = `
      <div class="product-card-img-container">
        <img src="${primaryImg}" alt="${escapeHtml(item.name)}" class="product-img-primary" loading="lazy">
        ${hoverImg ? `<img src="${hoverImg}" alt="${escapeHtml(item.name)} - Detalhe" class="product-img-hover" loading="lazy">` : ''}
      </div>
    `;
  } else {
    mediaHtml = thumbSvg;
  }

  return `
    <div class="product-card" role="button" tabindex="0" onclick="openProductDetail('${safeId}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openProductDetail('${safeId}');}" aria-label="Ver detalhes de ${escapeHtml(item.name)}">
      <div class="product-card-thumb-wrap">
        <span class="product-card-badge">${escapeHtml(item.badge)}</span>
        <span class="product-card-tailor-tag">Sob Medida</span>
        ${mediaHtml}
      </div>
      <div class="product-card-body">
        <div class="product-fabric-origin">${escapeHtml(item.fabric)}</div>
        <h3 class="product-title">${escapeHtml(item.name)}</h3>
        <div class="product-card-rating-row">
          <span class="product-rating-stars">★ ${escapeHtml(meta.average)} <span style="color: var(--ink-muted); font-weight: 500;">(${Number(meta.count) || 0})</span></span>
          <span class="product-view-cue">Medidas &amp; Fotos →</span>
        </div>
        <p class="product-desc">${escapeHtml(item.desc)}</p>
        <div class="product-meta-specs">
          ${pillsHtml}
        </div>
        <div class="product-card-footer">
          <div class="product-price-block">
            <span class="product-price-label">Valor de Alfaiataria</span>
            <span class="product-price-value">${escapeHtml(item.priceFormatted)}</span>
          </div>
          <button class="btn-add-product" id="btn-add-${safeId}" onclick="addToCart('${safeId}', event)">
            <span>+</span> Adicionar à Sacola
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderProductsCatalog(filterCategory = 'todos') {
  const container = document.getElementById('productsCatalogGrid');
  if (!container) return;

  const filtered = filterCategory === 'todos' 
    ? PRODUCTS_CATALOG 
    : PRODUCTS_CATALOG.filter(p => p.category === filterCategory);

  container.innerHTML = filtered.map(renderProductCardHtml).join('');
}

function filterProducts(category) {
  document.querySelectorAll('.filter-tab-btn').forEach(btn => btn.classList.remove('active'));
  const targetBtn = document.getElementById(`filter-btn-${category}`);
  if (targetBtn) targetBtn.classList.add('active');
  renderProductsCatalog(category);
}

// Avisos flutuantes (toast)
let toastTimer = null;
function showToastNotice(message) {
  const toast = document.getElementById('toastNotice');
  const toastText = document.getElementById('toastNoticeText');
  if (!toast || !toastText) return;

  toastText.innerText = message;
  toast.classList.add('show');

  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 3500);
}

// Autenticação com e-mail real (usa a API quando está no servidor, ou localStorage abrindo direto)
const AUTH_ACCOUNTS_KEY = 'sartoria-accounts';
const AUTH_LAST_EMAIL_KEY = 'sartoria-last-email';
const HAS_BACKEND = typeof window !== 'undefined' && window.location && /^https?:$/i.test(window.location.protocol);

let activeServerSession = null;
let serverReviewsCache = {};

async function apiFetch(url, options = {}) {
  const res = await fetch(url, {
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });
  let data = {};
  try {
    data = await res.json();
  } catch (e) {
    data = {};
  }
  if (!res.ok) {
    const err = new Error(data.error || 'Erro ao comunicar com o servidor.');
    err.status = res.status;
    err.code = data.code || '';
    throw err;
  }
  return data;
}

async function syncSessionFromServer() {
  if (!HAS_BACKEND) return;
  try {
    const data = await apiFetch('/api/auth/me');
    activeServerSession = data.user || null;
    memberOrdersList = Array.isArray(data.orders) ? data.orders : [];
    updateLoggedUserState();
    if (pdpState && pdpState.productId) renderProductDetail();
  } catch (err) {
    console.warn('Sessão do servidor indisponível:', err.message);
  }
}

async function syncReviewsFromServer() {
  if (!HAS_BACKEND) return;
  try {
    const data = await apiFetch('/api/reviews');
    serverReviewsCache = data.reviewsByProduct || {};
    renderProductsCatalog('todos');
    if (pdpState && pdpState.productId) renderProductDetail();
  } catch (err) {
    console.warn('Avaliações do servidor indisponíveis:', err.message);
  }
}

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalizeEmail(email));
}

async function hashPassword(password) {
  const raw = String(password || '');
  if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
    const data = new TextEncoder().encode(`sartoria-aguiar-v1:${raw}`);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
  }
  // Alternativa simples quando o arquivo é aberto direto via file:// sem SubtleCrypto
  let h1 = 0x811c9dc5;
  for (let i = 0; i < raw.length; i++) {
    h1 ^= raw.charCodeAt(i);
    h1 = Math.imul(h1, 0x01000193);
  }
  return `fb-${(h1 >>> 0).toString(16)}`;
}

function getRegisteredAccounts() {
  try {
    const parsed = JSON.parse(localStorage.getItem(AUTH_ACCOUNTS_KEY) || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (e) {
    return {};
  }
}

function saveRegisteredAccounts(accounts) {
  localStorage.setItem(AUTH_ACCOUNTS_KEY, JSON.stringify(accounts));
}

function getSessionValue(key) {
  return localStorage.getItem(key) || sessionStorage.getItem(key) || '';
}

function getCurrentMemberSession() {
  if (HAS_BACKEND) {
    return activeServerSession;
  }
  const name = getSessionValue('sartoria-logged-user');
  if (!name) return null;
  return {
    name,
    email: getSessionValue('sartoria-logged-email'),
    suite: getSessionValue('sartoria-logged-suite') || 'São Paulo — Jardins',
    memberId: getSessionValue('sartoria-logged-member-id') || '#AG-2026-01',
    avatar: getSessionValue('sartoria-logged-avatar')
  };
}

function loadOrdersForCurrentMember() {
  if (HAS_BACKEND) return;
  const session = getCurrentMemberSession();
  const key = session && session.email
    ? `sartoria-orders:${normalizeEmail(session.email)}`
    : 'sartoria-orders:guest';
  try {
    const saved = JSON.parse(localStorage.getItem(key) || '[]');
    memberOrdersList = Array.isArray(saved) ? saved : [];
  } catch (e) {
    memberOrdersList = [];
  }
}

function saveOrdersForCurrentMember() {
  const session = getCurrentMemberSession();
  const key = session && session.email
    ? `sartoria-orders:${normalizeEmail(session.email)}`
    : 'sartoria-orders:guest';
  try {
    localStorage.setItem(key, JSON.stringify(memberOrdersList));
  } catch (e) {
    // Se o navegador bloquear escrita no localStorage, segue sem travar
  }
}

function showAuthFeedback(messageHtml, type = 'info') {
  const banner = document.getElementById('authFeedbackBanner');
  if (!banner) return;
  banner.className = `auth-feedback-banner show ${type}`;
  banner.innerHTML = messageHtml;
}

function clearAuthFeedback() {
  const banner = document.getElementById('authFeedbackBanner');
  if (!banner) return;
  banner.className = 'auth-feedback-banner';
  banner.innerHTML = '';
}

function toggleResetPasswordBox(show) {
  const box = document.getElementById('formResetPassword');
  if (!box) return;
  box.style.display = show ? 'block' : 'none';
  if (show) {
    const currentEmail = document.getElementById('authEmailInput')?.value || '';
    const resetEmailEl = document.getElementById('resetEmailInput');
    if (resetEmailEl && currentEmail) resetEmailEl.value = currentEmail;
  }
}

function openAuthModal(mode) {
  const modal = document.getElementById('authModal');
  if (!modal) return;
  clearAuthFeedback();
  toggleResetPasswordBox(false);
  modal.classList.add('active-modal');
  setAuthMode(mode);
}

function closeAuthModal() {
  const modal = document.getElementById('authModal');
  if (modal) modal.classList.remove('active-modal');
  clearAuthFeedback();
  toggleResetPasswordBox(false);
}

function setAuthMode(mode, prefillEmail = '') {
  const formSignIn = document.getElementById('formSignIn');
  const formSignUp = document.getElementById('formSignUp');
  const tabSignIn = document.getElementById('tabBtnSignIn');
  const tabSignUp = document.getElementById('tabBtnSignUp');
  const title = document.getElementById('authHeaderTitle');
  const bottomText = document.getElementById('authBottomText');
  const bottomLink = document.getElementById('authBottomLink');

  if (!formSignIn || !formSignUp) return;
  clearAuthFeedback();
  toggleResetPasswordBox(false);

  if (mode === 'signup') {
    formSignIn.style.display = 'none';
    formSignUp.style.display = 'block';
    if (tabSignIn) tabSignIn.classList.remove('active');
    if (tabSignUp) tabSignUp.classList.add('active');
    if (title) title.innerText = 'Cadastro Aguiar Privé';
    if (bottomText) bottomText.innerText = 'Já possui uma conta cadastrada?';
    if (bottomLink) {
      bottomLink.innerText = 'FAZER LOGIN COM E-MAIL ↗';
      bottomLink.onclick = () => setAuthMode('signin');
    }
    if (prefillEmail) {
      const signUpEmailEl = document.getElementById('signUpEmail');
      if (signUpEmailEl) signUpEmailEl.value = prefillEmail;
    }
  } else {
    formSignIn.style.display = 'block';
    formSignUp.style.display = 'none';
    if (tabSignIn) tabSignIn.classList.add('active');
    if (tabSignUp) tabSignUp.classList.remove('active');
    if (title) title.innerText = 'Acesso Aguiar Privé';
    if (bottomText) bottomText.innerText = 'Ainda não possui conta no Clube Aguiar?';
    if (bottomLink) {
      bottomLink.innerText = 'CADASTRAR MEU E-MAIL ↗';
      bottomLink.onclick = () => setAuthMode('signup');
    }
    if (prefillEmail) {
      const signInEmailEl = document.getElementById('authEmailInput');
      if (signInEmailEl) signInEmailEl.value = prefillEmail;
    }
  }
}

function loginViaWhatsAppConcierge() {
  const phone = '5511988440020';
  const text = encodeURIComponent('Olá, Atelier Aguiar Bespoke. Gostaria de receber meu link seguro de acesso ao Lounge Privé.');
  showToastNotice('Conectando ao WhatsApp Concierge (+55 11 98844-0020)...');
  window.open(`https://wa.me/${phone}?text=${text}`, '_blank');
}

function quickBiometricAuth() {
  if (HAS_BACKEND) {
    showAuthFeedback('Por segurança, entre utilizando seu e-mail e senha cadastrados acima.', 'info');
    const emailInput = document.getElementById('authEmailInput');
    if (emailInput) emailInput.focus();
    return;
  }
  const lastEmail = normalizeEmail(localStorage.getItem(AUTH_LAST_EMAIL_KEY));
  const accounts = getRegisteredAccounts();
  const savedAcc = lastEmail ? accounts[lastEmail] : null;
  if (!savedAcc) {
    showAuthFeedback('Nenhuma conta foi salva neste dispositivo ainda. Cadastre ou entre com seu e-mail acima.', 'info');
    return;
  }
  showToastNotice(`Validando acesso rápido para ${savedAcc.email}...`);
  setTimeout(() => {
    loginUser(savedAcc, true);
    showToastNotice(`Bem-vindo de volta, ${savedAcc.name}!`);
    closeAuthModal();
  }, 350);
}

// Configuração do login oficial com Google (Identity Services)
// Para ativar de verdade, crie seu Client ID em https://console.cloud.google.com
// e troque a chave abaixo pela sua (ex: 123456789-abc.apps.googleusercontent.com)
const GOOGLE_CLIENT_ID = 'SEU_CLIENT_ID_DO_GOOGLE_AQUI.apps.googleusercontent.com';

function initGoogleAuth() {
  if (typeof google !== 'undefined' && google.accounts && google.accounts.id) {
    try {
      google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleGoogleCredentialResponse,
        auto_select: false,
        cancel_on_tap_outside: true
      });
    } catch (e) {
      console.warn('Google Identity Services inicialização:', e);
    }
  }
}

function handleGoogleCredentialResponse(response) {
  try {
    const base64Url = response.credential.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(c => {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));

    const profile = JSON.parse(jsonPayload);
    const googleName = profile.name || profile.given_name || 'Membro Google';
    const googleEmail = normalizeEmail(profile.email || '');
    const googleAvatar = profile.picture || '';

    loginUser({
      name: googleName,
      email: googleEmail,
      suite: 'São Paulo — Jardins',
      memberId: `#AG-${Math.floor(1000 + Math.random() * 9000)}`,
      avatar: googleAvatar
    }, true);

    showToastNotice(`Autenticado com sucesso via Google: ${googleEmail || googleName}`);
    closeAuthModal();
  } catch (err) {
    console.error('Erro na resposta do Google:', err);
    showAuthFeedback('Não foi possível validar o token do Google. Tente entrar com seu e-mail e senha.', 'error');
  }
}

function loginWithGoogle() {
  const isKeyConfigured = GOOGLE_CLIENT_ID && !GOOGLE_CLIENT_ID.includes('SEU_CLIENT_ID');

  if (typeof google !== 'undefined' && google.accounts && google.accounts.id && isKeyConfigured) {
    try {
      showToastNotice('Abrindo autenticação oficial com a Conta Google...');
      google.accounts.id.prompt((notification) => {
        if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
          fallbackGoogleLogin();
        }
      });
    } catch (err) {
      console.warn('Google prompt indisponível:', err);
      fallbackGoogleLogin();
    }
  } else {
    fallbackGoogleLogin();
  }
}

function fallbackGoogleLogin() {
  showAuthFeedback(
    'O login automático do Google (OAuth) requer um <strong>GOOGLE_CLIENT_ID</strong> configurado. Digite seu e-mail real no formulário acima ou <button type="button" onclick="setAuthMode(\'signup\')">cadastre-se com seu e-mail</button>.',
    'info'
  );
  const emailInput = document.getElementById('authEmailInput');
  if (emailInput) emailInput.focus();
}

function forgotPasswordNotice(event) {
  if (event) event.preventDefault();
  clearAuthFeedback();
  const session = getCurrentMemberSession();
  if (!session) {
    toggleResetPasswordBox(false);
    showAuthFeedback(
      'Por segurança, a recuperação de senha sem acesso exige verificação de identidade com nosso Concierge VIP (<strong>concierge@aguiar-bespoke.com</strong> ou WhatsApp).',
      'info'
    );
    return;
  }
  toggleResetPasswordBox(true);
}

async function handlePasswordResetSubmit(event) {
  event.preventDefault();
  const session = getCurrentMemberSession();
  if (!session) {
    showAuthFeedback('Faça login antes de alterar sua senha.', 'error');
    return;
  }

  const currentPass = document.getElementById('resetCurrentPasswordInput')?.value || '';
  const newPass = document.getElementById('resetNewPasswordInput')?.value || '';

  if (!currentPass) {
    showAuthFeedback('Informe sua senha atual.', 'error');
    return;
  }
  if (newPass.length < 6 || newPass.length > 128) {
    showAuthFeedback('A nova senha deve ter entre 6 e 128 caracteres.', 'error');
    return;
  }

  if (HAS_BACKEND) {
    try {
      await apiFetch('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword: currentPass, newPassword: newPass })
      });
    } catch (err) {
      showAuthFeedback(escapeHtml(err.message), 'error');
      return;
    }
  } else {
    const accounts = getRegisteredAccounts();
    const acc = accounts[normalizeEmail(session.email)];
    const curHash = await hashPassword(currentPass);
    if (!acc || acc.passwordHash !== curHash) {
      showAuthFeedback('Senha atual incorreta.', 'error');
      return;
    }
    acc.passwordHash = await hashPassword(newPass);
    saveRegisteredAccounts(accounts);
  }

  const curEl = document.getElementById('resetCurrentPasswordInput');
  const newEl = document.getElementById('resetNewPasswordInput');
  if (curEl) curEl.value = '';
  if (newEl) newEl.value = '';
  toggleResetPasswordBox(false);
  showAuthFeedback('Senha atualizada com segurança!', 'success');
}

function loginUser(userData, remember = true) {
  const data = typeof userData === 'string'
    ? { name: userData, email: '', suite: 'São Paulo — Jardins', memberId: '#AG-2026-01', avatar: '' }
    : userData;

  if (HAS_BACKEND) {
    activeServerSession = {
      name: data.name || 'Membro Privé',
      email: normalizeEmail(data.email || ''),
      suite: data.suite || 'São Paulo — Jardins',
      memberId: data.memberId || '#AG-2026-01',
      avatar: data.avatar || ''
    };
    updateLoggedUserState();
    if (pdpState && pdpState.productId) renderProductDetail();
    return;
  }

  const targetStore = remember ? localStorage : sessionStorage;
  const otherStore = remember ? sessionStorage : localStorage;

  ['sartoria-logged-user', 'sartoria-logged-email', 'sartoria-logged-suite', 'sartoria-logged-member-id', 'sartoria-logged-avatar'].forEach(k => {
    otherStore.removeItem(k);
  });

  targetStore.setItem('sartoria-logged-user', data.name || 'Membro Privé');
  if (data.email) {
    targetStore.setItem('sartoria-logged-email', normalizeEmail(data.email));
    localStorage.setItem(AUTH_LAST_EMAIL_KEY, normalizeEmail(data.email));
  } else {
    targetStore.removeItem('sartoria-logged-email');
  }
  targetStore.setItem('sartoria-logged-suite', data.suite || 'São Paulo — Jardins');
  targetStore.setItem('sartoria-logged-member-id', data.memberId || '#AG-2026-01');
  if (data.avatar) targetStore.setItem('sartoria-logged-avatar', data.avatar);

  loadOrdersForCurrentMember();
  updateLoggedUserState();
  if (pdpState && pdpState.productId) renderProductDetail();
}

async function logoutUser() {
  if (HAS_BACKEND) {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch (e) {
      // Mesmo se falhar no servidor, limpa o estado local da tela
    }
    activeServerSession = null;
  }
  ['sartoria-logged-user', 'sartoria-logged-email', 'sartoria-logged-suite', 'sartoria-logged-member-id', 'sartoria-logged-avatar'].forEach(k => {
    localStorage.removeItem(k);
    sessionStorage.removeItem(k);
  });
  memberOrdersList = [];
  toggleProfileDrawer(false);
  updateLoggedUserState();
  if (pdpState && pdpState.productId) renderProductDetail();
  showToastNotice('Sessão encerrada com sucesso.');
}

// Gaveta de perfil e histórico de pedidos do membro
let currentProfileFilter = 'all';

const INITIAL_MEMBER_ORDERS = [];

let memberOrdersList = [];

function handleLoungeHeaderClick() {
  const session = getCurrentMemberSession();
  if (session) {
    toggleProfileDrawer(true);
  } else {
    openAuthModal('signin');
  }
}

function toggleProfileDrawer(isOpen) {
  const drawer = document.getElementById('profileDrawer');
  const backdrop = document.getElementById('profileBackdrop');
  if (!drawer || !backdrop) return;

  if (isOpen) {
    const session = getCurrentMemberSession();
    if (!session) {
      openAuthModal('signin');
      showAuthFeedback('Entre com seu e-mail para acessar seu Lounge do Membro e pedidos.', 'info');
      return;
    }

    const nameEl = document.getElementById('profileMemberName');
    const emailEl = document.getElementById('profileMemberEmail');
    const idEl = document.getElementById('profileMemberId');
    const suiteEl = document.getElementById('profileMemberSuite');
    const avatarEl = document.getElementById('profileAvatarMonogram');

    if (nameEl) nameEl.innerText = session.name;
    if (emailEl) emailEl.innerText = session.email || 'E-mail não informado';
    if (idEl) idEl.innerText = session.memberId;
    if (suiteEl) suiteEl.innerText = session.suite;
    if (avatarEl) {
      avatarEl.innerText = session.name.split(/\s+/).map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'VIP';
    }

    loadOrdersForCurrentMember();
    drawer.classList.add('open');
    backdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
    filterProfileOrders(currentProfileFilter || 'all');
  } else {
    drawer.classList.remove('open');
    backdrop.classList.remove('open');
    document.body.style.overflow = '';
  }
}

function filterProfileOrders(filter) {
  currentProfileFilter = filter;
  const tabAll = document.getElementById('tabOrderAll');
  const tabProcessing = document.getElementById('tabOrderProcessing');
  const tabShipping = document.getElementById('tabOrderShipping');

  if (tabAll) tabAll.classList.toggle('active', filter === 'all');
  if (tabProcessing) tabProcessing.classList.toggle('active', filter === 'processing');
  if (tabShipping) tabShipping.classList.toggle('active', filter === 'shipping');

  renderProfileOrders(filter);
}

function renderProfileOrders(filter) {
  const container = document.getElementById('profileOrdersContainer');
  if (!container) return;

  const countAll = memberOrdersList.length;
  const countProcessing = memberOrdersList.filter(o => o.status === 'processing').length;
  const countShipping = memberOrdersList.filter(o => o.status === 'shipping').length;

  const countAllEl = document.getElementById('countAllOrders');
  const countProcEl = document.getElementById('countProcessingOrders');
  const countShipEl = document.getElementById('countShippingOrders');
  if (countAllEl) countAllEl.innerText = countAll;
  if (countProcEl) countProcEl.innerText = countProcessing;
  if (countShipEl) countShipEl.innerText = countShipping;

  const filtered = filter === 'all' 
    ? memberOrdersList 
    : memberOrdersList.filter(o => o.status === filter);

  if (filtered.length === 0) {
    const hasOrders = memberOrdersList.length > 0;
    container.innerHTML = `
      <div class="profile-orders-empty">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="12" cy="12" r="10"/>
          <line x1="8" y1="12" x2="16" y2="12"/>
        </svg>
        <h4>${hasOrders ? 'Nenhum pedido nesta etapa' : 'Nenhum pedido realizado ainda'}</h4>
        <p>${hasOrders
          ? 'Você não possui peças no status selecionado no momento.'
          : 'Adicione produtos do nosso catálogo à sacola e conclua seu pedido para acompanhar a confecção sob medida aqui.'}</p>
        <button type="button" class="btn-order-action" onclick="${hasOrders ? "filterProfileOrders('all')" : 'goToCatalogFromProfile()'}" style="margin-top:8px;">
          ${hasOrders ? 'Ver Todos os Pedidos' : 'Explorar Produtos do Catálogo →'}
        </button>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(order => {
    const s1 = order.step >= 1 ? 'done' : '';
    const s2 = order.step > 2 ? 'done' : (order.step === 2 ? 'current' : '');
    const s3 = order.step > 3 ? 'done' : (order.step === 3 ? 'current' : '');
    const s4 = order.step >= 4 ? 'done' : '';
    const fillWidth = order.step === 1 ? '15%' : (order.step === 2 ? '48%' : (order.step === 3 ? '80%' : '100%'));
    const safeOrderId = escapeHtml(String(order.id || '').replace(/[^a-zA-Z0-9_-]/g, ''));
    const safeBadgeColor = ['gold', 'blue', 'green'].includes(order.badgeColor) ? order.badgeColor : 'gold';
    const safeImg = safeImageUrl(order.image);

    return `
      <div class="order-luxury-card">
        <div class="order-card-header">
          <div class="order-id-group">
            <span class="order-id-text">Pedido #${safeOrderId}</span>
            <span class="order-date-text">• ${escapeHtml(order.date)}</span>
          </div>
          <span class="order-status-badge ${safeBadgeColor}">${escapeHtml(order.statusLabel)}</span>
        </div>

        <div class="order-product-row">
          <div class="order-product-thumb">
            ${safeImg ? `<img src="${safeImg}" alt="${escapeHtml(order.title)}">` : ''}
          </div>
          <div class="order-product-details">
            <h4>${escapeHtml(order.title)}</h4>
            <p>${escapeHtml(order.fabric)}</p>
            <div class="order-price-val">${escapeHtml(order.price)}</div>
          </div>
        </div>

        <div class="order-stepper-track">
          <div class="order-stepper-steps">
            <div class="order-stepper-bar-bg"></div>
            <div class="order-stepper-bar-fill" style="width: ${fillWidth};"></div>
            <div class="stepper-node ${s1}">
              <div class="node-dot">✓</div>
              <span class="node-label">Aprovado</span>
            </div>
            <div class="stepper-node ${s2}">
              <div class="node-dot">${order.step > 2 ? '✓' : '2'}</div>
              <span class="node-label">Confecção</span>
            </div>
            <div class="stepper-node ${s3}">
              <div class="node-dot">${order.step > 3 ? '✓' : '3'}</div>
              <span class="node-label">Prova</span>
            </div>
            <div class="stepper-node ${s4}">
              <div class="node-dot">${order.step >= 4 ? '✓' : '4'}</div>
              <span class="node-label">Envio</span>
            </div>
          </div>
          <div class="order-step-status-note">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12 6 12 12 16 14"/>
            </svg>
            <span>${escapeHtml(order.note)}</span>
          </div>
        </div>

        <div class="order-card-actions">
          <button type="button" class="btn-order-action" onclick="contactConciergeForOrder('${safeOrderId}')">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
            </svg>
            <span>Concierge do Pedido</span>
          </button>
          <button type="button" class="btn-order-action" onclick="showToastNotice('Ficha técnica e medidas 3D do Pedido #${safeOrderId} consultadas.')">
            <span>Ficha do Molde</span>
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function contactConciergeForOrder(orderId) {
  const phone = '5511988440020';
  const text = encodeURIComponent(`Olá, Atelier Aguiar! Gostaria de falar sobre o andamento do meu Pedido #${orderId}.`);
  showToastNotice(`Conectando ao Concierge VIP sobre o Pedido #${orderId}...`);
  window.open(`https://wa.me/${phone}?text=${text}`, '_blank');
}

function goToCatalogFromProfile() {
  toggleProfileDrawer(false);
  switchMainView('home');
  setTimeout(() => {
    const acervo = document.getElementById('acervo');
    if (acervo) {
      acervo.scrollIntoView({ behavior: 'smooth' });
    }
  }, 180);
  showToastNotice('Exibindo Acervo Completo da Sartoria Aguiar');
}

function logoutUserFromDrawer() {
  toggleProfileDrawer(false);
  logoutUser();
}

function updateLoggedUserState() {
  const session = getCurrentMemberSession();
  const user = session ? session.name : '';

  // 1. Botões da barra superior (Entrar, Cadastrar, Sair e Meu Perfil)
  const btnSignIn = document.getElementById('topBtnSignIn');
  const btnSignUp = document.getElementById('topBtnSignUp');
  const btnLogout = document.getElementById('topBtnLogout');
  const btnProfile = document.getElementById('topBtnProfile');

  if (user) {
    if (btnSignIn) btnSignIn.style.display = 'none';
    if (btnSignUp) btnSignUp.style.display = 'none';
    if (btnLogout) btnLogout.style.display = 'flex';
    if (btnProfile) btnProfile.style.display = 'flex';
  } else {
    if (btnSignIn) btnSignIn.style.display = 'flex';
    if (btnSignUp) btnSignUp.style.display = 'flex';
    if (btnLogout) btnLogout.style.display = 'none';
    if (btnProfile) btnProfile.style.display = 'none';
  }

  // 2. Botões de lounge e sair no cabeçalho
  const loungeBtns = document.querySelectorAll('.btn-lounge-vip');
  const headerLogoutBtn = document.getElementById('headerLogoutBtn');

  if (headerLogoutBtn) {
    headerLogoutBtn.style.display = user ? 'inline-flex' : 'none';
  }

  loungeBtns.forEach(btn => {
    if (user) {
      const initials = user.split(/\s+/).map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'VIP';
      btn.innerHTML = `
        <div class="lounge-monogram" style="background:var(--gold-antique); color:#181614; font-weight:700;">${initials}</div>
        <span>${escapeHtml(user.toUpperCase())} • PRIVÉ</span>
      `;
      btn.title = `${user}${session.email ? ` (${session.email})` : ''} • Clique para abrir Menu do Lounge`;
      btn.onclick = () => toggleProfileDrawer(true);
    } else {
      btn.innerHTML = `
        <div class="lounge-monogram">A</div>
        <span>LOUNGE PRIVÉ</span>
      `;
      btn.title = 'Acessar Lounge Privé';
      btn.onclick = () => openAuthModal('signin');
    }
  });

  // 3. Nome do perfil no checkout e na sacola
  const checkoutProfileEl = document.getElementById('checkoutMemberProfile');
  if (checkoutProfileEl) {
    checkoutProfileEl.innerHTML = session
      ? `Perfil: <strong>${escapeHtml(session.name)}</strong>${session.email ? ` (${escapeHtml(session.email)})` : ''}`
      : 'Perfil: <strong>Visitante</strong>';
  }
  const cartDrawerProfileEl = document.getElementById('cartDrawerMemberProfile');
  if (cartDrawerProfileEl) {
    cartDrawerProfileEl.innerHTML = session
      ? `Perfil Ativo: <strong style="color: var(--ink-primary);">${escapeHtml(session.name)}</strong> (38 medidas sincronizadas)`
      : 'Perfil Ativo: <strong style="color: var(--ink-primary);">Visitante</strong> (entre para sincronizar medidas)';
  }

  // 4. Área de chamada do clube na página inicial
  const clubBannerCta = document.querySelector('.club-banner-cta');
  if (clubBannerCta) {
    if (user) {
      clubBannerCta.innerHTML = `
        <button class="btn-ink-primary" onclick="toggleProfileDrawer(true)">
          Acessar Meu Lounge Privé →
        </button>
        <a class="link-small-login" onclick="logoutUser()" style="cursor:pointer;">Sair da conta (${escapeHtml(user)}) ↗</a>
      `;
    } else {
      clubBannerCta.innerHTML = `
        <button class="btn-ink-primary" onclick="openAuthModal('signup')">
          Criar Conta Aguiar Privé →
        </button>
        <a class="link-small-login" onclick="openAuthModal('signin')">Já é membro? Fazer login ↗</a>
      `;
    }
  }
}

function clearAuthPasswordInputs() {
  ['authPasswordInput', 'signUpPassword', 'signUpPasswordConfirm', 'resetCurrentPasswordInput', 'resetNewPasswordInput'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
}

async function handleAuthSubmit(event, mode) {
  event.preventDefault();
  clearAuthFeedback();

  if (mode === 'signup') {
    const name = (document.getElementById('signUpName')?.value || '').trim();
    const email = normalizeEmail(document.getElementById('signUpEmail')?.value);
    const phone = (document.getElementById('signUpPhone')?.value || '').trim();
    const suite = document.getElementById('signUpSuite')?.value || 'São Paulo — Jardins';
    const password = document.getElementById('signUpPassword')?.value || '';
    const confirmPassword = document.getElementById('signUpPasswordConfirm')?.value || '';

    if (name.length < 2) {
      showAuthFeedback('Informe seu nome completo para criar o cadastro.', 'error');
      return;
    }
    if (!isValidEmail(email)) {
      showAuthFeedback('Informe um endereço de e-mail válido (ex: nome@dominio.com).', 'error');
      return;
    }
    if (password.length < 6 || password.length > 128) {
      showAuthFeedback('A senha deve conter entre 6 e 128 caracteres.', 'error');
      return;
    }
    if (password !== confirmPassword) {
      showAuthFeedback('As senhas digitadas não conferem.', 'error');
      return;
    }

    if (HAS_BACKEND) {
      try {
        const resData = await apiFetch('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify({ name, email, phone, suite, password, remember: true })
        });
        memberOrdersList = Array.isArray(resData.orders) ? resData.orders : [];
        loginUser(resData.user, true);
        clearAuthPasswordInputs();
        showToastNotice(`Cadastro concluído! Bem-vindo ao Lounge Privé, ${resData.user.name} (${resData.user.email}).`);
        closeAuthModal();
      } catch (err) {
        if (err.code === 'EMAIL_EXISTS') {
          showAuthFeedback(
            `Não foi possível concluir o cadastro com este e-mail. <button type="button" onclick="setAuthMode('signin', '${escapeHtml(email)}')">Fazer login agora</button>`,
            'error'
          );
        } else {
          showAuthFeedback(escapeHtml(err.message), 'error');
        }
      }
      return;
    }

    const accounts = getRegisteredAccounts();
    if (accounts[email]) {
      showAuthFeedback(
        `O e-mail <strong>${escapeHtml(email)}</strong> já está cadastrado. <button type="button" onclick="setAuthMode('signin', '${escapeHtml(email)}')">Fazer login agora</button>`,
        'error'
      );
      return;
    }

    const passwordHash = await hashPassword(password);
    const newAccount = {
      name,
      email,
      phone,
      suite,
      memberId: `#AG-${new Date().getFullYear()}-${Math.floor(10 + Math.random() * 89)}`,
      passwordHash,
      createdAt: new Date().toISOString()
    };

    accounts[email] = newAccount;
    saveRegisteredAccounts(accounts);
    loginUser(newAccount, true);
    clearAuthPasswordInputs();
    showToastNotice(`Cadastro concluído! Bem-vindo ao Lounge Privé, ${name} (${email}).`);
    closeAuthModal();
    return;
  }

  // Fluxo de login com e-mail e senha cadastrados
  const email = normalizeEmail(document.getElementById('authEmailInput')?.value);
  const password = document.getElementById('authPasswordInput')?.value || '';
  const remember = document.getElementById('chkSaveLogin')?.checked !== false;

  if (!isValidEmail(email)) {
    showAuthFeedback('Digite um endereço de e-mail válido para entrar.', 'error');
    return;
  }
  if (!password) {
    showAuthFeedback('Digite sua senha de acesso.', 'error');
    return;
  }

  if (HAS_BACKEND) {
    try {
      const resData = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password, remember })
      });
      memberOrdersList = Array.isArray(resData.orders) ? resData.orders : [];
      loginUser(resData.user, remember);
      clearAuthPasswordInputs();
      showToastNotice(`Acesso autorizado • Bem-vindo de volta, ${resData.user.name}!`);
      closeAuthModal();
    } catch (err) {
      if (err.code === 'INVALID_CREDENTIALS') {
        showAuthFeedback(
          `E-mail ou senha inválidos. Confira seus dados ou <button type="button" onclick="setAuthMode('signup', '${escapeHtml(email)}')">cadastre um novo e-mail</button>.`,
          'error'
        );
      } else {
        showAuthFeedback(escapeHtml(err.message), 'error');
      }
    }
    return;
  }

  const accounts = getRegisteredAccounts();
  const account = accounts[email];
  const enteredHash = account ? await hashPassword(password) : '';
  if (!account || enteredHash !== account.passwordHash) {
    showAuthFeedback(
      `E-mail ou senha inválidos. Confira seus dados ou <button type="button" onclick="setAuthMode('signup', '${escapeHtml(email)}')">cadastre um novo e-mail</button>.`,
      'error'
    );
    return;
  }

  loginUser(account, remember);
  clearAuthPasswordInputs();
  showToastNotice(`Acesso autorizado • Bem-vindo de volta, ${account.name}!`);
  closeAuthModal();
}

// Seleção da forma de pagamento, cartão e faturamento Concierge
function selectPaymentMethod(method) {
  document.querySelectorAll('.payment-option-tab').forEach(el => el.classList.remove('selected'));
  const boxPix = document.getElementById('box-pix-content');
  const boxCard = document.getElementById('box-card-content');
  const boxConcierge = document.getElementById('box-concierge-content');

  if (method === 'pix') {
    const tabPix = document.getElementById('tab-pix');
    if (tabPix) tabPix.classList.add('selected');
    if (boxPix) boxPix.style.display = 'block';
    if (boxCard) boxCard.style.display = 'none';
    if (boxConcierge) boxConcierge.style.display = 'none';
  } else if (method === 'card') {
    const tabCard = document.getElementById('tab-card');
    if (tabCard) tabCard.classList.add('selected');
    if (boxPix) boxPix.style.display = 'none';
    if (boxCard) boxCard.style.display = 'block';
    if (boxConcierge) boxConcierge.style.display = 'none';
    populateInstallmentOptions();
  } else if (method === 'concierge') {
    const tabConcierge = document.getElementById('tab-concierge');
    if (tabConcierge) tabConcierge.classList.add('selected');
    if (boxPix) boxPix.style.display = 'none';
    if (boxCard) boxCard.style.display = 'none';
    if (boxConcierge) boxConcierge.style.display = 'block';
  }
}

// Formatação do número do cartão e atualização da prévia visual
function handleCardNumberInput(input) {
  let val = input.value.replace(/\D/g, '').substring(0, 16);
  let formatted = val.replace(/(\d{4})(?=\d)/g, '$1 ');
  input.value = formatted;

  const displayEl = document.getElementById('cardDisplayNumber');
  const badgeEl = document.getElementById('cardBrandBadge');
  const iconEl = document.getElementById('cardDetectedIcon');

  if (val.length === 0) {
    if (displayEl) displayEl.innerText = '•••• •••• •••• ••••';
    if (badgeEl) badgeEl.innerText = 'AGUIAR PRIVÉ';
    if (iconEl) iconEl.innerText = '';
    return;
  }

  // Mascara os dígitos do meio deixando só início e final visíveis
  let masked = '';
  for (let i = 0; i < 16; i++) {
    if (i > 0 && i % 4 === 0) masked += ' ';
    if (i < val.length) {
      if (i < 4 || i >= val.length - 4) {
        masked += val[i];
      } else {
        masked += '•';
      }
    } else {
      masked += '•';
    }
  }
  if (displayEl) displayEl.innerText = masked;

  // Detecta a bandeira pelos primeiros dígitos
  if (val.startsWith('4')) {
    if (badgeEl) badgeEl.innerText = 'VISA PRIVÉ BLACK';
    if (iconEl) iconEl.innerText = 'Visa';
  } else if (/^5[1-5]|^2[2-7]/.test(val)) {
    if (badgeEl) badgeEl.innerText = 'MASTERCARD BLACK';
    if (iconEl) iconEl.innerText = 'Mastercard';
  } else if (/^3[47]/.test(val)) {
    if (badgeEl) badgeEl.innerText = 'AMEX PLATINUM';
    if (iconEl) iconEl.innerText = 'Amex';
  } else {
    if (badgeEl) badgeEl.innerText = 'AGUIAR PRIVÉ';
    if (iconEl) iconEl.innerText = '';
  }
}

function handleCardHolderInput(input) {
  input.value = input.value.toUpperCase();
  const displayEl = document.getElementById('cardDisplayName');
  if (displayEl) {
    displayEl.innerText = input.value.trim() || 'NOME DO TITULAR';
  }
}

function handleCardExpiryInput(input) {
  let val = input.value.replace(/\D/g, '').substring(0, 4);
  if (val.length >= 3) {
    val = val.substring(0, 2) + '/' + val.substring(2);
  }
  input.value = val;
  const displayEl = document.getElementById('cardDisplayExp');
  if (displayEl) {
    displayEl.innerText = val || 'MM/AA';
  }
}

function handleCardCvvInput(input) {
  input.value = input.value.replace(/\D/g, '').substring(0, 4);
}

function handleCardDocInput(input) {
  let val = input.value.replace(/\D/g, '').substring(0, 11);
  val = val.replace(/(\d{3})(\d)/, '$1.$2');
  val = val.replace(/(\d{3})(\d)/, '$1.$2');
  val = val.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  input.value = val;
}

// Preenche um cartão fictício apenas para facilitar testes na tela
function autoFillHypotheticalCard() {
  const numberInput = document.getElementById('cardNumberInput');
  const holderInput = document.getElementById('cardHolderInput');
  const expInput = document.getElementById('cardExpiryInput');
  const cvvInput = document.getElementById('cardCvvInput');
  const docInput = document.getElementById('cardDocInput');

  if (numberInput) numberInput.value = '4532 8910 2345 6789';
  if (holderInput) holderInput.value = 'ARTHUR MONTGOMERY';
  if (expInput) expInput.value = '12/29';
  if (cvvInput) cvvInput.value = '888';
  if (docInput) docInput.value = '123.456.789-00';

  // Atualiza o cartão visual na tela
  const displayNum = document.getElementById('cardDisplayNumber');
  const displayName = document.getElementById('cardDisplayName');
  const displayExp = document.getElementById('cardDisplayExp');
  const badgeEl = document.getElementById('cardBrandBadge');
  const iconEl = document.getElementById('cardDetectedIcon');

  if (displayNum) displayNum.innerText = '4532 •••• •••• 6789';
  if (displayName) displayName.innerText = 'ARTHUR MONTGOMERY';
  if (displayExp) displayExp.innerText = '12/29';
  if (badgeEl) badgeEl.innerText = 'VISA PRIVÉ BLACK';
  if (iconEl) iconEl.innerText = 'Visa';

  // Já confirma o cartão e abre as opções de parcelamento
  confirmCardAndShowInstallments(true);
  showToastNotice('Cartão hipotético preenchido! Escolha as parcelas e condições abaixo.');
}

// Valida os dados básicos do cartão e libera a escolha de parcelas
function confirmCardAndShowInstallments(isAuto = false) {
  const numberInput = document.getElementById('cardNumberInput');
  const holderInput = document.getElementById('cardHolderInput');
  const expInput = document.getElementById('cardExpiryInput');

  const numberVal = numberInput ? numberInput.value.replace(/\D/g, '') : '';
  const holderVal = holderInput ? holderInput.value.trim() : '';
  const expVal = expInput ? expInput.value.trim() : '';

  if (!isAuto && (numberVal.length < 13 || !holderVal || expVal.length < 5)) {
    alert('Por favor, preencha o número do cartão, nome do titular e validade antes de prosseguir.');
    return;
  }

  const last4 = numberVal.length >= 4 ? numberVal.slice(-4) : '6789';
  const confirmedSummary = document.getElementById('confirmedCardSummary');
  const confirmedHolder = document.getElementById('confirmedCardHolder');

  if (confirmedSummary) confirmedSummary.innerText = `Cartão Final ${last4} Adicionado`;
  if (confirmedHolder) confirmedHolder.innerText = `${holderVal || 'Titular do Cartão'} • Venc. ${expVal || '--/--'}`;

  // Esconde o botão de confirmar cartão e mostra o seletor de parcelas
  const btnAdd = document.getElementById('btnAddCard');
  if (btnAdd) btnAdd.style.display = 'none';

  const installmentsSection = document.getElementById('cardInstallmentsSection');
  if (installmentsSection) {
    installmentsSection.style.display = 'flex';
    populateInstallmentOptions();
    installmentsSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

function clearSensitiveCardFields() {
  ['cardNumberInput', 'cardHolderInput', 'cardExpiryInput', 'cardCvvInput', 'cardDocInput'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  const displayNum = document.getElementById('cardDisplayNumber');
  const displayName = document.getElementById('cardDisplayName');
  const displayExp = document.getElementById('cardDisplayExp');
  const badgeEl = document.getElementById('cardBrandBadge');
  const iconEl = document.getElementById('cardDetectedIcon');
  if (displayNum) displayNum.innerText = '•••• •••• •••• ••••';
  if (displayName) displayName.innerText = 'NOME DO TITULAR';
  if (displayExp) displayExp.innerText = 'MM/AA';
  if (badgeEl) badgeEl.innerText = 'AGUIAR PRIVÉ';
  if (iconEl) iconEl.innerText = '';
}

function editCardDetails() {
  clearSensitiveCardFields();
  const installmentsSection = document.getElementById('cardInstallmentsSection');
  if (installmentsSection) installmentsSection.style.display = 'none';

  const btnAdd = document.getElementById('btnAddCard');
  if (btnAdd) btnAdd.style.display = 'block';

  const numberInput = document.getElementById('cardNumberInput');
  if (numberInput) numberInput.focus();
}

// Planos de parcelamento e preenchimento do select
const INSTALLMENT_PLANS = [
  { count: 1, rate: 0, label: 'Sem Juros (Cortesía Privé)' },
  { count: 2, rate: 0, label: 'Sem Juros (Cortesía Privé)' },
  { count: 3, rate: 0, label: 'Sem Juros (Cortesía Privé)' },
  { count: 4, rate: 0.024, label: 'Taxa de 2,4%' },
  { count: 5, rate: 0.032, label: 'Taxa de 3,2%' },
  { count: 6, rate: 0.041, label: 'Taxa de 4,1%' },
  { count: 7, rate: 0.052, label: 'Taxa de 5,2%' },
  { count: 8, rate: 0.063, label: 'Taxa de 6,3%' },
  { count: 9, rate: 0.074, label: 'Taxa de 7,4%' },
  { count: 10, rate: 0.085, label: 'Taxa de 8,5%' },
  { count: 12, rate: 0.099, label: 'Taxa de 9,9%' }
];

function getCartSubtotal() {
  return cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
}

async function recordOrdersFromCart(paymentMethod, installments, idPrefix, priceMultiplier, statusDesc, note) {
  if (HAS_BACKEND) {
    const resData = await apiFetch('/api/orders', {
      method: 'POST',
      body: JSON.stringify({
        paymentMethod,
        installments,
        items: cart.map(item => ({
          id: item.id,
          qty: item.qty,
          tag: item.tag
        }))
      })
    });
    memberOrdersList = Array.isArray(resData.orders) ? resData.orders : memberOrdersList;
    cart = [];
    updateCartBadges();
    renderCartDrawer();
    renderCheckoutRecap();
    switchMainView('home');
    return resData.created && resData.created[0] ? resData.created[0].id : `${idPrefix}-0001`;
  }

  const baseOrderNum = Math.floor(1000 + Math.random() * 9000);
  const createdIds = [];

  cart.forEach((item, idx) => {
    const orderId = cart.length === 1
      ? `${idPrefix}-${baseOrderNum}`
      : `${idPrefix}-${baseOrderNum}-${idx + 1}`;
    createdIds.push(orderId);
    const qtyLabel = item.qty > 1 ? ` (${item.qty}x)` : '';
    const itemTotal = item.price * item.qty * priceMultiplier;

    memberOrdersList.unshift({
      id: orderId,
      title: `${item.name}${qtyLabel}`,
      category: CATEGORY_LABELS[item.category] || 'Alta Alfaiataria',
      fabric: `${item.fabric}${item.tag ? ` • ${item.tag}` : ''}`,
      price: formatBRL(itemTotal),
      date: 'Hoje',
      status: 'processing',
      statusLabel: 'Em Processamento',
      statusDesc,
      step: 2,
      badgeColor: 'gold',
      note,
      image: item.image
    });
  });

  saveOrdersForCurrentMember();

  cart = [];
  updateCartBadges();
  renderCartDrawer();
  renderCheckoutRecap();
  switchMainView('home');
  return createdIds[0];
}

function populateInstallmentOptions() {
  const select = document.getElementById('installmentSelect');
  if (!select) return;

  const subtotal = getCartSubtotal();
  const subtotalDisplay = document.getElementById('instSubtotalDisplay');
  if (subtotalDisplay) subtotalDisplay.innerText = formatBRL(subtotal);

  select.innerHTML = '';
  INSTALLMENT_PLANS.forEach(plan => {
    const totalWithInterest = subtotal * (1 + plan.rate);
    const installmentValue = totalWithInterest / plan.count;

    const opt = document.createElement('option');
    opt.value = plan.count;
    opt.innerText = `${plan.count}x de ${formatBRL(installmentValue)} (Total: ${formatBRL(totalWithInterest)}) • ${plan.rate === 0 ? 'Sem Juros' : `Taxa de ${(plan.rate * 100).toFixed(1)}%`}`;
    select.appendChild(opt);
  });

  handleInstallmentChange(select.value || 1);
}

function handleInstallmentChange(countValue) {
  const count = parseInt(countValue, 10) || 1;
  const subtotal = getCartSubtotal();
  const plan = INSTALLMENT_PLANS.find(p => p.count === count) || INSTALLMENT_PLANS[0];

  const totalWithInterest = subtotal * (1 + plan.rate);
  const installmentValue = totalWithInterest / plan.count;
  const interestAmount = totalWithInterest - subtotal;

  const planEl = document.getElementById('instSelectedPlan');
  const rateEl = document.getElementById('instRateDisplay');
  const totalEl = document.getElementById('instTotalDisplay');

  if (planEl) planEl.innerText = `${plan.count}x de ${formatBRL(installmentValue)}`;
  if (rateEl) {
    if (plan.rate === 0) {
      rateEl.innerText = 'Sem Juros (Cortesía Privé)';
      rateEl.style.background = 'rgba(46, 125, 50, 0.15)';
      rateEl.style.color = '#2E7D32';
    } else {
      rateEl.innerText = `Pequena taxa de ${(plan.rate * 100).toFixed(1)}% (+${formatBRL(interestAmount)})`;
      rateEl.style.background = 'rgba(164, 123, 54, 0.14)';
      rateEl.style.color = 'var(--gold-antique)';
    }
  }
  if (totalEl) totalEl.innerText = formatBRL(totalWithInterest);
}

async function processPixPayment() {
  if (cart.length === 0) {
    alert('Sua sacola está vazia. Adicione ao menos um produto do catálogo antes de confirmar o pagamento.');
    return;
  }
  try {
    const subtotal = getCartSubtotal();
    const pixFinal = subtotal * 0.95;
    const firstId = await recordOrdersFromCart(
      'pix',
      1,
      'PX',
      0.95,
      'Pagamento via PIX confirmado. Encaminhado para corte manual.',
      'Entrada na fila de confecção e prova. Seu Master Tailor entrará em contato para agendar sua suíte.'
    );
    alert(`Pagamento via PIX confirmado!\n\nPedido #${firstId} registrado no valor de ${formatBRL(pixFinal)} (5% OFF). Seu Master Tailor foi notificado e entrará em contato para sua prova.`);
  } catch (err) {
    alert(err.message || 'Erro ao registrar pedido via PIX.');
  }
}

async function processCardPayment() {
  if (cart.length === 0) {
    alert('Sua sacola está vazia. Adicione ao menos um produto do catálogo antes de finalizar o pagamento.');
    return;
  }
  try {
    const count = document.getElementById('installmentSelect')?.value || '1';
    const plan = INSTALLMENT_PLANS.find(p => p.count === parseInt(count, 10)) || INSTALLMENT_PLANS[0];
    const subtotal = getCartSubtotal();
    const totalWithInterest = subtotal * (1 + plan.rate);
    const installmentValue = totalWithInterest / plan.count;

    const firstId = await recordOrdersFromCart(
      'card',
      plan.count,
      'AG',
      1 + plan.rate,
      'Pedido aprovado no cartão. Encaminhado para corte manual.',
      'Entrada na fila de confecção e prova. Concierge agendará o horário na sua suíte.'
    );

    clearSensitiveCardFields();
    editCardDetails();
    alert(`Pagamento Aprovado com Sucesso!\n\nPedido #${firstId} registrado no Cartão de Crédito em ${plan.count}x de ${formatBRL(installmentValue)}.\nTotal: ${formatBRL(totalWithInterest)}.\n\nSeu Master Tailor e Concierge Dedicado foram notificados para o agendamento da prova.`);
  } catch (err) {
    alert(err.message || 'Erro ao registrar pedido no cartão.');
  }
}

async function processConciergePayment() {
  if (cart.length === 0) {
    alert('Sua sacola está vazia. Adicione ao menos um produto do catálogo antes de solicitar o faturamento.');
    return;
  }
  try {
    const firstId = await recordOrdersFromCart(
      'concierge',
      1,
      'CN',
      1,
      'Faturamento em análise pelo Concierge particular.',
      'Protocolo aberto. Confecção liberada e prova pré-agendada.'
    );
    alert(`Solicitação de Faturamento Concierge Privé enviada com sucesso!\n\nO número de protocolo VIP #${firstId} foi aberto. Nossa equipe de concierge entrará em contato via WhatsApp / E-mail para formalizar a fatura.`);
  } catch (err) {
    alert(err.message || 'Erro ao registrar solicitação Concierge.');
  }
}

function copyPixCode() {
  const input = document.getElementById('pixKeyInput');
  if (!input) return;
  input.select();
  navigator.clipboard.writeText(input.value).then(() => {
    const btn = document.getElementById('copyPixBtn');
    if (btn) {
      btn.innerText = 'Copiado!';
      btn.style.background = '#2E7D32';
      setTimeout(() => {
        btn.innerText = 'Copiar Chave';
        btn.style.background = '';
      }, 2500);
    }
  }).catch(() => {
    alert('Chave copiada para a área de transferência!');
  });
}

// Cronômetro regressivo da validade do código PIX
let countdownMinutes = 14;
let countdownSeconds = 52;
setInterval(() => {
  if (countdownSeconds === 0) {
    if (countdownMinutes === 0) return;
    countdownMinutes--;
    countdownSeconds = 59;
  } else {
    countdownSeconds--;
  }
  const timerEl = document.getElementById('pix-countdown');
  if (timerEl) {
    timerEl.innerText = `${countdownMinutes}:${countdownSeconds < 10 ? '0' : ''}${countdownSeconds}`;
  }
}, 1000);

// Inicialização quando a página termina de carregar
document.addEventListener('DOMContentLoaded', () => {
  // Aplica o tema salvo ou segue o sistema
  initTheme();
  // Inicia o carrossel do topo com as barras de progresso
  initHeroCarousel();
  // Monta os cards de produtos na tela inicial
  renderProductsCatalog('todos');
  // Prepara a sacola e os contadores
  renderCartDrawer();
  updateCartBadges();
  // Carrega sessão e pedidos salvos (e sincroniza com o backend se estiver rodando)
  loadOrdersForCurrentMember();
  updateLoggedUserState();
  if (HAS_BACKEND) {
    syncSessionFromServer();
    syncReviewsFromServer();
  }
  // Inicia a troca animada da palavra no título ("SHIRT" -> "PANTS" -> "BLAZER" -> "FIT")
  initHeroWordRotator();
  // Prepara o login Google se a biblioteca tiver carregado
  initGoogleAuth();
});

// Controle de tema claro, escuro e automático
function initTheme() {
  const savedTheme = localStorage.getItem('sartoria-theme') || 'auto';
  applyTheme(savedTheme);

  // Acompanha em tempo real se o usuário mudar o tema do navegador/sistema
  try {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    mediaQuery.addEventListener('change', () => {
      if ((localStorage.getItem('sartoria-theme') || 'auto') === 'auto') {
        applyTheme('auto');
      }
    });
  } catch (e) {
    // Navegadores mais antigos podem não suportar addEventListener em matchMedia
  }
}

const THEME_ICONS = {
  moon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`,
  sun: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>`,
  auto: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"></path></svg>`
};

function applyTheme(theme) {
  const root = document.documentElement;
  const label = document.getElementById('themeLabel');
  const icon = document.getElementById('themeIcon');
  const headerIcon = document.getElementById('themeHeaderIcon');

  if (theme === 'dark') {
    root.setAttribute('data-theme', 'dark');
    if (label) label.innerText = 'Tema: Escuro';
    if (icon) icon.innerHTML = THEME_ICONS.moon;
    if (headerIcon) headerIcon.innerHTML = THEME_ICONS.moon;
  } else if (theme === 'light') {
    root.setAttribute('data-theme', 'light');
    if (label) label.innerText = 'Tema: Claro';
    if (icon) icon.innerHTML = THEME_ICONS.sun;
    if (headerIcon) headerIcon.innerHTML = THEME_ICONS.sun;
  } else {
    // Modo automático: segue a preferência do sistema
    root.removeAttribute('data-theme');
    const isDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (label) label.innerText = isDark ? 'Tema: Auto Escuro' : 'Tema: Auto Claro';
    if (icon) icon.innerHTML = THEME_ICONS.auto;
    if (headerIcon) headerIcon.innerHTML = THEME_ICONS.auto;
  }
}

function toggleTheme() {
  const current = localStorage.getItem('sartoria-theme') || 'auto';
  let next = 'light';
  if (current === 'auto') {
    const isDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    next = isDark ? 'light' : 'dark';
  } else if (current === 'light') {
    next = 'dark';
  } else {
    next = 'auto';
  }
  localStorage.setItem('sartoria-theme', next);
  applyTheme(next);
  showToastNotice(`Tema alterado: ${next === 'dark' ? 'Modo Escuro Ativado' : next === 'light' ? 'Modo Claro Ativado' : 'Modo Automático Ativado'}`);
}

// Controle do carrossel principal
let currentHeroSlide = 0;
const totalHeroSlides = 4;
const HERO_SLIDE_DURATION = 4800; // tempo de cada slide em ms
let heroSlideProgress = 0;
let isHeroCarouselPaused = false;
let heroCarouselInterval = null;

function initHeroCarousel() {
  const frame = document.getElementById('heroCarouselFrame');
  if (!frame) return;

  // Só pausa no hover em dispositivos com mouse de verdade; no celular, um toque dispara mouseenter e travaria a barra
  const hasFinePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (hasFinePointer) {
    frame.addEventListener('mouseenter', () => {
      isHeroCarouselPaused = true;
    });
    frame.addEventListener('mouseleave', () => {
      isHeroCarouselPaused = false;
    });
  }

  // Suporte a deslizar o dedo (swipe) no celular
  let touchStartX = 0;
  let touchEndX = 0;
  frame.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });
  frame.addEventListener('touchend', (e) => {
    isHeroCarouselPaused = false;
    touchEndX = e.changedTouches[0].screenX;
    if (touchEndX < touchStartX - 45) {
      nextHeroSlide();
    } else if (touchEndX > touchStartX + 45) {
      prevHeroSlide();
    }
  }, { passive: true });
  frame.addEventListener('touchcancel', () => {
    isHeroCarouselPaused = false;
  }, { passive: true });

  // Mostra o primeiro slide e inicia o avanço automático
  setHeroSlide(0);
  startHeroCarouselTimer();
}

function startHeroCarouselTimer() {
  if (heroCarouselInterval) clearInterval(heroCarouselInterval);
  const stepMs = 40;
  const progressIncrement = (stepMs / HERO_SLIDE_DURATION) * 100;

  heroCarouselInterval = setInterval(() => {
    if (isHeroCarouselPaused) return;

    heroSlideProgress += progressIncrement;
    const currentBar = document.getElementById(`carouselProgress${currentHeroSlide}`);
    if (currentBar) {
      currentBar.style.width = `${Math.min(heroSlideProgress, 100)}%`;
    }

    if (heroSlideProgress >= 100) {
      setHeroSlide((currentHeroSlide + 1) % totalHeroSlides);
    }
  }, stepMs);
}

function setHeroSlide(index) {
  currentHeroSlide = index;
  heroSlideProgress = 0;
  isHeroCarouselPaused = false;

  const slides = document.querySelectorAll('.hero-carousel-slide');
  slides.forEach((slide, i) => {
    if (i === index) {
      slide.classList.add('active');
      // Atualiza o texto técnico no rodapé do carrossel
      const specLeft = document.getElementById('heroCarouselSpecLeft');
      const specRight = document.getElementById('heroCarouselSpecRight');
      if (specLeft && slide.dataset.specLeft) specLeft.innerHTML = slide.dataset.specLeft;
      if (specRight && slide.dataset.specRight) specRight.innerHTML = slide.dataset.specRight;
    } else {
      slide.classList.remove('active');
    }
  });

  // Atualiza as barrinhas de progresso lá em cima
  for (let i = 0; i < totalHeroSlides; i++) {
    const bar = document.getElementById(`carouselProgress${i}`);
    if (bar) {
      if (i < index) {
        bar.style.width = '100%';
      } else if (i === index) {
        bar.style.width = '0%';
      } else {
        bar.style.width = '0%';
      }
    }
  }
}

function nextHeroSlide(event) {
  if (event) event.stopPropagation();
  setHeroSlide((currentHeroSlide + 1) % totalHeroSlides);
}

function prevHeroSlide(event) {
  if (event) event.stopPropagation();
  setHeroSlide((currentHeroSlide - 1 + totalHeroSlides) % totalHeroSlides);
}

// Animação da palavra que alterna no título principal
const HERO_ROTATING_WORDS = ['SHIRT', 'PANTS', 'BLAZER', 'FIT'];
let heroWordCurrentIndex = 0;
let heroWordInterval = null;

function initHeroWordRotator() {
  const wordEl = document.getElementById('heroRotatingWord');
  const wrapEl = document.getElementById('heroRotatorWrap');
  if (!wordEl || !wrapEl) return;

  // Sempre começa com "SHIRT" ao abrir o site
  heroWordCurrentIndex = 0;
  wordEl.innerText = HERO_ROTATING_WORDS[0];

  if (heroWordInterval) clearInterval(heroWordInterval);

  // Troca suavemente a cada 2,4 segundos
  heroWordInterval = setInterval(() => {
    if (document.hidden) return;
    advanceHeroRotatingWord();
  }, 2400);
}

function advanceHeroRotatingWord() {
  const wordEl = document.getElementById('heroRotatingWord');
  const wrapEl = document.getElementById('heroRotatorWrap');
  if (!wordEl || !wrapEl) return;

  heroWordCurrentIndex = (heroWordCurrentIndex + 1) % HERO_ROTATING_WORDS.length;
  const nextWord = HERO_ROTATING_WORDS[heroWordCurrentIndex];

  // Sobe e some com a palavra atual
  wordEl.classList.remove('slide-in-active', 'slide-down-prepare');
  wordEl.classList.add('slide-up-out');

  setTimeout(() => {
    // Troca o texto enquanto está invisível
    wordEl.innerText = nextWord;

    // Posiciona abaixo sem transição para preparar a entrada
    wordEl.classList.remove('slide-up-out');
    wordEl.classList.add('slide-down-prepare');

    // Força o navegador a aplicar a posição antes da animação de subida
    void wordEl.offsetWidth;

    // Entra deslizando de baixo para o centro
    wordEl.classList.remove('slide-down-prepare');
    wordEl.classList.add('slide-in-active');
  }, 320);
}

// Página de detalhes do produto (galeria, medidas, ficha técnica e avaliações)
const CATEGORY_LABELS = {
  camisas: 'Camisas Sociais',
  calcas: 'Calças de Alfaiataria',
  ternos: 'Ternos & Blazers Privé'
};

const CATEGORY_MEASUREMENTS = {
  camisas: {
    profileSummary: 'Colarinho 40 cm • Tórax 104 cm • Cintura 90 cm • Ombro 46 cm • Manga 64 cm',
    customFields: [
      { key: 'm1', label: 'Colarinho (cm)', placeholder: 'Ex: 40' },
      { key: 'm2', label: 'Tórax (cm)', placeholder: 'Ex: 104' },
      { key: 'm3', label: 'Manga (cm)', placeholder: 'Ex: 64' }
    ],
    headers: ['Tam.', 'Colarinho', 'Tórax', 'Cintura', 'Ombro', 'Manga'],
    rows: [
      { size: '38 (P)', vals: ['38 cm', '98 cm', '86 cm', '44 cm', '62 cm'] },
      { size: '40 (M)', vals: ['40 cm', '104 cm', '90 cm', '46 cm', '64 cm'] },
      { size: '41 (M/G)', vals: ['41 cm', '108 cm', '94 cm', '47.5 cm', '65 cm'] },
      { size: '42 (G)', vals: ['42 cm', '112 cm', '98 cm', '49 cm', '66 cm'] },
      { size: '44 (GG)', vals: ['44 cm', '118 cm', '104 cm', '51 cm', '67.5 cm'] }
    ],
    howToMeasure: [
      { part: 'Colarinho', tip: 'Contorne a base do pescoço com folga de um dedo indicador (~1,5 cm) para conforto com gravata.' },
      { part: 'Tórax & Cintura', tip: 'Meça horizontalmente na parte mais larga do peito e na linha natural acima do umbigo.' },
      { part: 'Ombro a Ombro', tip: 'De ponta a ponta dos acrômios pela curvatura natural das costas.' },
      { part: 'Comprimento da Manga', tip: 'Do ponto do ombro até a base do polegar, considerando 1,5 cm de amostra sob o paletó.' }
    ]
  },
  calcas: {
    profileSummary: 'Cintura Alta 86 cm • Quadril 102 cm • Coxa 60 cm • Gancho 28 cm • Barra 19,5 cm',
    customFields: [
      { key: 'm1', label: 'Cintura (cm)', placeholder: 'Ex: 86' },
      { key: 'm2', label: 'Quadril (cm)', placeholder: 'Ex: 102' },
      { key: 'm3', label: 'Entrepernas (cm)', placeholder: 'Ex: 81' }
    ],
    headers: ['Tam.', 'Cintura', 'Quadril', 'Gancho', 'Coxa', 'Entrepernas'],
    rows: [
      { size: '46 (P)', vals: ['80 cm', '96 cm', '27 cm', '57 cm', '79 cm'] },
      { size: '48 (M)', vals: ['84 cm', '100 cm', '27.5 cm', '59 cm', '80 cm'] },
      { size: '50 (M/G)', vals: ['88 cm', '104 cm', '28 cm', '61 cm', '81 cm'] },
      { size: '52 (G)', vals: ['92 cm', '108 cm', '29 cm', '63 cm', '82 cm'] },
      { size: '54 (GG)', vals: ['96 cm', '112 cm', '30 cm', '65 cm', '83 cm'] }
    ],
    howToMeasure: [
      { part: 'Cintura Sartorial', tip: 'Medida na altura do cós alto (cerca de 2 cm abaixo do umbigo) para sustentação Gurkha perfeita.' },
      { part: 'Quadril & Coxa', tip: 'Contorne a região mais ampla do quadril mantendo a fita nivelada sem apertar.' },
      { part: 'Gancho (Rise)', tip: 'Distância vertical entre a costura central e a borda superior do cós para mobilidade ao sentar.' },
      { part: 'Barra Italiana', tip: 'Entrepernas ajustadas com dobra externa de 4,5 cm tocando levemente o peito do sapato.' }
    ]
  },
  ternos: {
    profileSummary: 'Tórax 104 cm • Ombro 46,5 cm • Cintura 90 cm • Comprimento 75 cm • Manga 63,5 cm',
    customFields: [
      { key: 'm1', label: 'Tórax (cm)', placeholder: 'Ex: 104' },
      { key: 'm2', label: 'Ombro (cm)', placeholder: 'Ex: 46.5' },
      { key: 'm3', label: 'Comprimento (cm)', placeholder: 'Ex: 75' }
    ],
    headers: ['Tam.', 'Tórax', 'Ombro', 'Cintura', 'Paletó', 'Manga'],
    rows: [
      { size: '46 (P)', vals: ['96 cm', '44 cm', '84 cm', '73 cm', '61.5 cm'] },
      { size: '48 (M)', vals: ['100 cm', '45.5 cm', '88 cm', '74 cm', '62.5 cm'] },
      { size: '50 (M/G)', vals: ['104 cm', '46.5 cm', '92 cm', '75 cm', '63.5 cm'] },
      { size: '52 (G)', vals: ['108 cm', '48 cm', '96 cm', '76.5 cm', '64.5 cm'] },
      { size: '54 (GG)', vals: ['112 cm', '49.5 cm', '100 cm', '78 cm', '65.5 cm'] }
    ],
    howToMeasure: [
      { part: 'Tórax & Cava', tip: 'Meça com os braços relaxados ao longo do corpo; nossas cavas altas garantem amplitude sem puxar a lapela.' },
      { part: 'Linha de Ombro', tip: 'Ajustada exatamente à queda natural para evitar vincos nas mangas ou excesso de ombreira.' },
      { part: 'Comprimento do Paletó', tip: 'Cobre a curva dos quadris equilibrando a proporção tronco-perna na silhueta clássica.' },
      { part: 'Drop & Cintura', tip: 'Recorte anatômico progressivo com entretela flutuante em crina de cavalo moldada ao seu tronco.' }
    ]
  }
};

const BESPOKE_TIMELINE = [
  {
    num: '01 • CURADORIA',
    title: 'Medidas & Seleção do Tecido',
    desc: 'Conferência das 38 medidas 3D salvas ou coleta guiada de medidas, definição de botões, forro e monograma.'
  },
  {
    num: '02 • CORTE DE MESA',
    title: 'Risco Individual & Entretela',
    desc: 'Molde único traçado em papel pardo exclusivo com seu nome, corte manual à tesoura e costura artesanal.'
  },
  {
    num: '03 • PROVA PRIVÉ',
    title: 'Ajuste com Master Tailor',
    desc: 'Prova presencial nas suítes Jardins (SP), Milão ou Londres — ou envio de peça-piloto com vídeo-concierge.'
  },
  {
    num: '04 • ENTREGA',
    title: 'Capa de Linho & Garantia',
    desc: 'Entrega por portador privativo em cabide de cedro aromático com direito a ajustes vitalícios gratuitos.'
  }
];

const PRODUCT_DETAILS_EXT = {
  'prod-camisa-giza': {
    sku: 'AG-CAM-GIZA45',
    subtitle: 'Tecelagem dois cabos 140/2 em algodão egípcio cultivado no Delta do Nilo, com toque de seda e colarinho estruturado à mão.',
    leadTime: '12 a 16 dias úteis',
    editorialStory: 'Inspirada nas camisas históricas da Via Montenapoleone e Jermyn Street, a Camisa Giza 45 combina fios extralongos Thomas Mason 140/2 com costura francesa de 9 pontos por centímetro, espessura de botão em madrepérola australiana de 3,5 mm e pala dividida para acompanhar o movimento natural dos ombros.',
    gallery: [
      { src: '../assets/images/products/Bespoke-principal.jpg', label: 'Principal', caption: 'Camisa Giza 45 em algodão egípcio branco óptico no manequim de atelier' },
      { src: '../assets/images/products/Bespoke-detalhe.jpg', label: 'Detalhe', caption: 'Macro da trama 140/2, costura 9 pts/cm e botão de madrepérola 3,5 mm' },
      { src: '../assets/images/products/Bespoke-punhos.jpg', label: 'Punhos', caption: 'Punho francês duplo com abotoadura em ouro velho e monograma A.M.' },
      { src: '../assets/images/products/Bespoke-atelier.jpg', label: 'Atelier', caption: 'Trio de colarinhos italianos sobre bancada de nogueira com tesoura de latão' }
    ],
    colors: [
      { name: 'Branco Óptico Savile', hex: '#F6F4EE' },
      { name: 'Azul Céu Milão', hex: '#8EA8C3' },
      { name: 'Marinho Micro-Jacquard', hex: '#28364A' },
      { name: 'Borgonha Privé', hex: '#542632' }
    ],
    fits: ['Slim Sartorial', 'Tailored Classic', 'Conforto Executivo'],
    customization: {
      label: 'Estilo de Colarinho',
      options: ['Italiano Cutaway', 'Francês Clássico', 'Semi-Spread Privé']
    },
    monogram: true,
    technicalSpecs: [
      { label: 'Tecelagem / Mill', value: 'Thomas Mason (Albino, Itália)' },
      { label: 'Composição', value: '100% Algodão Egípcio Giza 45 (Extra-Long Staple)' },
      { label: 'Titulação do Fio', value: '140/2 Two-Ply Twill & Popeline' },
      { label: 'Densidade de Costura', value: '9 pontos por centímetro (Agulha Única)' },
      { label: 'Botões', value: 'Madrepérola Australiana 3,5 mm com ponto pé de galinha' },
      { label: 'Pala & Reforço', value: 'Pala dividida (Split Yoke) e mosca lateral triangular' },
      { label: 'Colarinho & Punhos', value: 'Entretela flutuante alemã • Barbatanas removíveis em latão' },
      { label: 'Origem de Confecção', value: 'Atelier Sartoria Aguiar — Corte Individual' }
    ],
    care: [
      'Lavar à mão ou em ciclo delicado a frio (máx. 30°C) com sabão neutro.',
      'Secar à sombra em cabide largo de madeira evitando torção do colarinho.',
      'Passar levemente úmida a vapor (110°C), preservando a estrutura da entretela.',
      'Retirar as barbatanas de latão antes de cada lavagem.'
    ],
    fitMetrics: { fitAccuracy: 99, fabricQuality: 100, handcraft: 98 },
    reviews: [
      {
        author: 'Henrique Albuquerque',
        initials: 'HA',
        location: 'São Paulo — Suíte Jardins',
        verified: true,
        rating: 5,
        date: '12 de Outubro, 2026',
        variant: 'Branco Óptico Savile • Tailored Classic • 38 Medidas 3D',
        fitFeedback: 'Perfeito Sob Medida',
        title: 'O colarinho italiano mais equilibrado do meu closet',
        comment: 'Usei minhas 38 medidas salvas e a camisa chegou pronta para uma reunião em Zurique. O toque do Giza 45 da Thomas Mason é perceptivelmente superior e o monograma nos punhos ficou extremamente discreto.'
      },
      {
        author: 'Eduardo Vasconcellos',
        initials: 'EV',
        location: 'Milão — Via Montenapoleone',
        verified: true,
        rating: 5,
        date: '29 de Setembro, 2026',
        variant: 'Azul Céu Milão • Slim Sartorial • Tam. 41',
        fitFeedback: 'Perfeito Sob Medida',
        title: 'Costura de 9 pontos impecável',
        comment: 'A pala dividida elimina qualquer puxão nas costas. Botões grossos de madrepérola dão uma presença única mesmo sem gravata.'
      },
      {
        author: 'Rafael Mendonça',
        initials: 'RM',
        location: 'Rio de Janeiro — Leblon',
        verified: true,
        rating: 4,
        date: '14 de Setembro, 2026',
        variant: 'Marinho Micro-Jacquard • Tailored Classic',
        fitFeedback: 'Leve ajuste solicitado',
        title: 'Tecido extraordinário, ajuste rápido no punho',
        comment: 'Solicitei 1 cm a menos no punho esquerdo por conta do relógio e o atelier ajustou em 48 horas sem custo. Atendimento impecável.'
      }
    ]
  },
  'prod-calca-gurkha': {
    sku: 'AG-CAL-GURKHA150',
    subtitle: 'Silhueta arquitetônica de cintura alta militar, pregas duplas profundas e fivelas fundidas em latão envelhecido.',
    leadTime: '15 a 20 dias úteis',
    editorialStory: 'Baseada nas calças regimentais britânicas adaptadas pela alfaiataria napolitana, a Calça Gurkha Super 150s dispensa cinto ao abraçar a cintura com duplo trespasse e regulagem lateral. A lã australiana Loro Piana garante recuperação natural de vincos mesmo após longos voos.',
    gallery: [
      { src: '../assets/images/products/S150s-principal.jpg', label: 'Principal', caption: 'Cós Gurkha com fivelas duplas e pregas italianas' },
      { src: '../assets/images/products/S150s-caimento.jpg', label: 'Caimento', caption: 'Vinco vertical alongado e caimento fluido na perna' },
      { src: '../assets/images/products/S150s-cintura.jpg', label: 'Cintura', caption: 'Detalhe das ferragens em ouro antigo polido e pregas profundas' },
      { src: '../assets/images/products/S150s-barra.jpg', label: 'Barra', caption: 'Acabamento com barra italiana de 4,5 cm' }
    ],
    colors: [
      { name: 'Cinza Antracite', hex: '#383A3D' },
      { name: 'Areia Savile', hex: '#C7B8A1' },
      { name: 'Azul Marinho Noturno', hex: '#1E2838' },
      { name: 'Tabaco Profundo', hex: '#4B3629' }
    ],
    fits: ['Gurkha Clássico (2 Pregas)', 'Gurkha Contemporâneo (1 Prega)', 'Corte Reto Liso'],
    customization: {
      label: 'Acabamento da Barra',
      options: ['Barra Italiana 4,5 cm', 'Barra Italiana 5,0 cm', 'Barra Lisa Invisível']
    },
    monogram: false,
    technicalSpecs: [
      { label: 'Tecelagem / Mill', value: 'Loro Piana (Quarona, Itália)' },
      { label: 'Composição', value: '100% Lã Fria Virgem Australiana Super 150s' },
      { label: 'Gramatura', value: '260 g/m² — Quatro Estações' },
      { label: 'Cós & Fechamento', value: 'Gurkha duplo trespasse com fivelas de latão maciço' },
      { label: 'Forro Interno', value: 'Meio-forro até o joelho em Bemberg Cupro antiestático' },
      { label: 'Bolsos', value: 'Bolsos faca em ângulo sartorial + bolso relógio oculto' },
      { label: 'Barra', value: 'Italiana 4,5 cm com fita protetora de calcanhar' },
      { label: 'Origem de Confecção', value: 'Atelier Sartoria Aguiar — Corte Individual' }
    ],
    care: [
      'Arejar por 24 horas após o uso em cabide de pinça forrado em feltro.',
      'Escovar suavemente no sentido da fibra com escova de crina macia.',
      'Somente limpeza a seco especializada quando necessário; vaporizar para soltar vincos.',
      'Nunca usar cinto sobre as fivelas laterais de latão.'
    ],
    fitMetrics: { fitAccuracy: 98, fabricQuality: 100, handcraft: 99 },
    reviews: [
      {
        author: 'Marcelo Castello Branco',
        initials: 'MC',
        location: 'São Paulo — Itaim Bibi',
        verified: true,
        rating: 5,
        date: '19 de Outubro, 2026',
        variant: 'Areia Savile • Gurkha Clássico • 38 Medidas 3D',
        fitFeedback: 'Perfeito Sob Medida',
        title: 'A elegância da cintura alta muda completamente a postura',
        comment: 'Depois que se usa uma Gurkha bem cortada com lã Loro Piana, é difícil voltar para calças comuns. A barra italiana de 4,5 cm dá um peso perfeito sobre o mocassim.'
      },
      {
        author: 'Leonardo Braga',
        initials: 'LB',
        location: 'Londres — Mayfair',
        verified: true,
        rating: 5,
        date: '03 de Outubro, 2026',
        variant: 'Cinza Antracite • Barra 4,5 cm',
        fitFeedback: 'Perfeito Sob Medida',
        title: 'Fivelas sólidas e tecido que não amassa',
        comment: 'Viajei de Londres a Milão com ela e desci do voo praticamente sem marcas. O cós estendido segura muito bem.'
      }
    ]
  },
  'prod-costume-fullcanvas': {
    sku: 'AG-TER-FULLCANVAS',
    subtitle: 'O ápice da alfaiataria tradicional: entretela flutuante em crina de cavalo costurada à mão que se molda ao seu corpo.',
    leadTime: '22 a 28 dias úteis',
    editorialStory: 'Diferente de ternos colados industrialmente, o Costume Aguiar Privé Full Canvas utiliza uma armadura viva de lona de linho e crina de cavalo que acompanha o movimento do tórax. Cada casa de botão da lapela milanesa recebe mais de 120 pontos manuais em fio de seda torcida.',
    gallery: [
      { src: '../assets/images/products/Fcanvas-principal.jpg', label: 'Principal', caption: 'Costume Full Canvas em Lã & Seda Midnight Navy' },
      { src: '../assets/images/products/Fcanvas-dedatlhe.jpg', label: 'Detalhe', caption: 'Construção da lapela peaked milanesa e punho funcional' },
      { src: '../assets/images/products/Fcanvas-silhueta.jpg', label: 'Silhueta', caption: 'Caimento completo de gala e executivo' },
      { src: '../assets/images/products/Fcanvas-tecido.jpg', label: 'Tecido', caption: 'Tecido Scabal e entretela flutuante em crina de cavalo' }
    ],
    colors: [
      { name: 'Midnight Navy Scabal', hex: '#1B2436' },
      { name: 'Grafite Executivo', hex: '#333438' },
      { name: 'Preto Gala', hex: '#141414' }
    ],
    fits: ['Savile Row Estruturado', 'Milão Contemporâneo', 'Napoletano Leve'],
    customization: {
      label: 'Desenho da Lapela',
      options: ['Peaked Milanesa (Bico)', 'Notch Clássica (Entalhe)', 'Shawl Gala em Seda']
    },
    monogram: true,
    technicalSpecs: [
      { label: 'Tecelagem / Mill', value: 'Scabal (Huddersfield / Bruxelas)' },
      { label: 'Composição', value: '85% Lã Virgem Super 160s • 15% Seda Mulberry' },
      { label: 'Gramatura', value: '280 g/m² com brilho acetinado discreto' },
      { label: 'Construção Interna', value: '100% Full Canvas Flutuante em Crina de Cavalo e Linho' },
      { label: 'Forro', value: '100% Cupro Bemberg Japonês respirável' },
      { label: 'Punhos', value: '4 botões de chifre natural com casas abertas funcionais' },
      { label: 'Horas de Trabalho', value: '62 horas artesanais + 2 provas privativas incluídas' },
      { label: 'Acompanha', value: 'Paletó + Calça sob medida + Capa de linho + Cabide cedro' }
    ],
    care: [
      'Descansar no cabide anatômico largo por pelo menos 48h após o uso.',
      'Vaporizar a distância segura; evitar prensa industrial que achate o rolamento da lapela.',
      'Limpeza a seco artesanal no máximo 1 a 2 vezes ao ano.',
      'Inclui revisão e ajustes gratuitos vitalícios em qualquer suíte Aguiar.'
    ],
    fitMetrics: { fitAccuracy: 100, fabricQuality: 100, handcraft: 100 },
    reviews: [
      {
        author: 'Arthur Montgomery',
        initials: 'AM',
        location: 'São Paulo — Suíte Jardins',
        verified: true,
        rating: 5,
        date: '21 de Outubro, 2026',
        variant: 'Midnight Navy Scabal • Peaked Milanesa • 38 Medidas 3D',
        fitFeedback: 'Perfeito Sob Medida',
        title: 'Uma segunda pele em Full Canvas',
        comment: 'Fiz a primeira prova na Suíte Jardins com o Matteo Rossi e a segunda foi apenas conferência. O rolamento da lapela sem colagem e a leveza nos ombros são incomparáveis.'
      },
      {
        author: 'Guilherme Nogueira',
        initials: 'GN',
        location: 'São Paulo — Vila Nova Conceição',
        verified: true,
        rating: 5,
        date: '08 de Outubro, 2026',
        variant: 'Grafite Executivo • Notch Clássica',
        fitFeedback: 'Perfeito Sob Medida',
        title: 'Vale cada hora de trabalho artesanal',
        comment: 'As casas funcionais nos punhos e o monograma bordado no bolso interno elevam o traje a peça de colecionador.'
      }
    ]
  },
  'prod-blazer-nautico': {
    sku: 'AG-BLZ-RIVIERA62',
    subtitle: 'Blazer trespassado 6x2 com ombro napolitano spalla camicia, tecido hopsack respirável e botões brasão em ouro velho.',
    leadTime: '18 a 22 dias úteis',
    editorialStory: 'Pensado para transitar da sala de conselho à costa mediterrânea, o Blazer Náutico 6x2 emprega lã Hopsack de trama aberta da Vitale Barberis Canonico — praticamente imune a amassados — combinada ao ombro desconstruído spalla camicia e bolso barchetta curvado.',
    gallery: [
      { src: '../assets/images/products/Breasted-principal.jpg', label: 'Principal', caption: 'Blazer Trespassado 6x2 com botões brasão em ouro velho' },
      { src: '../assets/images/products/Breasted-perfil.jpg', label: 'Perfil', caption: 'Caimento napolitano com cintura acentuada' },
      { src: '../assets/images/products/Breasted-ombro.jpg', label: 'Ombro', caption: 'Construção spalla camicia, AMF manual e trama hopsack' },
      { src: '../assets/images/products/Breasted-corte.jpg', label: 'Corte', caption: 'Meio-forro borboleta respirável e corte no atelier' }
    ],
    colors: [
      { name: 'Azul Marinho Riviera', hex: '#1B2D48' },
      { name: 'Marfim Estival', hex: '#EAE3D2' },
      { name: 'Verde Esmeralda Escuro', hex: '#1D372E' }
    ],
    fits: ['Napoletano Spalla Camicia', 'Estruturado Clássico'],
    customization: {
      label: 'Botões do Blazer',
      options: ['Ouro Velho Brasão Aguiar', 'Madrepérola Fumê', 'Chifre Escuro Fosco']
    },
    monogram: true,
    technicalSpecs: [
      { label: 'Tecelagem / Mill', value: 'Vitale Barberis Canonico (Biella, 1663)' },
      { label: 'Composição', value: '100% Lã Hopsack Super 130s Alta Torção' },
      { label: 'Gramatura', value: '270 g/m² — Trama aberta respirável anti-vinco' },
      { label: 'Modelagem', value: 'Trespassado 6x2 (fecha no botão intermediário)' },
      { label: 'Ombro & Bolso', value: 'Spalla Camicia sem enchimento + bolso peito Barchetta' },
      { label: 'Forro', value: 'Meio-forro borboleta para máxima ventilação térmica' },
      { label: 'Botões', value: 'Metal banhado em ouro velho polido ou chifre natural' },
      { label: 'Pesponto', value: 'Pesponto manual AMF em toda a borda da lapela e bolsos' }
    ],
    care: [
      'Excelente resistência para viagens; basta pendurar em ambiente ventilado após abrir a mala.',
      'Escovar suavemente para remover poeira superficial.',
      'Proteger os botões metálicos durante a limpeza a seco especializada.'
    ],
    fitMetrics: { fitAccuracy: 98, fabricQuality: 99, handcraft: 99 },
    reviews: [
      {
        author: 'Fernando Lacerda',
        initials: 'FL',
        location: 'Milão — Brera',
        verified: true,
        rating: 5,
        date: '15 de Outubro, 2026',
        variant: 'Azul Marinho Riviera • Botões Ouro Velho',
        fitFeedback: 'Perfeito Sob Medida',
        title: 'Leve como uma camisa, imponente como um double-breasted',
        comment: 'O hopsack da VBC respira muito bem e o ombro spalla camicia tira qualquer rigidez do blazer trespassado. Combina tanto com calça cinza quanto com sarja off-white.'
      },
      {
        author: 'Diogo Ferraz',
        initials: 'DF',
        location: 'São Paulo — Jardins',
        verified: true,
        rating: 5,
        date: '27 de Setembro, 2026',
        variant: 'Azul Marinho Riviera • Madrepérola Fumê',
        fitFeedback: 'Perfeito Sob Medida',
        title: 'Acabamento AMF manual impressionante',
        comment: 'Optei pelos botões em madrepérola fumê para usar em jantares informais. O corte 6x2 alonga muito o tronco.'
      }
    ]
  },
  'prod-calca-pleated-flannel': {
    sku: 'AG-CAL-FOX340',
    subtitle: 'Flanela inglesa de 340g da lendária Fox Brothers com ajustadores laterais e caimento vertical impecável.',
    leadTime: '15 a 20 dias úteis',
    editorialStory: 'Tecida em Somerset, Inglaterra, pela casa fundada em 1772 que inventou a flanela de lã penteada, esta peça oferece textura aveludada rica e densidade de 340g/m² que garante um caimento reto e solene da cintura até o sapato.',
    gallery: [
      { src: '../assets/images/products/Fbrothers-principal.jpg', label: 'Principal', caption: 'Flanela Fox Brothers 340g com caimento reto inglês' },
      { src: '../assets/images/products/Fbrothers-cos.jpg', label: 'Cós', caption: 'Cós estendido limpo sem passantes e ajustadores laterais' },
      { src: '../assets/images/products/Fbrothers-caimento.jpg', label: 'Caimento', caption: 'Linha vertical pesada e barra italiana de 5,0 cm' },
      { src: '../assets/images/products/Fbrothers-tecido.jpg', label: 'Tecido', caption: 'Lã cardada britânica Fox Brothers Somerset' }
    ],
    colors: [
      { name: 'Cinza Médio Somerset', hex: '#636569' },
      { name: 'Chumbo Clássico', hex: '#2F3134' },
      { name: 'Creme Inverno', hex: '#D8CFC0' }
    ],
    fits: ['Clássico Inglês (1 Prega)', 'Sartorial Reto (Sem Pregas)'],
    customization: {
      label: 'Cós & Ajustadores',
      options: ['Cós Estendido + Ajustadores', 'Cós Clássico com Passantes', 'Barra Italiana 5,0 cm']
    },
    monogram: false,
    technicalSpecs: [
      { label: 'Tecelagem / Mill', value: 'Fox Brothers & Co. (Somerset, Inglaterra)' },
      { label: 'Composição', value: '100% Lã Virgem Penteada Inglesa' },
      { label: 'Gramatura', value: '340 g/m² — Peso de Outono/Inverno' },
      { label: 'Cós', value: 'Cós estendido com gancho duplo oculto e fivelas laterais' },
      { label: 'Forro Interno', value: 'Forro frontal até abaixo do joelho para zero atrito' },
      { label: 'Acabamento', value: 'Pregas voltadas para dentro ao estilo Savile Row' }
    ],
    care: [
      'Escovar sempre após o uso com escova própria para flanela.',
      'Manter em cabide com prensa suave de feltro para preservar o vinco.',
      'Lavar exclusivamente a seco em tinturaria especializada.'
    ],
    fitMetrics: { fitAccuracy: 97, fabricQuality: 100, handcraft: 98 },
    reviews: [
      {
        author: 'Gustavo Salles',
        initials: 'GS',
        location: 'Curitiba — Batel',
        verified: true,
        rating: 5,
        date: '11 de Outubro, 2026',
        variant: 'Cinza Médio Somerset • Ajustadores Laterais',
        fitFeedback: 'Perfeito Sob Medida',
        title: 'A famosa flanela Fox Brothers faz jus à lenda',
        comment: 'Tem um peso maravilhoso ao caminhar e não marca o joelho. Com blazer marinho fica o conjunto definitivo.'
      }
    ]
  },
  'prod-camisa-linho-normandia': {
    sku: 'AG-CAM-LINHO25',
    subtitle: 'Linho puro da Normandia tecido pela Canclini 1925 com lavagem sedosa e colarinho de verão desestruturado.',
    leadTime: '12 a 15 dias úteis',
    editorialStory: 'Cultivado sob o clima atlântico da Normandia e finalizado na Itália pela Canclini 1925, este linho recebe tratamento enzimático aero-finish que suaviza a fibra desde o primeiro uso, preservando a frescura natural e a nobreza orgânica do tecido.',
    gallery: [
      { src: '../assets/images/products/Normandia-principal.jpg', label: 'Principal', caption: 'Linho Puro da Normandia • Canclini 1925 com colarinho one-piece' },
      { src: '../assets/images/products/Normandia-punho.jpg', label: 'Punho', caption: 'Punho chanfrado macio, costura fina e monograma discreto' },
      { src: '../assets/images/products/Normandia-trama.jpg', label: 'Trama', caption: 'Textura natural respirável com botões de madrepérola' },
      { src: '../assets/images/products/Normandia-atelier.jpg', label: 'Atelier', caption: 'Paleta mineral de verão sobre a bancada do atelier' }
    ],
    colors: [
      { name: 'Branco Marfim Linho', hex: '#F3EFE6' },
      { name: 'Areia Normandia', hex: '#D6C7B2' },
      { name: 'Azul Celeste Lavado', hex: '#8CA3B8' }
    ],
    fits: ['Riviera Relaxed', 'Tailored Verão'],
    customization: {
      label: 'Colarinho de Verão',
      options: ['Colarinho Safari (One-Piece)', 'Italiano Desestruturado', 'Padre / Mandarim']
    },
    monogram: true,
    technicalSpecs: [
      { label: 'Tecelagem / Mill', value: 'Canclini 1925 (Como, Itália)' },
      { label: 'Composição', value: '100% Linho Europeu Certificado (Normandia)' },
      { label: 'Acabamento do Tecido', value: 'Lavagem Aero-Finish ultra macia (zero rigidez)' },
      { label: 'Costura', value: '9 pontos por cm com entretela ultraleve macia' },
      { label: 'Botões', value: 'Madrepérola Natural espessura 3,0 mm' },
      { label: 'Colarinho One-Piece', value: 'Corte contínuo sem costura no pé de gola para cair perfeito aberto' }
    ],
    care: [
      'Lavar em água fria no ciclo suave; linho natural fica ainda mais macio a cada lavagem.',
      'Secar em cabide e passar levemente úmido ou usar com o amarrotado nobre natural.',
      'Não utilizar alvejantes ou secadora de tambor.'
    ],
    fitMetrics: { fitAccuracy: 98, fabricQuality: 99, handcraft: 98 },
    reviews: [
      {
        author: 'Thiago Cavalcanti',
        initials: 'TC',
        location: 'São Paulo — Jardins',
        verified: true,
        rating: 5,
        date: '18 de Outubro, 2026',
        variant: 'Branco Marfim Linho • Colarinho One-Piece',
        fitFeedback: 'Perfeito Sob Medida',
        title: 'Zero desconforto, colarinho one-piece impecável',
        comment: 'O colarinho one-piece abre na medida exata sob o blazer de verão sem tombar. O linho da Canclini não pinica nada.'
      }
    ]
  }
};

let pdpState = {
  productId: null,
  galleryIndex: 0,
  zoomed: false,
  selectedColor: '',
  selectedFit: '',
  measureMode: 'profile3d', // 'profile3d' | 'standard'
  selectedSize: '',
  customM1: '',
  customM2: '',
  customM3: '',
  customNote: '',
  selectedOption: '',
  monogram: '',
  qty: 1,
  activeTab: 'measurements', // 'measurements' | 'specs' | 'reviews' | 'atelier'
  reviewFormOpen: false,
  newReviewRating: 5
};

function getStoredReviewsForProduct(productId) {
  if (HAS_BACKEND) {
    return Array.isArray(serverReviewsCache[productId]) ? serverReviewsCache[productId] : [];
  }
  try {
    const all = JSON.parse(localStorage.getItem('sartoria-product-reviews') || '{}');
    return Array.isArray(all[productId]) ? all[productId] : [];
  } catch (e) {
    return [];
  }
}

function getProductReviews(productId) {
  const ext = PRODUCT_DETAILS_EXT[productId];
  const base = ext && Array.isArray(ext.reviews) ? ext.reviews : [];
  const custom = getStoredReviewsForProduct(productId);
  return [...custom, ...base];
}

function getProductRatingSummary(productId) {
  const reviews = getProductReviews(productId);
  if (!reviews.length) {
    return { average: '5.0', count: 0, dist: { 5: 100, 4: 0, 3: 0, 2: 0, 1: 0 } };
  }
  const sum = reviews.reduce((acc, r) => acc + (Number(r.rating) || 5), 0);
  const avg = (sum / reviews.length).toFixed(1);
  const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  reviews.forEach(r => {
    const star = Math.min(5, Math.max(1, Math.round(Number(r.rating) || 5)));
    counts[star]++;
  });
  const dist = {};
  [5, 4, 3, 2, 1].forEach(star => {
    dist[star] = Math.round((counts[star] / reviews.length) * 100);
  });
  return { average: avg, count: reviews.length, dist };
}

function getProductFullData(productId) {
  const base = PRODUCTS_CATALOG.find(p => p.id === productId);
  if (!base) return null;
  const ext = PRODUCT_DETAILS_EXT[productId] || {};
  const measurements = CATEGORY_MEASUREMENTS[base.category] || CATEGORY_MEASUREMENTS.ternos;
  const reviews = getProductReviews(productId);
  const ratingSummary = getProductRatingSummary(productId);
  return {
    ...base,
    ...ext,
    measurements,
    reviews,
    ratingSummary
  };
}

function openProductDetail(productId, initialTab = 'measurements') {
  const full = getProductFullData(productId);
  if (!full) return;

  pdpState = {
    productId,
    galleryIndex: 0,
    zoomed: false,
    selectedColor: full.colors && full.colors[0] ? full.colors[0].name : 'Padrão Atelier',
    selectedFit: full.fits && full.fits[0] ? full.fits[0] : 'Tailored Classic',
    measureMode: 'profile3d',
    selectedSize: full.measurements.rows[1] ? full.measurements.rows[1].size : full.measurements.rows[0].size,
    customM1: '',
    customM2: '',
    customM3: '',
    customNote: '',
    selectedOption: full.customization && full.customization.options[0] ? full.customization.options[0] : '',
    monogram: '',
    qty: 1,
    activeTab: initialTab,
    reviewFormOpen: false,
    newReviewRating: 5
  };

  renderProductDetail();
  switchMainView('product');
}

function setPdpGalleryIndex(index) {
  const full = getProductFullData(pdpState.productId);
  if (!full || !full.gallery || !full.gallery.length) return;
  pdpState.galleryIndex = (index + full.gallery.length) % full.gallery.length;
  pdpState.zoomed = false;
  renderProductDetail();
}

function togglePdpZoom(event) {
  if (event) event.stopPropagation();
  pdpState.zoomed = !pdpState.zoomed;
  const stage = document.getElementById('pdpMainStage');
  const btn = document.getElementById('pdpZoomBtn');
  if (stage) stage.classList.toggle('zoomed', pdpState.zoomed);
  if (btn) btn.innerHTML = pdpState.zoomed ? '− Reduzir Zoom' : '+ Lupa Sartorial';
}

function setPdpOption(field, value) {
  pdpState[field] = value;
  renderProductDetail();
}

function setPdpMeasureMode(mode) {
  pdpState.measureMode = mode;
  renderProductDetail();
}

function adjustPdpQty(delta) {
  pdpState.qty = Math.min(10, Math.max(1, pdpState.qty + delta));
  renderProductDetail();
}

function setPdpTab(tabName, shouldScroll = false) {
  pdpState.activeTab = tabName;
  renderProductDetail();
  if (shouldScroll) {
    setTimeout(() => {
      const el = document.getElementById('pdpDetailsSection');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 40);
  }
}

function togglePdpReviewForm() {
  pdpState.reviewFormOpen = !pdpState.reviewFormOpen;
  renderProductDetail();
}

function setPdpNewReviewRating(stars) {
  pdpState.newReviewRating = stars;
  renderProductDetail();
}

async function submitPdpReview(event) {
  event.preventDefault();
  const titleEl = document.getElementById('pdpRevTitle');
  const fitEl = document.getElementById('pdpRevFit');
  const commentEl = document.getElementById('pdpRevComment');
  const authorEl = document.getElementById('pdpRevAuthor');
  if (!titleEl || !commentEl) return;

  const session = getCurrentMemberSession();
  const authorName = (authorEl && authorEl.value.trim()) || (session && session.name) || 'Membro Privé';
  const initials = authorName.split(/\s+/).map(w => w[0]).join('').substring(0, 2).toUpperCase() || 'MP';

  if (HAS_BACKEND) {
    try {
      const resData = await apiFetch('/api/reviews', {
        method: 'POST',
        body: JSON.stringify({
          productId: pdpState.productId,
          author: authorName,
          rating: pdpState.newReviewRating || 5,
          variant: `${pdpState.selectedColor} • ${pdpState.selectedFit}`,
          fitFeedback: fitEl ? fitEl.value : 'Perfeito Sob Medida',
          title: titleEl.value.trim(),
          comment: commentEl.value.trim()
        })
      });
      serverReviewsCache[pdpState.productId] = Array.isArray(resData.reviews) ? resData.reviews : [];
      pdpState.reviewFormOpen = false;
      renderProductDetail();
      renderProductsCatalog('todos');
      showToastNotice('Avaliação salva e publicada com sucesso no atelier!');
    } catch (err) {
      alert(err.message || 'Não foi possível enviar a avaliação.');
    }
    return;
  }

  const newReview = {
    author: authorName,
    initials,
    location: (session && session.suite) || 'Suíte Jardins — São Paulo',
    verified: Boolean(session),
    rating: pdpState.newReviewRating || 5,
    date: 'Hoje',
    variant: `${pdpState.selectedColor} • ${pdpState.selectedFit}`,
    fitFeedback: fitEl ? fitEl.value : 'Perfeito Sob Medida',
    title: titleEl.value.trim(),
    comment: commentEl.value.trim()
  };

  try {
    const all = JSON.parse(localStorage.getItem('sartoria-product-reviews') || '{}');
    if (!Array.isArray(all[pdpState.productId])) all[pdpState.productId] = [];
    all[pdpState.productId].unshift(newReview);
    localStorage.setItem('sartoria-product-reviews', JSON.stringify(all));
  } catch (e) {
    // Segue sem travar se o navegador bloquear o localStorage
  }

  pdpState.reviewFormOpen = false;
  renderProductDetail();
  renderProductsCatalog('todos');
  showToastNotice('Avaliação publicada com sucesso no livro do atelier!');
}

function addToCartFromPDP() {
  const full = getProductFullData(pdpState.productId);
  if (!full) return;

  const m1Input = document.getElementById('pdpInputM1');
  const m2Input = document.getElementById('pdpInputM2');
  const m3Input = document.getElementById('pdpInputM3');
  const monoInput = document.getElementById('pdpMonogramInput');

  if (m1Input) pdpState.customM1 = m1Input.value.trim();
  if (m2Input) pdpState.customM2 = m2Input.value.trim();
  if (m3Input) pdpState.customM3 = m3Input.value.trim();
  if (monoInput) pdpState.monogram = monoInput.value.trim().toUpperCase();

  const session = getCurrentMemberSession();
  const profileTag = session ? session.memberId : 'Padrão Atelier';
  const measureDesc = pdpState.measureMode === 'profile3d'
    ? `38 Medidas 3D (${profileTag})`
    : `Tam. ${pdpState.selectedSize}${[pdpState.customM1, pdpState.customM2, pdpState.customM3].filter(Boolean).length ? ' + Ajustes cm' : ''}`;

  const parts = [
    pdpState.selectedColor,
    pdpState.selectedFit,
    measureDesc,
    pdpState.selectedOption,
    pdpState.monogram ? `Monograma: ${pdpState.monogram}` : ''
  ].filter(Boolean);

  const customTag = parts.join(' • ');
  const cartKey = `${full.id}|${customTag}`;

  addToCart(full.id, null, {
    qty: pdpState.qty,
    customTag,
    cartKey
  });
}

function renderProductDetail() {
  const root = document.getElementById('productDetailRoot');
  if (!root || !pdpState.productId) return;

  const full = getProductFullData(pdpState.productId);
  if (!full) return;

  const gallery = full.gallery && full.gallery.length
    ? full.gallery
    : [{ src: full.image, label: 'Principal', caption: full.name }];
  const currentMedia = gallery[pdpState.galleryIndex] || gallery[0];
  const pixPrice = full.price * 0.95;
  const installment = full.price / 10;
  const session = getCurrentMemberSession();
  const loggedUser = session ? session.name : 'Visitante (Perfil Padrão)';
  const memberIdLabel = session ? session.memberId : 'Faça login para vincular';
  const catLabel = CATEGORY_LABELS[full.category] || 'Acervo Sartorial';

  const thumbsHtml = gallery.map((imgObj, idx) => `
    <button type="button" class="pdp-thumb-btn ${idx === pdpState.galleryIndex ? 'active' : ''}" onclick="setPdpGalleryIndex(${idx})" aria-label="Ver foto ${escapeHtml(imgObj.label)}">
      <img src="${imgObj.src}" alt="${escapeHtml(full.name)} - ${escapeHtml(imgObj.label)}">
      <span class="pdp-thumb-label">${escapeHtml(imgObj.label)}</span>
    </button>
  `).join('');

  const swatchesHtml = (full.colors || []).map(c => `
    <button type="button"
      class="pdp-swatch-btn ${pdpState.selectedColor === c.name ? 'active' : ''}"
      style="background: ${c.hex};"
      title="${escapeHtml(c.name)}"
      aria-label="Cor ${escapeHtml(c.name)}"
      onclick="setPdpOption('selectedColor', '${escapeHtml(c.name)}')">
    </button>
  `).join('');

  const fitsHtml = (full.fits || []).map(f => `
    <button type="button" class="pdp-choice-pill ${pdpState.selectedFit === f ? 'active' : ''}" onclick="setPdpOption('selectedFit', '${escapeHtml(f)}')">${escapeHtml(f)}</button>
  `).join('');

  const customOptionsHtml = full.customization ? full.customization.options.map(opt => `
    <button type="button" class="pdp-choice-pill ${pdpState.selectedOption === opt ? 'active' : ''}" onclick="setPdpOption('selectedOption', '${escapeHtml(opt)}')">${escapeHtml(opt)}</button>
  `).join('') : '';

  const sizePillsHtml = full.measurements.rows.map(r => `
    <button type="button" class="pdp-choice-pill ${pdpState.selectedSize === r.size ? 'active' : ''}" onclick="setPdpOption('selectedSize', '${escapeHtml(r.size)}')">${escapeHtml(r.size)}</button>
  `).join('');

  const customInputsHtml = pdpState.measureMode === 'standard' ? `
    <div style="margin-top: 10px;">
      <div class="pdp-pill-row" style="margin-bottom: 10px;">
        ${sizePillsHtml}
      </div>
      <div class="pdp-custom-measure-inputs">
        ${full.measurements.customFields.map((fld, i) => {
          const val = i === 0 ? pdpState.customM1 : i === 1 ? pdpState.customM2 : pdpState.customM3;
          return `
            <div class="pdp-mini-input-wrap">
              <label for="pdpInputM${i + 1}">${escapeHtml(fld.label)}</label>
              <input type="text" id="pdpInputM${i + 1}" value="${escapeHtml(val)}" placeholder="${escapeHtml(fld.placeholder)}" oninput="pdpState['customM${i + 1}']=this.value">
            </div>
          `;
        }).join('')}
      </div>
    </div>
  ` : `
    <div class="pdp-profile3d-summary" style="margin-top: 10px;">
      <div>
        <strong style="color: var(--gold-antique); display:block; margin-bottom:2px;">Perfil Anatômico Ativo: ${escapeHtml(loggedUser)} (${escapeHtml(memberIdLabel)})</strong>
        <span>${escapeHtml(full.measurements.profileSummary)}</span>
      </div>
      <button type="button" class="pdp-link-inline" onclick="setPdpTab('measurements', true)">Ver Tabela (cm) ↗</button>
    </div>
  `;

  // Montagem do conteúdo da aba selecionada
  let tabContentHtml = '';
  if (pdpState.activeTab === 'measurements') {
    const tableHeaders = full.measurements.headers.map(h => `<th>${escapeHtml(h)}</th>`).join('');
    const tableRows = full.measurements.rows.map(r => `
      <tr class="${pdpState.measureMode === 'standard' && pdpState.selectedSize === r.size ? 'active-size-row' : ''}">
        <td><strong>${escapeHtml(r.size)}</strong></td>
        ${r.vals.map(v => `<td>${escapeHtml(v)}</td>`).join('')}
      </tr>
    `).join('');
    const howToHtml = full.measurements.howToMeasure.map(item => `
      <li><strong>${escapeHtml(item.part)}:</strong> ${escapeHtml(item.tip)}</li>
    `).join('');

    tabContentHtml = `
      <div class="pdp-measurements-layout">
        <div>
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:14px;">
            <div>
              <span class="pdp-fabric-eyebrow">Grade Sartorial de Referência (cm)</span>
              <h3 style="font-family:var(--font-display); font-size:21px; color:var(--ink-primary); margin:4px 0 0;">Medidas Anatômicas da Peça</h3>
            </div>
            <span style="font-size:11.5px; color:var(--ink-muted);">Tolerância artesanal: ± 0,3 cm • Ajustes vitalícios inclusos</span>
          </div>
          <div class="pdp-table-wrap">
            <table class="pdp-measure-table">
              <thead><tr>${tableHeaders}</tr></thead>
              <tbody>${tableRows}</tbody>
            </table>
          </div>
          <p style="font-size:12px; color:var(--ink-muted); margin-top:12px;">
            Ao selecionar <strong>Minhas 38 Medidas 3D</strong>, seu molde exclusivo é riscado milimetricamente no papel pardo do atelier — independente da tabela padrão acima.
          </p>
        </div>
        <div class="pdp-how-measure-card">
          <h4>Como Tiramos Suas Medidas</h4>
          <ul class="pdp-how-measure-list">${howToHtml}</ul>
        </div>
      </div>
    `;
  } else if (pdpState.activeTab === 'specs') {
    const specRows = (full.technicalSpecs || []).map(s => `
      <tr>
        <td class="spec-key">${escapeHtml(s.label)}</td>
        <td class="spec-val">${escapeHtml(s.value)}</td>
      </tr>
    `).join('');
    const careItems = (full.care || []).map(c => `<li>• ${escapeHtml(c)}</li>`).join('');

    tabContentHtml = `
      <div class="pdp-specs-layout">
        <div>
          <span class="pdp-fabric-eyebrow">Especificações de Tecelagem &amp; Construção</span>
          <h3 style="font-family:var(--font-display); font-size:21px; color:var(--ink-primary); margin:4px 0 16px;">Ficha Técnica do Atelier</h3>
          <table class="pdp-specs-table">
            <tbody>${specRows}</tbody>
          </table>
        </div>
        <div class="pdp-care-box">
          <h4>Cuidados &amp; Conservação</h4>
          <ul class="pdp-care-list">${careItems}</ul>
          <div style="margin-top:20px; padding-top:16px; border-top:1px solid var(--border-tailor); font-size:12px; color:var(--ink-secondary);">
            <strong style="color:var(--gold-antique); display:block; margin-bottom:4px;">Certificado de Autenticidade</strong>
            Cada criação sai das suítes Sartoria Aguiar com etiqueta numerada, nome do cliente bordado à mão e ficha técnica da tecelagem de origem.
          </div>
        </div>
      </div>
    `;
  } else if (pdpState.activeTab === 'reviews') {
    const rs = full.ratingSummary;
    const fm = full.fitMetrics || { fitAccuracy: 98, fabricQuality: 100, handcraft: 99 };
    const barsHtml = [5, 4, 3, 2, 1].map(star => `
      <div class="pdp-bar-row">
        <span style="min-width:26px;">${star} ★</span>
        <div class="pdp-bar-track"><div class="pdp-bar-fill" style="width:${rs.dist[star]}%;"></div></div>
        <span style="min-width:32px; text-align:right;">${rs.dist[star]}%</span>
      </div>
    `).join('');

    const reviewsHtml = full.reviews.map(rev => {
      const starsStr = '★'.repeat(rev.rating) + '☆'.repeat(5 - rev.rating);
      return `
        <article class="pdp-review-item">
          <div class="pdp-review-top">
            <div class="pdp-reviewer-id">
              <div class="pdp-reviewer-avatar">${escapeHtml(rev.initials)}</div>
              <div>
                <strong style="font-size:13px; color:var(--ink-primary);">${escapeHtml(rev.author)}</strong>
                ${rev.verified ? '<span class="pdp-verified-tag">✓ Membro Privé Verificado</span>' : ''}
                <div style="font-size:11px; color:var(--ink-muted);">${escapeHtml(rev.location)} • ${escapeHtml(rev.date)}</div>
              </div>
            </div>
            <div style="color:var(--gold-antique); font-size:13px; letter-spacing:1px;">${starsStr}</div>
          </div>
          <h4 class="pdp-review-title">${escapeHtml(rev.title)}</h4>
          <p class="pdp-review-body">${escapeHtml(rev.comment)}</p>
          <div class="pdp-review-meta">
            <span>Configuração: <strong>${escapeHtml(rev.variant)}</strong></span>
            <span>Caimento avaliado: <strong style="color:#2E7D32;">${escapeHtml(rev.fitFeedback)}</strong></span>
          </div>
        </article>
      `;
    }).join('');

    const reviewFormHtml = pdpState.reviewFormOpen ? `
      <form class="pdp-review-form-card" onsubmit="submitPdpReview(event)">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
          <h4 style="font-family:var(--font-display); font-size:18px; margin:0; color:var(--ink-primary);">Registrar Avaliação de Membro</h4>
          <div style="display:flex; gap:4px;">
            ${[1, 2, 3, 4, 5].map(s => `
              <button type="button" onclick="setPdpNewReviewRating(${s})" style="background:none; border:none; font-size:20px; cursor:pointer; color:${s <= pdpState.newReviewRating ? 'var(--gold-antique)' : 'var(--ink-faint)'};">★</button>
            `).join('')}
          </div>
        </div>
        <div class="pdp-review-form-grid">
          <input type="text" id="pdpRevAuthor" value="${escapeHtml(loggedUser)}" placeholder="Seu nome" required>
          <select id="pdpRevFit">
            <option value="Perfeito Sob Medida">Caimento: Perfeito Sob Medida</option>
            <option value="Justo / Ajustado">Caimento: Justo / Ajustado</option>
            <option value="Confortável / Fluido">Caimento: Confortável / Fluido</option>
          </select>
        </div>
        <div style="margin-bottom:12px;">
          <input type="text" id="pdpRevTitle" placeholder="Título resumindo sua experiência (ex: Tecido excepcional)" required>
        </div>
        <div style="margin-bottom:12px;">
          <textarea id="pdpRevComment" rows="3" placeholder="Conte sobre o caimento, tecido, acabamento e atendimento na suíte..." required></textarea>
        </div>
        <div style="display:flex; gap:10px; justify-content:flex-end;">
          <button type="button" class="pdp-choice-pill" onclick="togglePdpReviewForm()">Cancelar</button>
          <button type="submit" class="btn-add-product">Publicar Avaliação</button>
        </div>
      </form>
    ` : '';

    tabContentHtml = `
      <div>
        <div class="pdp-reviews-header">
          <div class="pdp-score-big">
            <div class="pdp-score-num">${rs.average}</div>
            <div class="pdp-score-stars">★★★★★</div>
            <div class="pdp-score-count">Baseado em ${rs.count} ${rs.count === 1 ? 'avaliação verificada' : 'avaliações verificadas'}</div>
          </div>
          <div class="pdp-bars-col">${barsHtml}</div>
          <div class="pdp-bars-col">
            <div class="pdp-bar-row">
              <span style="min-width:140px;">Fidelidade de Caimento</span>
              <div class="pdp-bar-track"><div class="pdp-bar-fill" style="width:${fm.fitAccuracy}%;"></div></div>
              <strong>${fm.fitAccuracy}%</strong>
            </div>
            <div class="pdp-bar-row">
              <span style="min-width:140px;">Nobreza do Tecido</span>
              <div class="pdp-bar-track"><div class="pdp-bar-fill" style="width:${fm.fabricQuality}%;"></div></div>
              <strong>${fm.fabricQuality}%</strong>
            </div>
            <div class="pdp-bar-row">
              <span style="min-width:140px;">Acabamento Manual</span>
              <div class="pdp-bar-track"><div class="pdp-bar-fill" style="width:${fm.handcraft}%;"></div></div>
              <strong>${fm.handcraft}%</strong>
            </div>
            <div style="margin-top:8px;">
              <button type="button" class="pdp-btn-secondary" onclick="togglePdpReviewForm()">
                ${pdpState.reviewFormOpen
                  ? 'Fechar Formulário'
                  : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg><span>Escrever Avaliação</span>'}
              </button>
            </div>
          </div>
        </div>
        ${reviewFormHtml}
        <div class="pdp-reviews-list">${reviewsHtml}</div>
      </div>
    `;
  } else {
    tabContentHtml = `
      <div>
        <div style="margin-bottom:22px;">
          <span class="pdp-fabric-eyebrow">Jornada Sob Medida — Est. 1928</span>
          <h3 style="font-family:var(--font-display); font-size:21px; color:var(--ink-primary); margin:4px 0 0;">Da Coleta de Medidas à Entrega Privativa</h3>
        </div>
        <div class="pdp-timeline-grid">
          ${BESPOKE_TIMELINE.map(step => `
            <div class="pdp-timeline-step">
              <span class="pdp-timeline-num">${step.num}</span>
              <h4>${step.title}</h4>
              <p>${step.desc}</p>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  const relatedItems = PRODUCTS_CATALOG.filter(p => p.id !== full.id).slice(0, 3);

  root.innerHTML = `
    <div class="pdp-breadcrumb-bar">
      <div style="display:flex; align-items:center; gap:18px; flex-wrap:wrap;">
        <button class="btn-back-link" onclick="switchMainView('home'); scrollToProducts();">
          ← Voltar ao Acervo
        </button>
        <div class="pdp-breadcrumb-trail">
          <button type="button" onclick="switchMainView('home')">Início</button>
          <span>/</span>
          <button type="button" onclick="switchMainView('home'); filterProducts('${full.category}'); scrollToProducts();">${escapeHtml(catLabel)}</button>
          <span>/</span>
          <span class="pdp-crumb-current">${escapeHtml(full.name)}</span>
        </div>
      </div>
      <div class="pdp-sku-pill">Ref. ${escapeHtml(full.sku || full.id)} • ${escapeHtml(full.leadTime || 'Sob Medida')}</div>
    </div>

    <div class="pdp-main-grid">
      <!-- LEFT GALLERY -->
      <div class="pdp-gallery-col">
        <div class="pdp-main-stage ${pdpState.zoomed ? 'zoomed' : ''}" id="pdpMainStage" onclick="togglePdpZoom(event)">
          <div class="pdp-stage-badges">
            <span class="pdp-stage-badge">${escapeHtml(full.badge)}</span>
            <button type="button" class="pdp-zoom-btn" id="pdpZoomBtn" onclick="togglePdpZoom(event)">
              ${pdpState.zoomed ? '− Reduzir Zoom' : '+ Lupa Sartorial'}
            </button>
          </div>
          <img src="${currentMedia.src}" alt="${escapeHtml(full.name)} - ${escapeHtml(currentMedia.label)}" class="pdp-main-img">
          ${gallery.length > 1 ? `
            <button type="button" class="pdp-gallery-nav prev" onclick="event.stopPropagation(); setPdpGalleryIndex(${pdpState.galleryIndex - 1})" aria-label="Foto anterior">‹</button>
            <button type="button" class="pdp-gallery-nav next" onclick="event.stopPropagation(); setPdpGalleryIndex(${pdpState.galleryIndex + 1})" aria-label="Próxima foto">›</button>
          ` : ''}
          <div class="pdp-stage-caption">
            <div>
              <strong>${escapeHtml(currentMedia.label)}</strong>
              <span>${escapeHtml(currentMedia.caption)}</span>
            </div>
            <span>${pdpState.galleryIndex + 1} / ${gallery.length}</span>
          </div>
        </div>
        <div class="pdp-thumbs-row">${thumbsHtml}</div>
      </div>

      <!-- RIGHT BESPOKE CONFIGURATOR -->
      <div class="pdp-info-col">
        <div>
          <div class="pdp-fabric-eyebrow">${escapeHtml(full.fabric)}</div>
          <h1 class="pdp-title">${escapeHtml(full.name)}</h1>
          <p class="pdp-subtitle">${escapeHtml(full.subtitle || full.desc)}</p>
        </div>

        <div class="pdp-rating-bar">
          <button type="button" class="pdp-rating-link" onclick="setPdpTab('reviews', true)">
            <span class="stars">★★★★★</span>
            <span>${full.ratingSummary.average} (${full.ratingSummary.count} avaliações)</span>
          </button>
          <span class="pdp-fit-recommend"><strong>${(full.fitMetrics && full.fitMetrics.fitAccuracy) || 98}%</strong> aprovam o caimento sob medida</span>
        </div>

        <div class="pdp-price-card">
          <div>
            <div class="pdp-price-main">${full.priceFormatted}</div>
            <div class="pdp-price-pix">${formatBRL(pixPrice)} à vista no PIX (5% OFF)</div>
            <div class="pdp-price-installment">Ou em até 10x de ${formatBRL(installment)} sem juros no Cartão Private</div>
          </div>
          <div class="pdp-leadtime-badge">
            <strong>Confecção Artesanal</strong>
            <span>${escapeHtml(full.leadTime || '15 a 20 dias úteis')}</span>
          </div>
        </div>

        <p class="pdp-editorial-story">${escapeHtml(full.editorialStory || full.desc)}</p>

        <div class="pdp-config-box">
          <!-- COLOR / FABRIC TONE -->
          <div class="pdp-option-group">
            <div class="pdp-option-header">
              <span>Tonalidade Selecionada</span>
              <span class="selected-val">${escapeHtml(pdpState.selectedColor)}</span>
            </div>
            <div class="pdp-swatches-row">${swatchesHtml}</div>
          </div>

          <!-- MEASUREMENTS MODE -->
          <div class="pdp-option-group">
            <div class="pdp-option-header">
              <span>Medidas &amp; Modelagem Anatômica</span>
              <button type="button" class="pdp-link-inline" onclick="setPdpTab('measurements', true)">Guia Completo (cm) ↗</button>
            </div>
            <div class="pdp-measure-mode-grid">
              <button type="button" class="pdp-measure-mode-card ${pdpState.measureMode === 'profile3d' ? 'active' : ''}" onclick="setPdpMeasureMode('profile3d')">
                <strong>Minhas 38 Medidas 3D</strong>
                <span>Usar perfil salvo no Lounge Privé</span>
              </button>
              <button type="button" class="pdp-measure-mode-card ${pdpState.measureMode === 'standard' ? 'active' : ''}" onclick="setPdpMeasureMode('standard')">
                <strong>Tamanho / Medidas em cm</strong>
                <span>Escolher numeração ou informar medidas</span>
              </button>
            </div>
            ${customInputsHtml}
          </div>

          <!-- FIT / CUT -->
          <div class="pdp-option-group">
            <div class="pdp-option-header">
              <span>Caimento (Silhueta)</span>
              <span class="selected-val">${escapeHtml(pdpState.selectedFit)}</span>
            </div>
            <div class="pdp-pill-row">${fitsHtml}</div>
          </div>

          <!-- CATEGORY CUSTOMIZATION -->
          ${full.customization ? `
            <div class="pdp-option-group">
              <div class="pdp-option-header">
                <span>${escapeHtml(full.customization.label)}</span>
                <span class="selected-val">${escapeHtml(pdpState.selectedOption)}</span>
              </div>
              <div class="pdp-pill-row">${customOptionsHtml}</div>
            </div>
          ` : ''}

          <!-- MONOGRAM -->
          ${full.monogram ? `
            <div class="pdp-option-group">
              <div class="pdp-option-header">
                <span>Monograma Bordado à Mão (Opcional)</span>
                <span class="selected-val">Sem custo adicional</span>
              </div>
              <div class="pdp-monogram-row">
                <input type="text" maxlength="4" id="pdpMonogramInput" class="pdp-monogram-input" placeholder="EX: A.M." value="${escapeHtml(pdpState.monogram)}" oninput="pdpState.monogram=this.value.toUpperCase(); const prev=document.getElementById('pdpMonoPrev'); if(prev) prev.innerText = this.value.trim() ? this.value.toUpperCase() : 'A.M.';">
                <span class="pdp-monogram-preview" id="pdpMonoPrev">${escapeHtml(pdpState.monogram || 'A.M.')}</span>
              </div>
            </div>
          ` : ''}
        </div>

        <div class="pdp-actions-row">
          <div class="pdp-qty-box">
            <button type="button" onclick="adjustPdpQty(-1)" aria-label="Diminuir quantidade">−</button>
            <span>${pdpState.qty}</span>
            <button type="button" onclick="adjustPdpQty(1)" aria-label="Aumentar quantidade">+</button>
          </div>
          <button type="button" class="pdp-btn-primary" onclick="addToCartFromPDP()">
            Adicionar à Sacola Sob Medida — ${formatBRL(full.price * pdpState.qty)}
          </button>
        </div>

        <button type="button" class="pdp-btn-secondary" onclick="openAuthModal('signup')">
          Agendar Degustação de Tecido &amp; Prova na Suíte Jardins →
        </button>

        <div class="pdp-trust-strip">
          <div class="pdp-trust-item"><span class="check">✓</span><span>Ajustes vitalícios gratuitos nas suítes</span></div>
          <div class="pdp-trust-item"><span class="check">✓</span><span>Entrega em capa de linho &amp; cabide de cedro</span></div>
          <div class="pdp-trust-item"><span class="check">✓</span><span>Concierge WhatsApp durante toda a confecção</span></div>
        </div>
      </div>
    </div>

    <!-- DETAILS TABS: MEDIDAS, ESPECIFICACOES, AVALIACOES, ATELIER -->
    <section class="pdp-details-section" id="pdpDetailsSection">
      <div class="pdp-tabs-nav" role="tablist">
        <button type="button" class="pdp-tab-btn ${pdpState.activeTab === 'measurements' ? 'active' : ''}" onclick="setPdpTab('measurements')">
          Medidas &amp; Guia Anatômico
        </button>
        <button type="button" class="pdp-tab-btn ${pdpState.activeTab === 'specs' ? 'active' : ''}" onclick="setPdpTab('specs')">
          Ficha Técnica &amp; Tecido
        </button>
        <button type="button" class="pdp-tab-btn ${pdpState.activeTab === 'reviews' ? 'active' : ''}" onclick="setPdpTab('reviews')">
          Avaliações (${full.ratingSummary.count})
        </button>
        <button type="button" class="pdp-tab-btn ${pdpState.activeTab === 'atelier' ? 'active' : ''}" onclick="setPdpTab('atelier')">
          Provas &amp; Processo Bespoke
        </button>
      </div>
      <div class="pdp-tab-panel">
        ${tabContentHtml}
      </div>
    </section>

    <!-- RELATED PRODUCTS -->
    <section class="pdp-related-section">
      <div class="pdp-related-header">
        <div>
          <span class="pdp-fabric-eyebrow">Curadoria do Master Tailor</span>
          <h3>Complete o Traje Sob Medida</h3>
        </div>
        <button type="button" class="btn-back-link" onclick="switchMainView('home'); scrollToProducts();">
          Ver Todo o Acervo →
        </button>
      </div>
      <div class="products-catalog-grid">
        ${relatedItems.map(renderProductCardHtml).join('')}
      </div>
    </section>
  `;
}
