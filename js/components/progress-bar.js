/**
 * ProgressBar — Componente reutilizável de barra de progresso
 */

/**
 * @param {object} opts
 * @param {string} opts.label       — Texto principal à esquerda
 * @param {string} opts.sublabel    — Texto secundário (badge) ao lado do label
 * @param {string} opts.valueText   — Texto de valor à direita  (ex: "R$ 50 / R$ 200")
 * @param {number} opts.percent     — Percentagem (0-100)
 * @param {string} opts.colorClass  — Classes Tailwind para cor da barra (ex: "bg-rose-500" ou "bg-gradient-to-r from-sky-500 to-emerald-400")
 * @param {boolean} opts.showPercent — Mostrar percentagem abaixo (default: false)
 * @param {string} opts.height      — Classe de altura (default: "h-3")
 * @returns {string} HTML string
 */
export function renderProgressBar({
  label = '',
  sublabel = '',
  valueText = '',
  percent = 0,
  colorClass = 'bg-sky-500',
  showPercent = false,
  height = 'h-3',
}) {
  const clampedPct = Math.min(Math.max(percent, 0), 100);

  return `
    <div class="progress-bar-wrapper">
      <div class="flex justify-between text-sm mb-1.5">
        <span class="font-semibold text-slate-200">
          ${label}
          ${sublabel ? `<span class="font-normal text-slate-400 text-xs">${sublabel}</span>` : ''}
        </span>
        <span class="font-bold text-slate-300">${valueText}</span>
      </div>
      <div class="w-full bg-slate-900 rounded-full ${height} overflow-hidden border border-slate-700">
        <div class="${colorClass} h-full rounded-full transition-all duration-700 ease-out"
             style="width: ${clampedPct}%"></div>
      </div>
      ${showPercent ? `<div class="text-right text-xs text-slate-400 mt-1">${clampedPct.toFixed(1)}% concluído</div>` : ''}
    </div>
  `;
}
