/**
 * Metas — Gestão de metas (cascata: fixas e flexíveis)
 */
import { store } from '../store.js';

export function renderMetas() {
  const listaMetas = store.objetivos
    .map(
      (o) => `
      <div class="flex justify-between items-center bg-slate-900 px-3 py-3 rounded-lg border-l-2 ${o.tipo === 'fixo' ? 'border-amber-400' : 'border-sky-500'}">
        <div>
          <span class="text-sm font-medium text-slate-200">${o.nome}</span>
          <span class="badge ${o.tipo === 'fixo' ? 'badge--warning' : 'badge--info'} ml-2">${o.tipo}</span>
          <span class="badge badge--neutral ml-1">${store.getPeriodoLabel(o.periodo || 'mensal')}</span><br>
          <span class="text-xs text-slate-400">Total: R$ ${o.valorTotal.toFixed(0)}${o.tipo === 'fixo' ? ` | R$ ${o.valorDiarioFixo.toFixed(2)}/dia` : ''}</span>
        </div>
        <button data-delete-objetivo="${o.id}" class="btn-icon btn-icon--danger" title="Remover meta">✕</button>
      </div>`
    )
    .join('');

  return `
    <div class="page-header">
      <h2 class="page-title">Metas (Cascata)</h2>
      <p class="page-subtitle">Metas fixas recebem primeiro, flexíveis repartem a sobra</p>
    </div>

    <!-- Lista de Metas -->
    <div class="card mb-5">
      <h3 class="card__section-title">📌 Metas Activas</h3>
      <div class="space-y-2 max-h-72 overflow-y-auto pr-1" id="listaObjetivos">
        ${listaMetas || '<p class="text-sm text-slate-500">Nenhuma meta registada.</p>'}
      </div>
    </div>

    <!-- Nova Meta -->
    <div class="card">
      <h3 class="card__section-title">➕ Nova Meta</h3>
      <div class="space-y-3">
        <div>
          <label for="novoObjNome" class="form-label">Nome da Meta</label>
          <input type="text" id="novoObjNome" placeholder="Ex: Contas, Poupança..."
                 class="form-input">
        </div>
        <div>
          <label for="novoObjValorTotal" class="form-label">Valor Alvo Total (R$)</label>
          <input type="number" step="0.01" id="novoObjValorTotal" placeholder="Ex: 500.00"
                 class="form-input">
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label for="novoObjPeriodo" class="form-label">Período</label>
            <select id="novoObjPeriodo" class="form-input">
              <option value="semanal">📅 Semanal (6 dias trab.)</option>
              <option value="mensal" selected>🗓️ Mensal (26 dias trab.)</option>
            </select>
          </div>
          <div>
            <label for="novoObjTipo" class="form-label">Tipo de Meta</label>
            <select id="novoObjTipo" class="form-input">
              <option value="flexivel">Flexível (Recebe a sobra)</option>
              <option value="fixo">Prioridade: Separar Fixo (R$/dia)</option>
            </select>
          </div>
        </div>
        <button type="button" id="btnSalvarObjetivo" class="btn btn--accent w-full mt-2">
          Guardar Objetivo
        </button>
      </div>
    </div>
  `;
}

export function initMetas() {

  // Guardar objetivo
  const btnSalvar = document.getElementById('btnSalvarObjetivo');
  if (btnSalvar) {
    btnSalvar.addEventListener('click', () => {
      const nome = document.getElementById('novoObjNome').value.trim();
      const valorTotal = parseFloat(document.getElementById('novoObjValorTotal').value);
      const tipo = document.getElementById('novoObjTipo').value;
      const periodo = document.getElementById('novoObjPeriodo').value;

      if (!nome || isNaN(valorTotal) || valorTotal <= 0) {
        return alert('Preenche os dados corretamente.');
      }

      store.addObjetivo(nome, valorTotal, tipo, periodo);

      document.getElementById('novoObjNome').value = '';
      document.getElementById('novoObjValorTotal').value = '';
      const selectTipo = document.getElementById('novoObjTipo');
      if (selectTipo) selectTipo.value = 'flexivel';
      const selectPeriodo = document.getElementById('novoObjPeriodo');
      if (selectPeriodo) selectPeriodo.value = 'mensal';

      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
  }

  // Delegação de eventos para delete
  const lista = document.getElementById('listaObjetivos');
  if (lista) {
    lista.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-delete-objetivo]');
      if (btn) {
        store.removeObjetivo(btn.dataset.deleteObjetivo);
        window.dispatchEvent(new HashChangeEvent('hashchange'));
      }
    });
  }
}
