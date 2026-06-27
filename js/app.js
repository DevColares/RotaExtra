/**
 * App — Router SPA (hash-based) + Inicialização
 */
import { store } from './store.js';
import { renderNavbar, renderSidebar } from './components/navbar.js';
import { renderDashboard } from './pages/dashboard.js';
import { renderTurno, initTurno } from './pages/turno.js';
import { renderCustos, initCustos } from './pages/custos.js';
import { renderMetas, initMetas } from './pages/metas.js';
import { renderHistorico, initHistorico } from './pages/historico.js';

/* ── Registo de Rotas ── */
const routes = {
  dashboard:  { render: renderDashboard, init: null },
  turno:      { render: renderTurno,     init: initTurno },
  custos:     { render: renderCustos,     init: initCustos },
  metas:      { render: renderMetas,      init: initMetas },
  historico:  { render: renderHistorico,  init: initHistorico },
};

const DEFAULT_ROUTE = 'dashboard';

/* ── Elementos DOM ── */
const navContainer = document.getElementById('nav-container');
const sidebarContainer = document.getElementById('sidebar-container');
const pageContainer = document.getElementById('page-container');

/* ── Router ── */
function getRoute() {
  const hash = window.location.hash.replace('#', '');
  return routes[hash] ? hash : DEFAULT_ROUTE;
}

function navigate() {
  const route = getRoute();
  const { render, init } = routes[route];

  // Animar saída
  pageContainer.classList.add('page-exit');

  // Esperar animação de saída antes de trocar conteúdo
  requestAnimationFrame(() => {
    // Actualizar navegação
    navContainer.innerHTML = renderNavbar(route);
    sidebarContainer.innerHTML = renderSidebar(route);

    // Renderizar página
    pageContainer.innerHTML = render();
    pageContainer.classList.remove('page-exit');
    pageContainer.classList.add('page-enter');

    // Inicializar event listeners da página
    if (init) init();

    // Limpar classe de animação
    setTimeout(() => {
      pageContainer.classList.remove('page-enter');
    }, 300);
  });
}

/* ── Event Listeners ── */
window.addEventListener('hashchange', navigate);

// Navegação inicial
if (!window.location.hash) {
  window.location.hash = '#' + DEFAULT_ROUTE;
} else {
  navigate();
}

// Reagir a mudanças no store (para o dashboard actualizar automaticamente)
store.onChange(() => {
  const route = getRoute();
  if (route === 'dashboard') {
    const { render } = routes[route];
    pageContainer.innerHTML = render();
  }
});
