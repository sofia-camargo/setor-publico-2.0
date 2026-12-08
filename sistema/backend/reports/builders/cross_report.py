"""Builder concreto para Relatório Estratégico de Impacto Cruzado (RF33)."""

from __future__ import annotations

from datetime import datetime
from typing import Any

from .base import ReportDocumentModel


CROSS_DISPLAY_NAMES: dict[str, str] = {
    "IC-01": "Integração entre Setores",
    "IC-02": "Vagas captadas após concessão de crédito",
    "IC-03": "Empresas com jornada completa",
    "IC-04": "Empresas atendidas em múltiplos setores",
}


class CrossIndicatorsReportBuilder:
    """Constrói o relatório estratégico IC-01 a IC-04 + trilhas autorizadas (sem PROCON)."""

    @staticmethod
    def _display_name(ind: dict[str, Any]) -> str:
        code = str(ind.get("codigo") or "").upper()
        return CROSS_DISPLAY_NAMES.get(code, str(ind.get("nome") or code))

    def __init__(
        self,
        *,
        cross_data: dict[str, Any],
        trails_data: dict[str, Any] | None,
        generated_by: str,
        generated_at: datetime,
    ) -> None:
        self.cross_data = cross_data
        self.trails_data = trails_data or {}
        self.generated_by = generated_by
        self.generated_at = generated_at
        self._doc = ReportDocumentModel()

    def reset(self) -> None:
        self._doc = ReportDocumentModel()

    def build_header(self) -> None:
        self._doc.generated_at = self.generated_at
        self._doc.generated_by = self.generated_by

    def build_title(self) -> None:
        self._doc.title = "Desenvolvimento Econômico Integrado"
        self._doc.subtitle = "Resultados integrados e jornada das empresas — SEBRAE Aqui · Banco do Povo · PAT"

    def build_period(self) -> None:
        per = self.cross_data.get("periodo", {})
        self._doc.period_label = f"Período de referência: {per.get('inicio', '')} a {per.get('fim', '')}"

    def build_summary(self) -> None:
        self._doc.summary_cards = [
            {
                "codigo": ind["codigo"],
                "nome": self._display_name(ind),
                "valor": ind.get("valor"),
                "unidade": ind.get("unidade", ""),
                "status": ind.get("status", ""),
            }
            for ind in self.cross_data.get("indicadores", [])
        ]

    def build_indicators(self) -> None:
        self._doc.indicators = [
            {**ind, "nome": self._display_name(ind)}
            for ind in self.cross_data.get("indicadores", [])
        ]

    def build_charts(self) -> None:
        indicadores = self.cross_data.get("indicadores", [])
        pct_items = [i for i in indicadores if i.get("tipo_dado") == "porcentagem" and i.get("valor") is not None]
        if pct_items:
            self._doc.charts.append(
                {
                    "codigo": "IC-PCT",
                    "titulo": "Indicadores Percentuais de Impacto Cruzado (%)",
                    "tipo": "bar",
                    "unidade": "%",
                    "labels": [i["codigo"] for i in pct_items],
                    "values": [float(i["valor"]) for i in pct_items],
                }
            )

    def build_tables(self) -> None:
        rows = []
        for ind in self.cross_data.get("indicadores", []):
            val = ind.get("valor") if ind.get("valor") is not None else "—"
            num = ind.get("numerador") if ind.get("numerador") is not None else "—"
            den = ind.get("denominador") if ind.get("denominador") is not None else "—"
            rows.append(
                [
                    ind.get("codigo", ""),
                    self._display_name(ind),
                    f"{val} {ind.get('unidade', '')}".strip(),
                    f"Num: {num} | Den: {den}",
                    ind.get("status", ""),
                ]
            )
        self._doc.tables.append(
            {
                "titulo": "Detalhamento dos indicadores",
                "headers": ["Código", "Indicador", "Resultado", "Composição", "Situação"],
                "rows": rows,
            }
        )

        trilhas = self.trails_data.get("trilhas", [])
        if trilhas:
            trail_rows = [
                [
                    str(t.get("razao_social", "")),
                    " → ".join(t.get("setores", [])),
                    str(len(t.get("eventos", []))),
                ]
                for t in trilhas[:30]
            ]
            self._doc.tables.append(
                {
                    "titulo": "Trilhas Autorizadas de Empresas Multissetoriais",
                    "headers": ["Empresa", "Jornada entre setores", "Atendimentos no Período"],
                    "rows": trail_rows,
                }
            )

    def build_sources(self) -> None:
        self._doc.sources = ["vw_ind_fomento_eventos"]

    def build_footer(self) -> None:
        self._doc.footer_notes = [
            "IC-02 demonstra associação temporal (PT10 > BP08), não comprovação isolada de causalidade.",
            "Registros do PROCON são excluídos na origem (RN28 / RNF17).",
        ]

    def build(self) -> ReportDocumentModel:
        return self._doc
