(function () {
  "use strict";

  const api = window.SIGDEI_API;
  const fmt = window.SIGDEI_FORMATTERS;
  const charts = window.SIGDEI_CHART_STRATEGIES;
  if (!api || !api.requireAuth()) return;

  const byId = (id) => document.getElementById(id);
  const user = api.getUser();

  let abortCtrl = null;

  const SECTOR_META = {
    SEBRAE: { label: "SEBRAE Aqui", cls: "sector-sebrae" },
    BP: { label: "Banco do Povo", cls: "sector-bp" },
    PAT: { label: "PAT", cls: "sector-pat" },
  };

  function isoDate(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function denyAccess() {
    byId("cross-denied").hidden = false;
    byId("cross-cards").hidden = true;
    byId("cross-export").hidden = true;
    document.querySelectorAll(".cross-filters-panel, .cross-chart-panel, .cross-detail-panel, .trails-table-panel").forEach((el) => {
      el.hidden = true;
    });
  }

  function getSectorMeta(code, fallbackName) {
    const key = String(code || "").trim().toUpperCase();
    if (SECTOR_META[key]) return SECTOR_META[key];
    return { label: fallbackName || code || "Setor", cls: "sector-default" };
  }

  function getOutcomeClass(desfecho) {
    const norm = String(desfecho || "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    if (norm === "resolvido") return "outcome-resolvido";
    if (norm === "pendente") return "outcome-pendente";
    if (norm === "nao elegivel") return "outcome-nao-elegivel";
    if (norm.startsWith("orientado")) return "outcome-orientado";
    return "outcome-default";
  }

  function renderCards(indicadores) {
    const grid = byId("cross-cards");
    grid.replaceChildren();
    indicadores.forEach((ind) => {
      const code = String(ind.codigo || "").toUpperCase();
      const meta = fmt.CROSS_INDICATOR_META[code] || {};
      const card = document.createElement("article");
      card.className = "sigdei-kpi-card";

      const top = document.createElement("div");
      top.className = "sigdei-kpi-top";

      const iconWrap = document.createElement("span");
      iconWrap.className = "sigdei-kpi-icon";
      iconWrap.appendChild(fmt.createIconSvg(meta.icon || fmt.iconForIndicator(ind)));

      const codeEl = document.createElement("span");
      codeEl.className = "sigdei-kpi-code";
      codeEl.textContent = code;

      top.append(iconWrap, codeEl);

      const title = document.createElement("h3");
      title.className = "sigdei-kpi-name";
      title.textContent = fmt.getIndicatorDisplayName(ind);

      const val = document.createElement("div");
      const isMuted = ind.status === "SEM_DADOS" || ind.status === "NAO_CALCULAVEL" || ind.status === "BLOQUEADO";
      val.className = isMuted ? "sigdei-kpi-value is-muted" : "sigdei-kpi-value";
      val.textContent = fmt.formatIndicatorValue(ind);

      const desc = document.createElement("div");
      desc.className = "sigdei-kpi-meta";
      desc.textContent = meta.descricao || "";

      card.append(top, title, val, desc);
      grid.appendChild(card);
    });
  }

  function renderCharts(indicadores, evolutionsMap) {
    const container = byId("cross-charts");
    window.SIGDEI_CHART_ADAPTER.destroyAll();
    container.replaceChildren();

    indicadores.forEach((ind) => {
      const code = String(ind.codigo || "").toUpperCase();
      const displayName = fmt.getIndicatorDisplayName(ind);

      const box = document.createElement("article");
      box.className = "cross-chart-box";

      const head = document.createElement("div");
      head.className = "cross-chart-box-head";
      const h4 = document.createElement("h4");
      h4.textContent = displayName;
      const codeBadge = document.createElement("span");
      codeBadge.className = "sigdei-kpi-code";
      codeBadge.textContent = code;
      head.append(h4, codeBadge);

      const wrap = document.createElement("div");
      wrap.className = "cross-chart-canvas-wrap";
      const canvas = document.createElement("canvas");
      const cid = `cross-chart-${code}`;
      canvas.id = cid;
      canvas.setAttribute("aria-label", `Gráfico do indicador ${displayName}`);
      wrap.appendChild(canvas);

      const emptyMsg = document.createElement("p");
      emptyMsg.className = "cross-chart-empty";
      emptyMsg.hidden = true;

      box.append(head, wrap, emptyMsg);

      // Complemento numérico contextual para IC-02 e IC-03
      if (code === "IC-02" && ind.status === "OK") {
        const metaBox = document.createElement("div");
        metaBox.className = "cross-chart-meta";
        const vagasTxt = ind.numerador !== null && ind.numerador !== undefined
          ? fmt.formatNumber(ind.numerador)
          : "—";
        const creditoReais = ind.denominador !== null && ind.denominador !== undefined
          ? fmt.formatCurrency(Number(ind.denominador) * 100000)
          : "—";
        const l1 = document.createElement("div");
        l1.innerHTML = `Vagas consideradas: <strong>${vagasTxt}</strong>`;
        const l2 = document.createElement("div");
        l2.innerHTML = `Crédito considerado: <strong>${creditoReais}</strong>`;
        metaBox.append(l1, l2);
        box.appendChild(metaBox);
      } else if (code === "IC-03" && ind.status === "OK") {
        const metaBox = document.createElement("div");
        metaBox.className = "cross-chart-meta";
        const l1 = document.createElement("div");
        l1.innerHTML = `Empresas identificadas: <strong>${fmt.formatIndicatorValue(ind)}</strong>`;
        metaBox.appendChild(l1);
        box.appendChild(metaBox);
      }

      container.appendChild(box);

      const evoData = evolutionsMap && evolutionsMap[code];
      const hasTemporalSeries = Boolean(
        evoData && Array.isArray(evoData.serie) && evoData.serie.filter((s) => s.valor !== null && s.valor !== undefined).length >= 2
      );
      const seriesToUse = (code === "IC-02" || code === "IC-03") && hasTemporalSeries ? evoData : null;

      const res = charts.renderIndicatorChart(cid, ind, seriesToUse);
      if (!res.rendered) {
        wrap.hidden = true;
        emptyMsg.hidden = false;
        emptyMsg.textContent = res.reason;
      }
    });
  }

  function buildAccordionDetails(ind, inicio, fim) {
    const code = String(ind.codigo || "").toUpperCase();
    const meta = fmt.CROSS_INDICATOR_META[code] || {};
    const num = ind.numerador;
    const den = ind.denominador;
    const valFormatted = fmt.formatIndicatorValue(ind);
    const periodoStr = `${fmt.formatDateBr(inicio)} a ${fmt.formatDateBr(fim)}`;

    let summary = "";
    let dadosConsiderados = "";
    let memoriaCalculo = "";
    let observacao = "";

    if (code === "IC-01") {
      if (den && Number(den) > 0) {
        summary = `${fmt.formatNumber(num)} de ${fmt.formatNumber(den)} empresas receberam crédito.`;
        dadosConsiderados = `Empresas atendidas pelo SEBRAE Aqui: ${fmt.formatNumber(den)}. Empresas que receberam crédito posteriormente: ${fmt.formatNumber(num)}.`;
        memoriaCalculo = `(${fmt.formatNumber(num)} ÷ ${fmt.formatNumber(den)}) × 100 = ${valFormatted}`;
      } else {
        summary = "Sem empresas atendidas no SEBRAE Aqui no período para composição da taxa.";
        dadosConsiderados = "Nenhum registro elegível no período selecionado.";
        memoriaCalculo = "Não aplicável (denominador igual a zero).";
      }
    } else if (code === "IC-02") {
      if (den && Number(den) > 0) {
        const creditoTotal = Number(den) * 100000;
        summary = `${fmt.formatNumber(num)} ${fmt.formatUnit(Number(num), "vagas")} captadas e ${fmt.formatCurrency(creditoTotal)} em crédito liberado.`;
        dadosConsiderados = `Quantidade de vagas consideradas: ${fmt.formatNumber(num)}. Volume de crédito liberado considerado: ${fmt.formatCurrency(creditoTotal)}.`;
        memoriaCalculo = `${fmt.formatNumber(num)} ÷ (${fmt.formatNumber(creditoTotal)} ÷ 100.000) = ${fmt.formatNumber(ind.valor)}`;
      } else {
        summary = "Sem crédito liberado elegível no período para o cálculo proporcional.";
        dadosConsiderados = "Nenhum volume de crédito liberado no recorte analisado.";
        memoriaCalculo = "Não aplicável (sem volume de crédito no período).";
      }
      observacao = "O indicador representa uma associação temporal entre a liberação de crédito e a abertura posterior de vagas, não uma comprovação de causalidade.";
    } else if (code === "IC-03") {
      const qtd = Number(ind.valor || 0);
      summary = qtd > 0
        ? `${fmt.formatIndicatorValue(ind)} percorreram as três etapas da jornada.`
        : "Nenhuma empresa percorreu as três etapas completas no período.";
      dadosConsiderados = `Contagem de CNPJs distintos presentes em sequência cronológica: SEBRAE Aqui → Banco do Povo (crédito liberado) → PAT. Total identificado: ${fmt.formatIndicatorValue(ind)}.`;
      memoriaCalculo = `Contagem direta de CNPJs distintos que concluíram a sequência oficial no período = ${fmt.formatIndicatorValue(ind)}.`;
    } else if (code === "IC-04") {
      if (den && Number(den) > 0) {
        summary = `${fmt.formatNumber(num)} de ${fmt.formatNumber(den)} empresas foram atendidas por mais de um setor.`;
        dadosConsiderados = `Total de empresas consideradas: ${fmt.formatNumber(den)}. Empresas atendidas em dois ou mais setores: ${fmt.formatNumber(num)}.`;
        memoriaCalculo = `(${fmt.formatNumber(num)} ÷ ${fmt.formatNumber(den)}) × 100 = ${valFormatted}`;
      } else {
        summary = "Sem empresas registradas nos setores integrados no período.";
        dadosConsiderados = "Nenhum registro elegível no período selecionado.";
        memoriaCalculo = "Não aplicável (denominador igual a zero).";
      }
    } else {
      summary = meta.descricao || "";
      dadosConsiderados = num !== null && den !== null ? `${num} / ${den}` : "—";
      memoriaCalculo = valFormatted;
    }

    return {
      code,
      name: fmt.getIndicatorDisplayName(ind),
      description: meta.descricao || ind.nome || "",
      result: valFormatted,
      summary,
      dadosConsiderados,
      memoriaCalculo,
      origemDados: "SEBRAE Aqui, Banco do Povo e PAT",
      periodo: periodoStr,
      observacao,
      fonteTecnica: ind.fonte || "View oficial PostgreSQL",
    };
  }

  function renderAccordion(indicadores, inicio, fim) {
    const container = byId("cross-accordion");
    container.replaceChildren();

    indicadores.forEach((ind) => {
      const info = buildAccordionDetails(ind, inicio, fim);
      const item = document.createElement("div");
      item.className = "cross-acc-item";

      const trigger = document.createElement("button");
      trigger.type = "button";
      trigger.className = "cross-acc-trigger";
      const bodyId = `acc-body-${info.code}`;
      trigger.setAttribute("aria-expanded", "false");
      trigger.setAttribute("aria-controls", bodyId);

      const left = document.createElement("div");
      left.className = "cross-acc-left";

      const titleRow = document.createElement("div");
      titleRow.className = "cross-acc-title-row";
      const codeEl = document.createElement("span");
      codeEl.className = "cross-acc-code";
      codeEl.textContent = info.code;
      const nameEl = document.createElement("span");
      nameEl.className = "cross-acc-name";
      nameEl.textContent = info.name;
      titleRow.append(codeEl, nameEl);

      const summaryEl = document.createElement("span");
      summaryEl.className = "cross-acc-summary";
      summaryEl.textContent = info.summary;
      left.append(titleRow, summaryEl);

      const right = document.createElement("div");
      right.className = "cross-acc-right";
      const valEl = document.createElement("span");
      valEl.className = "cross-acc-value";
      valEl.textContent = info.result;

      const cta = document.createElement("span");
      cta.className = "cross-acc-cta";
      const ctaText = document.createElement("span");
      ctaText.textContent = "Ver cálculo";
      const chevron = fmt.createIconSvg("chevron", 16);
      chevron.classList.add("cross-acc-chevron");
      cta.append(ctaText, chevron);

      right.append(valEl, cta);
      trigger.append(left, right);

      const body = document.createElement("div");
      body.id = bodyId;
      body.className = "cross-acc-body";
      body.hidden = true;

      const grid = document.createElement("div");
      grid.className = "cross-acc-grid";

      const addBlock = (label, value, isFormula) => {
        const blk = document.createElement("div");
        blk.className = "cross-acc-block";
        const lbl = document.createElement("span");
        lbl.className = "cross-acc-block-label";
        lbl.textContent = label;
        const v = document.createElement("div");
        v.className = isFormula ? "cross-acc-block-value cross-acc-formula" : "cross-acc-block-value";
        v.textContent = value;
        blk.append(lbl, v);
        grid.appendChild(blk);
      };

      addBlock("Descrição do indicador", info.description, false);
      addBlock("Dados considerados", info.dadosConsiderados, false);
      addBlock("Memória de cálculo", info.memoriaCalculo, true);
      addBlock("Resultado", info.result, true);
      addBlock("Origem dos dados", info.origemDados, false);
      addBlock("Período de referência", info.periodo, false);

      body.appendChild(grid);

      if (info.observacao) {
        const note = document.createElement("div");
        note.className = "cross-acc-note";
        note.textContent = `Observação metodológica: ${info.observacao}`;
        body.appendChild(note);
      }

      const tech = document.createElement("div");
      tech.className = "cross-acc-tech";
      const techLbl = document.createElement("strong");
      techLbl.textContent = "Fonte técnica:";
      const techCode = document.createElement("code");
      techCode.textContent = info.fonteTecnica;
      tech.append(techLbl, techCode);
      body.appendChild(tech);

      trigger.addEventListener("click", () => {
        const isOpen = item.classList.toggle("is-open");
        body.hidden = !isOpen;
        trigger.setAttribute("aria-expanded", String(isOpen));
        ctaText.textContent = isOpen ? "Ocultar cálculo" : "Ver cálculo";
      });

      item.append(trigger, body);
      container.appendChild(item);
    });
  }

  function buildEventNode(ev) {
    const li = document.createElement("li");
    li.className = "trails-event";

    const sector = getSectorMeta(ev.setor_codigo, ev.setor_nome);

    const dot = document.createElement("span");
    dot.className = `trails-event-dot ${sector.cls}`;
    dot.setAttribute("aria-hidden", "true");

    const dateEl = document.createElement("span");
    dateEl.className = "trails-event-date";
    dateEl.textContent = fmt.formatDateBr(ev.data_atendimento);

    const sectorEl = document.createElement("span");
    sectorEl.className = `trails-event-sector ${sector.cls}`;
    sectorEl.textContent = sector.label;

    const typeEl = document.createElement("span");
    typeEl.className = "trails-event-type";
    typeEl.textContent = ev.tipo_atendimento || "Atendimento registrado";

    const outcomeEl = document.createElement("span");
    outcomeEl.className = `trails-outcome-badge ${getOutcomeClass(ev.desfecho)}`;
    outcomeEl.textContent = ev.desfecho || "—";

    li.append(dot, dateEl, sectorEl, typeEl, outcomeEl);
    return li;
  }

  function renderTrails(trailsData) {
    const tbody = byId("cross-trails-body");
    tbody.replaceChildren();
    const trilhas = trailsData.trilhas || [];
    if (!trilhas.length) {
      const tr = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = 3;
      td.className = "trails-empty";
      td.textContent = "Nenhuma empresa multissetorial registrada no período.";
      tr.appendChild(td);
      tbody.appendChild(tr);
      return;
    }

    const INITIAL_LIMIT = 3;

    trilhas.forEach((t) => {
      const tr = document.createElement("tr");

      const tdEmp = document.createElement("td");
      const empName = document.createElement("span");
      empName.className = "trails-company-name";
      empName.textContent = t.razao_social || "—";
      tdEmp.appendChild(empName);

      const tdSetores = document.createElement("td");
      const journey = document.createElement("div");
      journey.className = "trails-journey";
      const setores = Array.isArray(t.setores) ? t.setores : [];
      setores.forEach((secCode, idx) => {
        if (idx > 0) {
          const arrow = document.createElement("span");
          arrow.className = "trails-journey-arrow";
          arrow.setAttribute("aria-hidden", "true");
          arrow.textContent = "→";
          journey.appendChild(arrow);
        }
        const meta = getSectorMeta(secCode, secCode);
        const tag = document.createElement("span");
        tag.className = `trails-sector-tag ${meta.cls}`;
        tag.textContent = meta.label;
        journey.appendChild(tag);
      });
      tdSetores.appendChild(journey);

      const tdEventos = document.createElement("td");
      const eventos = (Array.isArray(t.eventos) ? t.eventos.slice() : []).sort((a, b) =>
        String(a.data_atendimento || "").localeCompare(String(b.data_atendimento || ""))
      );

      const timeline = document.createElement("ol");
      timeline.className = "trails-timeline";

      let expanded = false;
      const renderVisibleEvents = () => {
        timeline.replaceChildren();
        const slice = expanded ? eventos : eventos.slice(0, INITIAL_LIMIT);
        slice.forEach((ev) => timeline.appendChild(buildEventNode(ev)));
      };

      renderVisibleEvents();
      tdEventos.appendChild(timeline);

      if (eventos.length > INITIAL_LIMIT) {
        const remaining = eventos.length - INITIAL_LIMIT;
        const toggleBtn = document.createElement("button");
        toggleBtn.type = "button";
        toggleBtn.className = "trails-toggle-btn";
        toggleBtn.setAttribute("aria-expanded", "false");
        toggleBtn.textContent = `Ver histórico completo (+${remaining})`;
        toggleBtn.addEventListener("click", () => {
          expanded = !expanded;
          toggleBtn.setAttribute("aria-expanded", String(expanded));
          toggleBtn.textContent = expanded
            ? "Ocultar histórico completo"
            : `Ver histórico completo (+${remaining})`;
          renderVisibleEvents();
        });
        tdEventos.appendChild(toggleBtn);
      }

      tr.append(tdEmp, tdSetores, tdEventos);
      tbody.appendChild(tr);
    });
  }

  async function loadCrossData() {
    const inicio = byId("cross-start").value;
    const fim = byId("cross-end").value;
    if (!inicio || !fim) return;
    if (inicio > fim) {
      byId("cross-status").textContent = "A data inicial não pode ser posterior à final.";
      return;
    }

    if (abortCtrl) abortCtrl.abort();
    abortCtrl = new AbortController();
    byId("cross-status").textContent = "Atualizando indicadores...";

    try {
      const [crossData, trailsData, evoIc02, evoIc03] = await Promise.all([
        api.request(`/indicadores-cruzados/?data_inicio=${inicio}&data_fim=${fim}`, { signal: abortCtrl.signal }),
        api.request(`/indicadores-cruzados/IC-04/detalhamento/?data_inicio=${inicio}&data_fim=${fim}`, { signal: abortCtrl.signal }),
        api.request(`/indicadores/IC-02/evolucao/?data_inicio=${inicio}&data_fim=${fim}&granularidade=mensal`, { signal: abortCtrl.signal }).catch(() => null),
        api.request(`/indicadores/IC-03/evolucao/?data_inicio=${inicio}&data_fim=${fim}&granularidade=mensal`, { signal: abortCtrl.signal }).catch(() => null),
      ]);
      const indicadores = crossData.indicadores || [];
      renderCards(indicadores);
      renderCharts(indicadores, { "IC-02": evoIc02, "IC-03": evoIc03 });
      renderAccordion(indicadores, inicio, fim);
      renderTrails(trailsData);
      byId("cross-period-label").textContent = `${fmt.formatDateBr(inicio)} a ${fmt.formatDateBr(fim)}`;
      byId("cross-status").textContent = `Atualizado às ${new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`;
    } catch (err) {
      if (err.name === "AbortError") return;
      if (err.status === 403) {
        denyAccess();
        return;
      }
      byId("cross-status").textContent = err.message || "Falha ao consultar indicadores cruzados.";
    }
  }

  async function exportCrossPdf() {
    const inicio = byId("cross-start").value;
    const fim = byId("cross-end").value;
    const btn = byId("cross-export");
    const labelSpan = btn.querySelector("span");
    btn.disabled = true;
    if (labelSpan) labelSpan.textContent = "Gerando PDF...";
    try {
      const res = await api.apiFetch(`/relatorios/impacto-cruzado/pdf/?data_inicio=${inicio}&data_fim=${fim}`);
      if (!res.ok) throw new Error("Não foi possível gerar o PDF estratégico.");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const disp = res.headers.get("Content-Disposition") || "";
      const match = disp.match(/filename="([^"]+)"/);
      a.download = match ? match[1] : `SIGDEI_Desenvolvimento_Integrado_${inicio}_${fim}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      byId("cross-status").textContent = err.message || "Erro ao exportar PDF.";
    } finally {
      btn.disabled = false;
      if (labelSpan) labelSpan.textContent = "Exportar PDF";
    }
  }

  function init() {
    if (!["Secretário", "Gestor"].includes(user.nivel_acesso)) {
      denyAccess();
      return;
    }
    const now = new Date();
    byId("cross-start").value = isoDate(new Date(now.getFullYear(), 0, 1));
    byId("cross-end").value = isoDate(now);
    byId("cross-apply").addEventListener("click", loadCrossData);
    byId("cross-export").addEventListener("click", exportCrossPdf);
    loadCrossData();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
