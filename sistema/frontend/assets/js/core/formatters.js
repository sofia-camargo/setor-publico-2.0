(function (global) {
  "use strict";

  const brlFormatter = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const numFormatter = new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

  const UNIT_SINGULAR_PLURAL = {
    vagas: ["vaga", "vagas"],
    "contratações": ["contratação", "contratações"],
    empresas: ["empresa", "empresas"],
    dias: ["dia", "dias"],
    meis: ["MEI", "MEIs"],
    atendimentos: ["atendimento", "atendimentos"],
    participantes: ["participante", "participantes"],
    "ocupações / r$ 100 mil": ["ocupação / R$ 100 mil", "ocupações / R$ 100 mil"],
    "vagas / r$ 100 mil": ["vaga / R$ 100 mil", "vagas / R$ 100 mil"],
  };

  const CROSS_INDICATOR_META = {
    "IC-01": {
      nome: "Integração entre Setores",
      descricao: "Percentual de empresas atendidas pelo SEBRAE Aqui que receberam crédito posteriormente pelo Banco do Povo.",
      icon: "link",
    },
    "IC-02": {
      nome: "Vagas captadas após concessão de crédito",
      descricao: "Quantidade de vagas captadas após a liberação de crédito, por R$ 100 mil liberados.",
      icon: "briefcase",
    },
    "IC-03": {
      nome: "Empresas com jornada completa",
      descricao: "Quantidade de empresas que percorreram as três etapas da jornada: SEBRAE Aqui, Banco do Povo e PAT, conforme a sequência estabelecida na fórmula oficial.",
      icon: "route",
    },
    "IC-04": {
      nome: "Empresas atendidas em múltiplos setores",
      descricao: "Percentual de empresas atendidas por dois ou mais dos setores considerados nos indicadores cruzados.",
      icon: "network",
    },
  };

  function getIndicatorDisplayName(ind) {
    if (!ind) return "";
    const code = String(ind.codigo || "").toUpperCase();
    if (CROSS_INDICATOR_META[code]) return CROSS_INDICATOR_META[code].nome;
    return ind.nome || code;
  }

  function formatUnit(num, unidade) {
    if (!unidade) return "";
    const key = String(unidade).trim().toLowerCase();
    const pair = UNIT_SINGULAR_PLURAL[key];
    if (pair) {
      return Math.abs(num) === 1 ? pair[0] : pair[1];
    }
    return unidade;
  }

  function formatIndicatorValue(ind) {
    if (!ind) return "—";
    if (ind.status === "SEM_DADOS") return "Sem dados no período";
    if (ind.status === "NAO_CALCULAVEL") return "Não calculável";
    if (ind.valor === null || ind.valor === undefined) return "—";
    const num = Number(ind.valor);
    if (Number.isNaN(num)) return String(ind.valor);
    if (ind.unidade === "R$") return brlFormatter.format(num);
    if (ind.unidade === "%") return `${numFormatter.format(num)}%`;
    const unitLabel = formatUnit(num, ind.unidade);
    return `${numFormatter.format(num)} ${unitLabel}`.trim();
  }

  function formatDateBr(iso) {
    if (!iso || typeof iso !== "string") return "";
    const parts = iso.split("-");
    if (parts.length !== 3) return iso;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }

  function statusBadgeLabel(status) {
    const map = {
      OK: "",
      PROVISORIO: "Provisório",
      SEM_DADOS: "Sem dados no período",
      NAO_CALCULAVEL: "Não calculável",
      BLOQUEADO: "Bloqueado",
    };
    return Object.prototype.hasOwnProperty.call(map, status) ? map[status] : (status || "");
  }

  const SVG_PATHS = {
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    filter: '<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>',
    refresh: '<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>',
    currency: '<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
    percent: '<line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    briefcase: '<rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    building: '<rect x="4" y="2" width="16" height="20" rx="2" ry="2"/><line x1="9" y1="22" x2="9" y2="18"/><line x1="15" y1="22" x2="15" y2="18"/><line x1="8" y1="6" x2="8" y2="6.01"/><line x1="16" y1="6" x2="16" y2="6.01"/><line x1="12" y1="6" x2="12" y2="6.01"/><line x1="8" y1="10" x2="8" y2="10.01"/><line x1="16" y1="10" x2="16" y2="10.01"/><line x1="12" y1="10" x2="12" y2="10.01"/><line x1="8" y1="14" x2="8" y2="14.01"/><line x1="16" y1="14" x2="16" y2="14.01"/><line x1="12" y1="14" x2="12" y2="14.01"/>',
    chart: '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
    star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    route: '<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
    network: '<circle cx="12" cy="5" r="3"/><circle cx="5" cy="19" r="3"/><circle cx="19" cy="19" r="3"/><line x1="10.5" y1="7.5" x2="6.5" y2="16.5"/><line x1="13.5" y1="7.5" x2="17.5" y2="16.5"/><line x1="8" y1="19" x2="16" y2="19"/>',
    award: '<circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/>',
    chevron: '<polyline points="6 9 12 15 18 9"/>',
    grip: '<circle cx="9" cy="6" r="1.3"/><circle cx="15" cy="6" r="1.3"/><circle cx="9" cy="12" r="1.3"/><circle cx="15" cy="12" r="1.3"/><circle cx="9" cy="18" r="1.3"/><circle cx="15" cy="18" r="1.3"/>',
  };

  function createIconSvg(name, size) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    if (size) {
      svg.setAttribute("width", String(size));
      svg.setAttribute("height", String(size));
    }
    svg.innerHTML = SVG_PATHS[name] || SVG_PATHS.chart;
    return svg;
  }

  function iconForIndicator(ind) {
    const code = String((ind && ind.codigo) || "").toUpperCase();
    if (CROSS_INDICATOR_META[code]) return CROSS_INDICATOR_META[code].icon;
    if (code === "BP-I1" || code === "BP-I2" || code === "BP-I9") return "currency";
    if (code === "BP-I4" || code === "BP-I5" || code === "PT-I5" || code === "SB-I4") return "clock";
    if (code === "PT-I1" || code === "PT-I2" || code === "PT-I6" || code === "PT-I9") return "briefcase";
    if (code === "PT-I8" || code === "SB-I2" || code === "SB-I8") return "building";
    if (code === "SB-I5" || code === "BP-I8") return "users";
    if (code === "SB-I7") return "star";
    if (ind && ind.unidade === "%") return "percent";
    return "chart";
  }

  global.SIGDEI_FORMATTERS = {
    CROSS_INDICATOR_META,
    getIndicatorDisplayName,
    formatIndicatorValue,
    formatUnit,
    formatDateBr,
    statusBadgeLabel,
    createIconSvg,
    iconForIndicator,
    formatNumber: (v) => numFormatter.format(Number(v || 0)),
    formatCurrency: (v) => brlFormatter.format(Number(v || 0)),
  };
})(window);
