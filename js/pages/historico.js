/**
 * Histórico — Tabela responsiva de lançamentos (desktop) / Cartões (mobile)
 */
import { store } from '../store.js';

export function renderHistorico() {
  let linhasHTML = '';

  if (store.lancamentos.length === 0) {
    linhasHTML = `
      <tr>
        <td colspan="5" class="px-4 py-8 text-center text-slate-500 text-sm">
          Nenhum turno registado.
        </td>
      </tr>`;
  } else {
    linhasHTML = store.lancamentos
      .map(
        (l) => `
        <tr class="historico-row">
          <td data-label="Data:" class="px-4 py-3 font-medium text-slate-300 whitespace-nowrap">
            ${l.data.split('-').reverse().join('/')}
          </td>
          <td data-label="Bruto:" class="px-4 py-3 text-white font-semibold">
            R$ ${l.bruto.toFixed(2)}
          </td>
          <td data-label="Gastos:" class="px-4 py-3 text-rose-400 text-sm">
            Gas: R$ ${l.gasolina.toFixed(1)} | Fix: R$ ${l.fixos.toFixed(1)}
          </td>
          <td data-label="Líquido:" class="px-4 py-3 text-emerald-400 font-bold">
            R$ ${l.lucro.toFixed(2)}
          </td>
          <td class="px-4 py-3 text-right">
            <button data-delete-turno="${l.id}" class="btn-delete-turno">
              Excluir
            </button>
          </td>
        </tr>`
      )
      .join('');
  }

  return `
    <div class="page-header">
      <h2 class="page-title">Histórico de Lançamentos</h2>
      <p class="page-subtitle">${store.lancamentos.length} turno(s) registado(s)</p>
    </div>

    <div class="card">
      <div class="overflow-x-auto">
        <table id="tabelaHistorico" class="w-full text-left text-sm text-slate-300">
          <thead class="historico-thead">
            <tr>
              <th class="px-4 py-3 rounded-tl-lg rounded-bl-lg">Data</th>
              <th class="px-4 py-3">Bruto</th>
              <th class="px-4 py-3">Gasolina + Fixos</th>
              <th class="px-4 py-3">Líquido (Sobrou)</th>
              <th class="px-4 py-3 text-right rounded-tr-lg rounded-br-lg">Ação</th>
            </tr>
          </thead>
          <tbody id="historicoCorpo" class="divide-y divide-slate-700/50">
            ${linhasHTML}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

export function initHistorico() {
  const tbody = document.getElementById('historicoCorpo');
  if (!tbody) return;

  tbody.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-delete-turno]');
    if (btn) {
      store.removeLancamento(btn.dataset.deleteTurno);
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    }
  });
}
