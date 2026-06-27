/**
 * Store — Gestão centralizada de estado com localStorage
 * Padrão Observer para notificar páginas de mudanças
 */

const KEYS = {
  config: 'tw_v4_config',
  custos: 'tw_v4_custos',
  objetivos: 'tw_v4_objetivos',
  dados: 'tw_v4_dados',
};

const DEFAULTS = {
  config: { gasolina: 6.99, kmL: 60 },
  custos: [{ id: '1', nome: 'Aluguer da Moto', valor: 27.0, freq: 1 }],
  objetivos: [
    { id: '1', nome: 'Contas Pessoais', valorTotal: 500, tipo: 'fixo', valorDiarioFixo: 20, periodo: 'mensal' },
    { id: '2', nome: 'Poupança Reserva', valorTotal: 2000, tipo: 'flexivel', valorDiarioFixo: 0, periodo: 'mensal' },
  ],
  dados: [],
};

class Store {
  constructor() {
    this._listeners = [];
    this._load();
  }

  /* ── Carregamento ── */
  _load() {
    this.config = this._read(KEYS.config) ?? { ...DEFAULTS.config };
    this.custos = this._read(KEYS.custos) ?? [...DEFAULTS.custos];
    this.objetivos = this._read(KEYS.objetivos) ?? [...DEFAULTS.objetivos];
    this.lancamentos = this._read(KEYS.dados) ?? [...DEFAULTS.dados];
  }

  _read(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  _save(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  }

  /* ── Observers ── */
  onChange(fn) {
    this._listeners.push(fn);
    return () => {
      this._listeners = this._listeners.filter((l) => l !== fn);
    };
  }

  _notify() {
    this._listeners.forEach((fn) => fn());
  }

  /* ── Config (combustível) ── */
  updateConfig(partial) {
    Object.assign(this.config, partial);
    this._save(KEYS.config, this.config);
    this._notify();
  }

  /* ── Custos Fixos ── */
  addCusto(nome, valor, freq) {
    this.custos.push({ id: Date.now().toString(), nome, valor, freq });
    this._save(KEYS.custos, this.custos);
    this._notify();
  }

  removeCusto(id) {
    this.custos = this.custos.filter((c) => c.id !== id);
    this._save(KEYS.custos, this.custos);
    this._notify();
  }

  getCustoDiarioTotal() {
    return this.custos.reduce((acc, c) => acc + c.valor / c.freq, 0);
  }

  getTotalDiarioObrigatorio() {
    const custosDia = this.getCustoDiarioTotal();
    const metasDia = this.objetivos.reduce((acc, o) => acc + (o.tipo === 'fixo' ? (o.valorDiarioFixo || 0) : 0), 0);
    return custosDia + metasDia;
  }

  /* ── Objetivos / Metas ── */
  addObjetivo(nome, valorTotal, tipo, periodo = 'mensal') {
    const dias = this.getPeriodoDias(periodo);
    const valorDiarioFixo = tipo === 'fixo' ? valorTotal / dias : 0;
    this.objetivos.push({ id: Date.now().toString(), nome, valorTotal, tipo, valorDiarioFixo, periodo });
    this._save(KEYS.objetivos, this.objetivos);
    this._notify();
  }

  removeObjetivo(id) {
    this.objetivos = this.objetivos.filter((o) => o.id !== id);
    this._save(KEYS.objetivos, this.objetivos);
    this._notify();
  }

  /* ── Lançamentos (Turnos) ── */
  addLancamento(data, bruto, km) {
    const custoGasolina = (km / this.config.kmL) * this.config.gasolina;
    const totalFixoDiario = this.getCustoDiarioTotal();
    const custoTotal = custoGasolina + totalFixoDiario;
    let lucro = bruto - custoTotal;
    if (lucro < 0) lucro = 0;

    const novo = {
      id: Date.now().toString(),
      data,
      bruto,
      gasolina: custoGasolina,
      fixos: totalFixoDiario,
      lucro,
    };

    this.lancamentos.unshift(novo);
    this._save(KEYS.dados, this.lancamentos);
    this._notify();
    return novo;
  }

  removeLancamento(id) {
    this.lancamentos = this.lancamentos.filter((l) => l.id !== id);
    this._save(KEYS.dados, this.lancamentos);
    this._notify();
  }

  /* ── Cálculos derivados ── */
  getTotalLucro() {
    return this.lancamentos.reduce((acc, l) => acc + l.lucro, 0);
  }

  getTotalDias() {
    return this.lancamentos.length;
  }

  /**
   * Calcula alocação cascata das metas:
   * 1. Metas fixas recebem primeiro (até valorDiarioFixo × dias)
   * 2. Metas flexíveis repartem a sobra proporcionalmente
   */
  calcularAlocacoes() {
    const totalDias = this.getTotalDias();
    let lucroSobra = this.getTotalLucro();

    const fixas = this.objetivos.filter((o) => o.tipo === 'fixo');
    const flex = this.objetivos.filter((o) => o.tipo === 'flexivel');

    // Alocação fixa
    fixas.forEach((g) => {
      const exigido = totalDias * g.valorDiarioFixo;
      const alocado = Math.min(exigido, g.valorTotal, Math.max(0, lucroSobra));
      g.alocado = alocado;
      lucroSobra -= alocado;
    });

    // Alocação flexível (proporcional)
    const totalFlex = flex.reduce((acc, g) => acc + g.valorTotal, 0);
    flex.forEach((g) => {
      const prop = totalFlex > 0 ? g.valorTotal / totalFlex : 0;
      g.alocado = Math.min(Math.max(0, lucroSobra) * prop, g.valorTotal);
    });

    return this.objetivos;
  }

  getFreqLabel(freq) {
    if (freq === 1) return 'Diário';
    if (freq === 6) return 'Semanal';
    if (freq === 26) return 'Mensal';
    return freq + ' dias';
  }

  getPeriodoLabel(periodo) {
    if (periodo === 'semanal') return 'Semanal';
    if (periodo === 'mensal') return 'Mensal';
    return 'Mensal';
  }

  getPeriodoDias(periodo) {
    if (periodo === 'semanal') return 6;
    if (periodo === 'mensal') return 26;
    return 26;
  }
}

// Singleton exportado
export const store = new Store();
