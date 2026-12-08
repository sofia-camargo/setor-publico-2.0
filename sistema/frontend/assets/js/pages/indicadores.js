(function () {
  "use strict";

  const api = window.SIGDEI_API;
  const fmt = window.SIGDEI_FORMATTERS;
  const guide = window.SIGDEI_INDICATOR_GUIDE;
  if (!api || !api.requireAuth()) return;

  const byId = (id) => document.getElementById(id);

  const SECTOR_META = {
    BP: { name: "Banco do Povo", icon: "currency" },
    PAT: { name: "PAT", icon: "briefcase" },
    SEBRAE: { name: "SEBRAE Aqui", icon: "building" },
    PROCON: { name: "PROCON", icon: "award" },
  };

  const TYPE_LABELS = {
    porcentagem: "Percentual",
    numero: "Numérico",
    tempo_dias: "Tempo (dias)",
    tempo_minutos: "Tempo (min)",
  };

  const state = {
    user: api.getUser(),
    configs: [],
    catalogAll: [],
    savedSnapshot: "",
    selectedSector: null,
    searchTerm: "",
    dragIndex: null,
    dirty: false,
  };

  function snapshotOf(list) {
    return JSON.stringify(list.map((c, idx) => ({ codigo: c.codigo, exibir: Boolean(c.exibir), ordem: idx + 1 })));
  }

  function updateDirtyState() {
    state.dirty = snapshotOf(state.configs) !== state.savedSnapshot;
    const badge = byId("cfg-unsaved-badge");
    if (badge) badge.hidden = !state.dirty;
  }

  function showMsg(msg, isError) {
    const box = byId("cfg-feedback");
    if (!msg) {
      box.hidden = true;
      box.textContent = "";
      box.className = "sigdei-alert";
      return;
    }
    box.hidden = false;
    box.textContent = msg;
    box.className = isError ? "sigdei-alert sigdei-alert-error" : "sigdei-alert sigdei-alert-success";
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function updateHeaderSummary() {
    const total = state.configs.length;
    const enabled = state.configs.filter((c) => Boolean(c.exibir)).length;
    const pct = total > 0 ? Math.round((enabled / total) * 100) : 0;

    const code = state.selectedSector || (state.user && (state.user.codigo_setor || state.user.setor_codigo)) || "";
    const meta = SECTOR_META[code] || { name: (state.user && state.user.nome_setor) || "Setor", icon: "chart" };

    const iconWrap = byId("cfg-sector-icon");
    if (iconWrap) {
      iconWrap.replaceChildren(fmt.createIconSvg(meta.icon, 22));
    }
    byId("cfg-sector-name").textContent = meta.name;
    byId("cfg-sector-count").textContent = `${enabled} de ${total} ${total === 1 ? "indicador habilitado" : "indicadores habilitados"}.`;

    const fill = byId("cfg-progress-fill");
    const bar = byId("cfg-progress-bar");
    if (fill) fill.style.width = `${pct}%`;
    if (bar) bar.setAttribute("aria-valuenow", String(pct));
  }

  function moveItem(fromIndex, toIndex) {
    if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0 || toIndex >= state.configs.length) return;
    const [moved] = state.configs.splice(fromIndex, 1);
    state.configs.splice(toIndex, 0, moved);
    renderConfigList();
    updateDirtyState();
  }

  function renderConfigList() {
    const list = byId("cfg-list");
    list.replaceChildren();
    updateHeaderSummary();

    if (!state.configs.length) {
      const li = document.createElement("li");
      li.style.color = "#64748B";
      li.textContent = "Nenhum indicador disponível para configuração neste setor.";
      list.appendChild(li);
      return;
    }

    state.configs.forEach((item, idx) => {
      const li = document.createElement("li");
      li.className = `cfg-item${item.exibir ? "" : " is-disabled-ind"}`;
      li.draggable = true;
      li.dataset.index = String(idx);

      // Drag-and-drop handlers
      li.addEventListener("dragstart", (e) => {
        state.dragIndex = idx;
        li.classList.add("is-dragging");
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/plain", String(idx));
        }
      });
      li.addEventListener("dragend", () => {
        state.dragIndex = null;
        li.classList.remove("is-dragging");
        list.querySelectorAll(".is-drag-over").forEach((el) => el.classList.remove("is-drag-over"));
      });
      li.addEventListener("dragover", (e) => {
        e.preventDefault();
        if (state.dragIndex !== null && state.dragIndex !== idx) {
          li.classList.add("is-drag-over");
        }
      });
      li.addEventListener("dragleave", () => {
        li.classList.remove("is-drag-over");
      });
      li.addEventListener("drop", (e) => {
        e.preventDefault();
        li.classList.remove("is-drag-over");
        if (state.dragIndex !== null && state.dragIndex !== idx) {
          moveItem(state.dragIndex, idx);
        }
      });

      const handle = document.createElement("span");
      handle.className = "cfg-drag-handle";
      handle.title = "Arraste para reordenar";
      handle.appendChild(fmt.createIconSvg("grip", 18));

      const info = document.createElement("div");
      info.className = "cfg-item-info";

      const nameEl = document.createElement("span");
      nameEl.className = "cfg-item-name";
      nameEl.textContent = fmt.getIndicatorDisplayName(item);

      const subEl = document.createElement("div");
      subEl.className = "cfg-item-sub";
      const codeSpan = document.createElement("span");
      codeSpan.textContent = `${item.codigo} · Posição ${idx + 1}`;
      subEl.appendChild(codeSpan);

      const typeLabel = TYPE_LABELS[item.tipo_dado] || item.unidade;
      if (typeLabel) {
        const typeTag = document.createElement("span");
        typeTag.className = "cfg-type-tag";
        typeTag.textContent = typeLabel;
        subEl.appendChild(typeTag);
      }

      info.append(nameEl, subEl);

      // Accessible toggle switch
      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "cfg-switch";
      toggle.setAttribute("role", "switch");
      toggle.setAttribute("aria-checked", String(Boolean(item.exibir)));
      toggle.setAttribute("aria-label", `${item.exibir ? "Desabilitar" : "Habilitar"} ${fmt.getIndicatorDisplayName(item)}`);
      const thumb = document.createElement("span");
      thumb.className = "cfg-switch-thumb";
      toggle.appendChild(thumb);
      toggle.addEventListener("click", () => {
        item.exibir = !item.exibir;
        renderConfigList();
        updateDirtyState();
      });

      // Accessible up/down buttons
      const controls = document.createElement("div");
      controls.className = "cfg-order-controls";

      const btnUp = document.createElement("button");
      btnUp.type = "button";
      btnUp.className = "cfg-order-btn";
      btnUp.textContent = "↑";
      btnUp.disabled = idx === 0;
      btnUp.title = "Mover para cima";
      btnUp.setAttribute("aria-label", `Mover ${fmt.getIndicatorDisplayName(item)} para cima`);
      btnUp.addEventListener("click", () => moveItem(idx, idx - 1));

      const btnDown = document.createElement("button");
      btnDown.type = "button";
      btnDown.className = "cfg-order-btn";
      btnDown.textContent = "↓";
      btnDown.disabled = idx === state.configs.length - 1;
      btnDown.title = "Mover para baixo";
      btnDown.setAttribute("aria-label", `Mover ${fmt.getIndicatorDisplayName(item)} para baixo`);
      btnDown.addEventListener("click", () => moveItem(idx, idx + 1));

      controls.append(btnUp, btnDown);
      li.append(handle, info, toggle, controls);
      list.appendChild(li);
    });
  }

  function renderGuideCards() {
    const container = byId("indicadores-container");
    const countBadge = byId("guide-count-badge");
    container.replaceChildren();

    const userSector = state.selectedSector || (state.user && (state.user.codigo_setor || state.user.setor_codigo)) || "";

    if (userSector === "PROCON") {
      if (countBadge) countBadge.textContent = "0 indicadores disponíveis";
      const p = document.createElement("p");
      p.style.color = "#64748B";
      p.textContent = "O PROCON não possui indicadores setoriais próprios.";
      container.appendChild(p);
      return;
    }

    const sectorItems = state.catalogAll.filter((ind) => {
      if (guide && guide.isHidden(ind.codigo)) return false;
      if (userSector && ind.codigo_setor !== userSector) return false;
      return Boolean(ind.codigo_setor);
    });

    if (countBadge) {
      const total = sectorItems.length;
      countBadge.textContent = `${total} ${total === 1 ? "indicador disponível" : "indicadores disponíveis"}`;
    }

    const term = String(state.searchTerm || "").trim().toLowerCase();
    const filtered = term
      ? sectorItems.filter((ind) => {
          const name = fmt.getIndicatorDisplayName(ind).toLowerCase();
          const code = String(ind.codigo || "").toLowerCase();
          return name.includes(term) || code.includes(term);
        })
      : sectorItems;

    if (!filtered.length) {
      const p = document.createElement("p");
      p.style.color = "#64748B";
      p.textContent = term
        ? "Nenhum indicador encontrado para a pesquisa informada."
        : "Nenhum indicador autorizado disponível para este setor.";
      container.appendChild(p);
      return;
    }

    filtered.forEach((ind) => {
      const g = (guide && guide.getGuide(ind.codigo)) || {
        resumo: ind.formula_descricao || "",
        metodologia: ind.formula_descricao || "",
        formula: ind.formula_descricao || "",
        interpretacao: "Acompanha o desempenho do indicador no período selecionado.",
        exemplo: "",
      };

      const card = document.createElement("article");
      card.className = "guide-card";

      const top = document.createElement("div");
      top.className = "guide-card-top";

      const iconWrap = document.createElement("span");
      iconWrap.className = "guide-card-icon";
      iconWrap.appendChild(fmt.createIconSvg(fmt.iconForIndicator(ind), 20));

      const code = document.createElement("span");
      code.className = "guide-card-code";
      code.textContent = ind.codigo;

      top.append(iconWrap, code);

      const title = document.createElement("h3");
      title.className = "guide-card-title";
      title.textContent = fmt.getIndicatorDisplayName(ind);

      const meta = document.createElement("div");
      meta.className = "guide-card-meta";
      meta.textContent = guide ? guide.typeAndUnitLabel(ind) : (ind.unidade || "");

      const summary = document.createElement("p");
      summary.className = "guide-card-summary";
      summary.textContent = g.resumo;

      const toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = "guide-toggle-btn";
      const detailsId = `guide-details-${ind.codigo}`;
      toggleBtn.setAttribute("aria-expanded", "false");
      toggleBtn.setAttribute("aria-controls", detailsId);

      const toggleLabel = document.createElement("span");
      toggleLabel.textContent = "Entenda o cálculo";
      const chevron = fmt.createIconSvg("chevron", 16);
      chevron.classList.add("guide-toggle-chevron");
      toggleBtn.append(toggleLabel, chevron);

      const details = document.createElement("div");
      details.id = detailsId;
      details.className = "guide-details";
      details.hidden = true;

      const addBlock = (label, text, isFormula) => {
        if (!text) return;
        const blk = document.createElement("div");
        blk.className = "guide-detail-block";
        const lbl = document.createElement("span");
        lbl.className = "guide-detail-label";
        lbl.textContent = label;
        const body = document.createElement(isFormula ? "div" : "p");
        body.className = isFormula ? "guide-formula-box" : "guide-detail-text";
        body.textContent = text;
        blk.append(lbl, body);
        details.appendChild(blk);
      };

      addBlock("Metodologia de cálculo", g.metodologia, false);
      addBlock("Fórmula simplificada", g.formula, true);
      addBlock("Como interpretar o resultado", g.interpretacao, false);

      if (g.exemplo) {
        const exBox = document.createElement("div");
        exBox.className = "guide-example-box";
        const exTag = document.createElement("span");
        exTag.className = "guide-example-tag";
        exTag.textContent = "Exemplo ilustrativo (dados fictícios)";
        const exText = document.createElement("div");
        exText.textContent = g.exemplo;
        exBox.append(exTag, exText);
        details.appendChild(exBox);
      }

      toggleBtn.addEventListener("click", () => {
        const isOpen = card.classList.toggle("is-open");
        details.hidden = !isOpen;
        toggleBtn.setAttribute("aria-expanded", String(isOpen));
        toggleLabel.textContent = isOpen ? "Ocultar cálculo" : "Entenda o cálculo";
      });

      card.append(top, title, meta, summary, toggleBtn, details);
      container.appendChild(card);
    });
  }

  async function loadConfigForSector(sectorCode) {
    showMsg("", false);
    const q = sectorCode ? `?setor=${encodeURIComponent(sectorCode)}` : "";
    const data = await api.request(`/indicadores/configuracao/${q}`);
    state.configs = (data.configuracoes || []).map((c) => ({ ...c }));
    state.savedSnapshot = snapshotOf(state.configs);
    renderConfigList();
    updateDirtyState();
  }

  async function persistCurrentConfig(successMessage) {
    showMsg("", false);
    const btnSave = byId("btn-save-cfg");
    const btnRestore = byId("btn-restore-cfg");
    btnSave.disabled = true;
    btnRestore.disabled = true;
    btnSave.textContent = "Salvando...";
    try {
      const q = state.selectedSector ? `?setor=${encodeURIComponent(state.selectedSector)}` : "";
      const payload = {
        indicadores: state.configs.map((item, idx) => ({
          codigo: item.codigo,
          exibir: Boolean(item.exibir),
          ordem: idx + 1,
        })),
      };
      const updated = await api.request(`/indicadores/configuracao/${q}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      state.configs = (updated.configuracoes || []).map((c) => ({ ...c }));
      state.savedSnapshot = snapshotOf(state.configs);
      renderConfigList();
      updateDirtyState();
      showMsg(successMessage || "Configurações de indicadores salvas com sucesso.", false);
    } catch (err) {
      showMsg(err.message || "Falha ao salvar configurações.", true);
    } finally {
      btnSave.disabled = false;
      btnRestore.disabled = false;
      btnSave.textContent = "Salvar configurações";
    }
  }

  async function restoreDefaultConfig() {
    state.configs = state.configs
      .slice()
      .sort((a, b) => String(a.codigo || "").localeCompare(String(b.codigo || ""), "pt-BR", { numeric: true }))
      .map((item, idx) => ({ ...item, exibir: true, ordem: idx + 1 }));
    renderConfigList();
    await persistCurrentConfig("Configuração padrão restaurada e salva com sucesso.");
  }

  async function init() {
    const freshUser = await api.request("/usuarios/me/").catch(() => state.user);
    state.user = freshUser;

    const searchInput = byId("guide-search-input");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        state.searchTerm = e.target.value;
        renderGuideCards();
      });
    }

    try {
      const cat = await api.request("/indicadores/catalogo/");
      state.catalogAll = Array.isArray(cat) ? cat : (cat.results || []);
    } catch (err) {
      showMsg(err.message || "Erro ao carregar catálogo.", true);
    }

    const userSectorCode = freshUser.codigo_setor || freshUser.setor_codigo;
    const canConfigure = ["Secretário", "Gestor"].includes(freshUser.nivel_acesso) &&
      (freshUser.nivel_acesso === "Secretário" || userSectorCode !== "PROCON");
    if (canConfigure) {
      byId("config-panel").hidden = false;
      if (freshUser.nivel_acesso === "Secretário") {
        byId("cfg-sector-wrap").hidden = false;
        const setores = await api.request("/setores/");
        const sel = byId("cfg-sector-select");
        sel.replaceChildren();
        setores.filter((s) => s.possui_indicadores_proprios).forEach((s) => {
          const meta = SECTOR_META[s.codigo];
          sel.appendChild(new Option(meta ? meta.name : s.nome, s.codigo));
        });
        state.selectedSector = sel.value;
        sel.addEventListener("change", async () => {
          state.selectedSector = sel.value;
          await loadConfigForSector(state.selectedSector);
          renderGuideCards();
        });
      } else {
        state.selectedSector = userSectorCode;
      }
      await loadConfigForSector(state.selectedSector);
      byId("btn-save-cfg").addEventListener("click", () => persistCurrentConfig());
      byId("btn-restore-cfg").addEventListener("click", restoreDefaultConfig);
    } else {
      state.selectedSector = userSectorCode;
    }

    renderGuideCards();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
