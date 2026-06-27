/**
 * Custos — Gestão de custos fixos e configuração de combustível
 */
import { store } from '../store.js';

export function renderCustos() {
  const listaCustos = store.custos
    .map(
      (c) => `
      <div class="flex justify-between items-center bg-slate-900 px-3 py-3 rounded-lg border-l-2 border-rose-500">
        <div>
          <span class="text-sm font-medium text-slate-200">${c.nome}</span>
          <span class="badge badge--neutral ml-2">${store.getFreqLabel(c.freq)}</span><br>
          <span class="text-xs text-rose-400 font-semibold">Reserva: R$ ${(c.valor / c.freq).toFixed(2)} / dia</span>
        </div>
        <button data-delete-custo="${c.id}" class="btn-icon btn-icon--danger" title="Remover custo">✕</button>
      </div>`
    )
    .join('');

  return `
    <div class="page-header">
      <h2 class="page-title">Custos & Combustível</h2>
      <p class="page-subtitle">Configura os custos operacionais diários</p>
    </div>

    <!-- Combustível -->
    <div class="card mb-5">
      <h3 class="card__section-title">⛽ Combustível</h3>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label for="configGasolina" class="form-label">Gasolina (R$/L)</label>
          <input type="number" step="0.01" id="configGasolina" value="${store.config.gasolina}"
                 class="form-input">
        </div>
        <div>
          <label for="configKml" class="form-label">Consumo (KM/L)</label>
          <input type="number" step="0.1" id="configKml" value="${store.config.kmL}"
                 class="form-input">
        </div>
      </div>
    </div>

    <!-- Lista de Custos Fixos -->
    <div class="card mb-5">
      <h3 class="card__section-title">📋 Custos Fixos Ativos</h3>
      <div class="space-y-2 max-h-72 overflow-y-auto pr-1" id="listaCustosFixos">
        ${listaCustos || '<p class="text-sm text-slate-500">Nenhum custo fixo registado.</p>'}
      </div>
    </div>

    <!-- Adicionar Novo Custo -->
    <div class="card">
      <h3 class="card__section-title">➕ Adicionar Custo Fixo</h3>
      <div class="space-y-3">
        <div>
          <label for="novoCustoNome" class="form-label">Nome do Custo</label>
          <input type="text" id="novoCustoNome" placeholder="Ex: Aluguer, Dados móveis..."
                 class="form-input">
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label for="novoCustoValor" class="form-label">Valor (R$)</label>
            <input type="number" step="0.01" id="novoCustoValor" placeholder="Ex: 27.00"
                   class="form-input">
          </div>
          <div>
            <label for="novoCustoFreq" class="form-label">Frequência</label>
            <select id="novoCustoFreq" class="form-input">
              <option value="1">Diário (1 dia)</option>
              <option value="6">Semanal (6 dias trab.)</option>
              <option value="26">Mensal (26 dias trab.)</option>
            </select>
          </div>
        </div>
        <button type="button" id="btnSalvarCustoFixo" class="btn btn--secondary w-full mt-2">
          + Adicionar Custo
        </button>
      </div>
    </div>
  `;
}

export function initCustos() {
  // Combustível — salvar ao digitar
  const gasolinaEl = document.getElementById('configGasolina');
  const kmlEl = document.getElementById('configKml');

  if (gasolinaEl) {
    gasolinaEl.addEventListener('input', () => {
      store.updateConfig({ gasolina: parseFloat(gasolinaEl.value) || 6.99 });
    });
  }
  if (kmlEl) {
    kmlEl.addEventListener('input', () => {
      store.updateConfig({ kmL: parseFloat(kmlEl.value) || 60 });
    });
  }

  // Adicionar custo fixo
  const btnSalvar = document.getElementById('btnSalvarCustoFixo');
  if (btnSalvar) {
    btnSalvar.addEventListener('click', () => {
      const nome = document.getElementById('novoCustoNome').value.trim();
      const valor = parseFloat(document.getElementById('novoCustoValor').value);
      const freq = parseInt(document.getElementById('novoCustoFreq').value);

      if (!nome || isNaN(valor) || valor <= 0) {
        return alert('Preenche o nome e o valor corretamente.');
      }

      store.addCusto(nome, valor, freq);

      document.getElementById('novoCustoNome').value = '';
      document.getElementById('novoCustoValor').value = '';

      // Re-renderizar a página
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
  }

  // Delegação de eventos para botões de delete
  const lista = document.getElementById('listaCustosFixos');
  if (lista) {
    lista.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-delete-custo]');
      if (btn) {
        store.removeCusto(btn.dataset.deleteCusto);
        window.dispatchEvent(new HashChangeEvent('hashchange'));
      }
    });
  }
}
