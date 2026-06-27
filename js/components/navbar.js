/**
 * Navbar — Bottom navigation (mobile) + Sidebar (desktop)
 */

const NAV_ITEMS = [
  { id: 'dashboard', icon: '📊', label: 'Dashboard' },
  { id: 'turno',     icon: '➕', label: 'Turno' },
  { id: 'custos',    icon: '💰', label: 'Custos' },
  { id: 'metas',     icon: '🎯', label: 'Metas' },
  { id: 'historico', icon: '📋', label: 'Histórico' },
];

export function renderNavbar(activeRoute) {
  return `
    <nav class="nav-bar" id="mainNav" role="navigation" aria-label="Navegação principal">
      ${NAV_ITEMS.map(
        (item) => `
        <a href="#${item.id}"
           class="nav-item ${activeRoute === item.id ? 'nav-item--active' : ''}"
           data-route="${item.id}"
           aria-current="${activeRoute === item.id ? 'page' : 'false'}">
          <span class="nav-item__icon">${item.icon}</span>
          <span class="nav-item__label">${item.label}</span>
        </a>`
      ).join('')}
    </nav>
  `;
}

export function renderSidebar(activeRoute) {
  return `
    <aside class="sidebar" id="mainSidebar" role="navigation" aria-label="Menu lateral">
      <div class="sidebar__brand">
        <h1 class="text-xl font-bold text-sky-400 flex items-center gap-2">
          RodaExtra 🛵
        </h1>
        <p class="text-xs text-slate-400 mt-1">Gestão de Turnos & Metas</p>
      </div>
      <div class="sidebar__links">
        ${NAV_ITEMS.map(
          (item) => `
          <a href="#${item.id}"
             class="sidebar__link ${activeRoute === item.id ? 'sidebar__link--active' : ''}"
             data-route="${item.id}"
             aria-current="${activeRoute === item.id ? 'page' : 'false'}">
            <span class="sidebar__link-icon">${item.icon}</span>
            <span>${item.label}</span>
          </a>`
        ).join('')}
      </div>
    </aside>
  `;
}
