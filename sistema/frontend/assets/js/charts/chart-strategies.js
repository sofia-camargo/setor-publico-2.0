(function (global) {
  "use strict";

  const COLOR_BLUE = "#003580";
  const COLOR_GRAY = "#A8A8A8";
  const COLOR_TEAL = "#0F766E";

  const BAR_PALETTE = [
    COLOR_BLUE,
    COLOR_TEAL,
    "#1D4ED8",
    "#475569",
    "#0369A1",
    COLOR_GRAY,
  ];

  // Cria padrões sutis usando exclusivamente #003580 e #A8A8A8 para gráficos de pizza/rosca multicategoria
  function buildDualTonePatterns(count) {
    if (count <= 2) return [COLOR_BLUE, COLOR_GRAY].slice(0, count);
    const fills = [];
    for (let i = 0; i < count; i += 1) {
      if (i === 0) {
        fills.push(COLOR_BLUE);
      } else if (i === 1) {
        fills.push(COLOR_GRAY);
      } else {
        const c = document.createElement("canvas");
        c.width = 12;
        c.height = 12;
        const g = c.getContext("2d");
        const isBlueBase = i % 2 === 0;
        g.fillStyle = isBlueBase ? COLOR_BLUE : COLOR_GRAY;
        g.fillRect(0, 0, 12, 12);
        g.strokeStyle = isBlueBase ? "rgba(255,255,255,0.45)" : "rgba(0,53,128,0.45)";
        g.lineWidth = i >= 4 ? 2 : 1.5;
        g.beginPath();
        if (i % 4 === 2) {
          g.moveTo(0, 12);
          g.lineTo(12, 0);
        } else if (i % 4 === 3) {
          g.moveTo(0, 0);
          g.lineTo(12, 12);
        } else {
          g.moveTo(0, 6);
          g.lineTo(12, 6);
        }
        g.stroke();
        fills.push(g.createPattern(c, "repeat") || (isBlueBase ? COLOR_BLUE : COLOR_GRAY));
      }
    }
    return fills;
  }

  function buildCenterTextPlugin(primaryText, secondaryText) {
    return {
      id: "sigdeiDonutCenterText",
      afterDraw(chart) {
        const { ctx, chartArea } = chart;
        if (!chartArea) return;
        const cx = (chartArea.left + chartArea.right) / 2;
        const cy = (chartArea.top + chartArea.bottom) / 2;
        ctx.save();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = COLOR_BLUE;
        ctx.font = '700 22px "Inter", "Segoe UI", system-ui, sans-serif';
        ctx.fillText(primaryText, cx, secondaryText ? cy - 8 : cy);
        if (secondaryText) {
          ctx.fillStyle = "#64748B";
          ctx.font = '500 12px "Inter", "Segoe UI", system-ui, sans-serif';
          ctx.fillText(secondaryText, cx, cy + 14);
        }
        ctx.restore();
      },
    };
  }

  function getDisplayName(indicator) {
    if (global.SIGDEI_FORMATTERS && global.SIGDEI_FORMATTERS.getIndicatorDisplayName) {
      return global.SIGDEI_FORMATTERS.getIndicatorDisplayName(indicator);
    }
    return (indicator && indicator.nome) || "";
  }

  function formatPctBr(value) {
    if (global.SIGDEI_FORMATTERS && global.SIGDEI_FORMATTERS.formatNumber) {
      return `${global.SIGDEI_FORMATTERS.formatNumber(value)}%`;
    }
    return `${value}%`;
  }

  function buildDonutLabelsAndSubtext(indicator) {
    const code = String(indicator.codigo || "").toUpperCase();
    const num = indicator.numerador;
    const den = indicator.denominador;
    const hasRatio = num !== null && num !== undefined && den !== null && den !== undefined && Number(den) > 0;

    if (code === "IC-01") {
      return {
        labels: ["Receberam crédito", "Sem crédito identificado no recorte analisado"],
        subtext: hasRatio ? `${num} de ${den} empresas` : "",
      };
    }
    if (code === "IC-04") {
      return {
        labels: ["Atendidas em dois ou mais setores", "Atendidas em apenas um setor"],
        subtext: hasRatio ? `${num} de ${den} empresas` : "",
      };
    }
    return {
      labels: ["Resultado (%)", "Parcela complementar (%)"],
      subtext: hasRatio ? `${num} de ${den}` : "",
    };
  }

  class BarChartStrategy {
    buildConfig(indicator, seriesData) {
      let labels = [];
      let values = [];
      if (seriesData && Array.isArray(seriesData.serie) && seriesData.serie.length) {
        labels = seriesData.serie.map((s) => s.rotulo);
        values = seriesData.serie.map((s) => Number(s.valor || 0));
      } else if (Array.isArray(indicator.grupos) && indicator.grupos.length) {
        labels = indicator.grupos.map((g) => g.categoria);
        values = indicator.grupos.map((g) => Number(g.valor || 0));
      } else {
        labels = [getDisplayName(indicator)];
        values = [Number(indicator.valor || 0)];
      }
      const singleSeries = labels.length <= 1 || (seriesData && Array.isArray(seriesData.serie) && seriesData.serie.length);
      return {
        type: "bar",
        data: {
          labels,
          datasets: [{
            label: `${getDisplayName(indicator)}${indicator.unidade ? " (" + indicator.unidade + ")" : ""}`,
            data: values,
            backgroundColor: singleSeries ? COLOR_BLUE : labels.map((_, idx) => BAR_PALETTE[idx % BAR_PALETTE.length]),
            borderRadius: 6,
            maxBarThickness: 56,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: "#1E293B",
              padding: 10,
              cornerRadius: 8,
            },
          },
          scales: {
            x: { grid: { display: false }, ticks: { color: "#475569", font: { size: 12 } } },
            y: { beginAtZero: true, grid: { color: "#E2E8F0" }, ticks: { color: "#64748B", font: { size: 12 } } },
          },
        },
      };
    }
  }

  class LineChartStrategy {
    buildConfig(indicator, seriesData) {
      const serie = (seriesData && Array.isArray(seriesData.serie)) ? seriesData.serie : [];
      const labels = serie.length ? serie.map((s) => s.rotulo) : [indicator.periodo.inicio];
      const values = serie.length
        ? serie.map((s) => (s.valor === null || s.valor === undefined ? null : Number(s.valor)))
        : [indicator.valor === null || indicator.valor === undefined ? null : Number(indicator.valor)];
      return {
        type: "line",
        data: {
          labels,
          datasets: [{
            label: `${getDisplayName(indicator)}${indicator.unidade ? " (" + indicator.unidade + ")" : ""}`,
            data: values,
            borderColor: COLOR_BLUE,
            backgroundColor: "rgba(0, 53, 128, 0.10)",
            pointBackgroundColor: COLOR_BLUE,
            pointRadius: 4,
            tension: 0.25,
            spanGaps: true,
            fill: true,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
          },
          scales: {
            x: { grid: { display: false }, ticks: { color: "#475569", font: { size: 12 } } },
            y: { beginAtZero: true, grid: { color: "#E2E8F0" }, ticks: { color: "#64748B", font: { size: 12 } } },
          },
        },
      };
    }
  }

  class DonutChartStrategy {
    buildConfig(indicator) {
      if (Array.isArray(indicator.grupos) && indicator.grupos.length) {
        const count = indicator.grupos.length;
        return {
          type: "doughnut",
          data: {
            labels: indicator.grupos.map((g) => g.categoria),
            datasets: [{
              data: indicator.grupos.map((g) => Number(g.valor || 0)),
              backgroundColor: buildDualTonePatterns(count),
              borderColor: "#FFFFFF",
              borderWidth: 2,
            }],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: "66%",
            plugins: {
              legend: {
                position: "bottom",
                labels: {
                  usePointStyle: true,
                  pointStyle: "circle",
                  padding: 12,
                  color: "#334155",
                  font: { size: 12 },
                },
              },
              tooltip: {
                backgroundColor: "#1E293B",
                padding: 10,
                cornerRadius: 8,
              },
            },
          },
        };
      }

      const pct = Number(indicator.valor || 0);
      if (pct > 100 || pct < 0) {
        return null;
      }
      const restante = Math.max(0, Number((100 - pct).toFixed(2)));
      const meta = buildDonutLabelsAndSubtext(indicator);
      return {
        type: "doughnut",
        data: {
          labels: meta.labels,
          datasets: [{
            data: [pct, restante],
            backgroundColor: [COLOR_BLUE, COLOR_GRAY],
            borderColor: "#FFFFFF",
            borderWidth: 2,
            hoverOffset: 3,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: "68%",
          plugins: {
            legend: {
              position: "bottom",
              labels: {
                usePointStyle: true,
                pointStyle: "circle",
                padding: 12,
                color: "#334155",
                font: { size: 12 },
              },
            },
            tooltip: {
              backgroundColor: "#1E293B",
              padding: 10,
              cornerRadius: 8,
              callbacks: {
                label(ctx) {
                  return ` ${ctx.label}: ${formatPctBr(ctx.parsed)}`;
                },
              },
            },
          },
        },
        plugins: [buildCenterTextPlugin(formatPctBr(pct), meta.subtext)],
      };
    }
  }

  const STRATEGIES = {
    bar: new BarChartStrategy(),
    line: new LineChartStrategy(),
    doughnut: new DonutChartStrategy(),
  };

  function renderIndicatorChart(canvasId, indicator, seriesData) {
    const adapter = global.SIGDEI_CHART_ADAPTER;
    if (!adapter) return { rendered: false, reason: "Adaptador de gráfico indisponível." };
    if (["SEM_DADOS", "NAO_CALCULAVEL", "BLOQUEADO"].includes(indicator.status)) {
      adapter.destroy(canvasId);
      return { rendered: false, reason: indicator.motivo_status || "Sem dados suficientes para gráfico." };
    }
    const strategy = STRATEGIES[indicator.grafico];
    if (!strategy) {
      adapter.destroy(canvasId);
      return { rendered: false, reason: `Tipo de gráfico não suportado: ${indicator.grafico}` };
    }
    const cfg = strategy.buildConfig(indicator, seriesData);
    if (!cfg) {
      adapter.destroy(canvasId);
      return {
        rendered: false,
        reason: "Valor percentual superior a 100% — incompatível com proporção donut.",
      };
    }
    adapter.render(canvasId, cfg);
    return { rendered: true, reason: null };
  }

  global.SIGDEI_CHART_STRATEGIES = {
    BarChartStrategy,
    LineChartStrategy,
    DonutChartStrategy,
    renderIndicatorChart,
  };
})(window);
