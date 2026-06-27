/**
 * Turno — Formulário de lançamento de turno
 */
import { store } from '../store.js';

export function renderTurno() {
  const today = new Date().toISOString().split('T')[0];
  const custoFixoDia = store.getCustoDiarioTotal();

  return `
    <div class="page-header">
      <h2 class="page-title">Lançar Turno</h2>
      <p class="page-subtitle">Regista o resultado de um dia de trabalho</p>
    </div>

    <div class="card max-w-lg mx-auto">
      <div class="card__info-banner mb-5">
        <span class="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-0.5">Custo Base Diário</span>
        <span class="text-sm font-medium text-slate-200">R$ ${custoFixoDia.toFixed(2)} (fixos) + Gasolina variável</span>
      </div>

      <form id="turnoForm" class="space-y-4">
        <div>
          <label for="dataInput" class="form-label">Data do Turno</label>
          <input type="date" id="dataInput" value="${today}"
                 class="form-input" required>
        </div>
        <div>
          <label for="brutoInput" class="form-label">Faturação Bruta (R$)</label>
          <input type="number" step="0.01" id="brutoInput" placeholder="Ex: 120.50"
                 class="form-input" required>
        </div>
        <div>
          <label for="kmInput" class="form-label">KM Rodados no Turno</label>
          <input type="number" step="0.1" id="kmInput" placeholder="Ex: 85"
                 class="form-input" required>
        </div>
        <button type="submit" id="btnGuardarTurno" class="btn btn--primary w-full mt-2">
          Guardar Registo Diário
        </button>
      </form>
    </div>
  `;
}

export function initTurno() {
  const form = document.getElementById('turnoForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const data = document.getElementById('dataInput').value;
    const bruto = parseFloat(document.getElementById('brutoInput').value);
    const km = parseFloat(document.getElementById('kmInput').value);

    if (!data || isNaN(bruto) || isNaN(km)) return;

    store.addLancamento(data, bruto, km);

    form.reset();
    document.getElementById('dataInput').value = new Date().toISOString().split('T')[0];

    // Feedback visual
    const btn = document.getElementById('btnGuardarTurno');
    btn.textContent = '✓ Guardado!';
    btn.classList.add('btn--success-flash');
    setTimeout(() => {
      btn.textContent = 'Guardar Registo Diário';
      btn.classList.remove('btn--success-flash');
    }, 1500);
  });
}
