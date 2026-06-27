/**
 * Dashboard — Página principal com resumos e progresso
 */
import { store } from '../store.js';
import { renderProgressBar } from '../components/progress-bar.js';

export function renderDashboard() {
  const totalLucro = store.getTotalLucro();
  const totalDias = store.getTotalDias();
  const custoFixoDia = store.getCustoDiarioTotal();
  const minimoDiario = store.getTotalDiarioObrigatorio();
  const objetivos = store.calcularAlocacoes();

  // ── Cards KPI ──
  const cardsHTML = `
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
      <div class="card card--kpi">
        <span class="card__label">Lucro Global Acumulado</span>
        <span class="card__value card__value--success" id="totalLucro">R$ ${totalLucro.toFixed(2)}</span>
      </div>
      <div class="card card--kpi">
        <span class="card__label">Turnos Finalizados</span>
        <span class="card__value card__value--info" id="totalDias">${totalDias}</span>
      </div>
      <div class="card card--kpi">
        <span class="card__label">Mínimo Obrigatório / Dia</span>
        <span class="card__value card__value--warning">R$ ${minimoDiario.toFixed(2)}</span>
        <span class="text-[10px] text-slate-500 mt-1">Fixos (R$ ${custoFixoDia.toFixed(2)}) + Metas + Gasolina</span>
      </div>
    </div>
  `;

  // ── Ciclos de Custos Fixos ──
  let custosHTML = '';
  if (store.custos.length === 0) {
    custosHTML = '<p class="text-sm text-slate-500">Sem custos fixos registados.</p>';
  } else {
    custosHTML = store.custos
      .map((c) => {
        const valorDia = c.valor / c.freq;
        let diasCiclo = totalDias % c.freq;
        if (diasCiclo === 0 && totalDias > 0) diasCiclo = c.freq;
        const acumulado = diasCiclo * valorDia;
        const pct = (acumulado / c.valor) * 100;

        return renderProgressBar({
          label: c.nome,
          sublabel: `(${store.getFreqLabel(c.freq)})`,
          valueText: `<span class="text-rose-400">R$ ${acumulado.toFixed(2)}</span> / R$ ${c.valor.toFixed(2)}`,
          percent: pct,
          colorClass: 'bg-rose-500',
        });
      })
      .join('');
  }

  // ── Progresso das Metas ──
  let metasHTML = '';
  if (objetivos.length === 0) {
    metasHTML = '<p class="text-sm text-slate-500">Sem metas registadas.</p>';
  } else {
    metasHTML = objetivos
      .map((o) => {
        const pct = ((o.alocado || 0) / o.valorTotal) * 100;
        const color =
          o.tipo === 'fixo'
            ? 'bg-gradient-to-r from-amber-400 to-orange-500'
            : 'bg-gradient-to-r from-sky-500 to-emerald-400';

        return renderProgressBar({
          label: `${o.nome} <span class="text-[10px] text-slate-400 uppercase ml-1 border border-slate-700 px-1.5 py-0.5 rounded">${o.tipo}</span> <span class="text-[10px] text-slate-500 uppercase ml-0.5 border border-slate-700 px-1.5 py-0.5 rounded">${store.getPeriodoLabel(o.periodo || 'mensal')}</span>`,
          valueText: `R$ ${(o.alocado || 0).toFixed(2)} / <span class="text-slate-500">R$ ${o.valorTotal.toFixed(2)}</span>`,
          percent: pct,
          colorClass: color,
          showPercent: true,
          height: 'h-4',
        });
      })
      .join('');
  }

  return `
    <div class="page-header">
      <h2 class="page-title">Dashboard</h2>
      <p class="page-subtitle">Visão geral do teu desempenho</p>
    </div>

    ${cardsHTML}

    <div class="card mb-6">
      <h3 class="card__section-title">🔄 Ciclos de Custos Fixos</h3>
      <div class="space-y-5">${custosHTML}</div>
    </div>

    <div class="card">
      <h3 class="card__section-title">🎯 Progresso das Metas</h3>
      <div class="space-y-6">${metasHTML}</div>
    </div>
  `;
}
