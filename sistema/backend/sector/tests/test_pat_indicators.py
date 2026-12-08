"""Testes matemáticos dos indicadores PAT vigentes na quarta entrega."""

from __future__ import annotations

from datetime import date

from django.test import TestCase
from rest_framework.test import APIClient

from sector.factories import AttendanceProcessorFactory
from sector.models import CodigoSetor, DesfechoAtendimento, RamoAtividade
from sector.processors import AttendanceCommand
from users.models import NivelAcesso

from .helpers import auth_headers, create_user, ensure_seeded_sectors


class PATIndicatorsMathTests(TestCase):
    def setUp(self):
        self.setores = ensure_seeded_sectors()
        self.col_pat = create_user(
            matricula="IND-PAT-1",
            nome="Col PAT",
            nivel_acesso=NivelAcesso.COLABORADOR,
            setor=self.setores[CodigoSetor.PAT],
        )
        self.client = APIClient()
        self.proc = AttendanceProcessorFactory.create_for_sector(CodigoSetor.PAT)

    def _reg(self, cnpj, razao, ramo, data_atend, campos):
        self.proc.process(
            AttendanceCommand(
                user=self.col_pat,
                setor=self.setores[CodigoSetor.PAT],
                cnpj=cnpj,
                razao_social=razao,
                ramo_atividade=ramo,
                data_atendimento=data_atend,
                desfecho=DesfechoAtendimento.RESOLVIDO,
                campos_especificos=campos,
            )
        )

    def test_active_pat_indicator_calculations_and_pt_i5_limitation(self):
        # 2 captações na mesma empresa (3 + 2 = 5 vagas, 1 empresa parceira distinta).
        self._reg(
            "11222333000181",
            "Emp PAT 1",
            RamoAtividade.VAREJO_GERAL,
            date(2026, 4, 2),
            {
                "PT01": "Captação de vaga",
                "PT02": 3,
                "PT03": "5211-10",
                "PT04": "1–2 SM",
                "PT05": "Médio",
                "PT06": False,
                "PT10": "2026-04-02",
            },
        )
        self._reg(
            "11222333000181",
            None,
            None,
            date(2026, 4, 5),
            {
                "PT01": "Captação de vaga",
                "PT02": 2,
                "PT03": "4110-10",
                "PT04": "2–3 SM",
                "PT05": "Superior",
                "PT06": True,
                "PT10": "2026-04-05",
            },
        )
        self._reg(
            "00000000000191",
            "Emp Orientada",
            RamoAtividade.OUTROS,
            date(2026, 4, 6),
            {"PT01": "Orientação à empresa"},
        )
        # Uma vaga preenchida: PT11 sinaliza preenchimento; não se infere ligação a uma captação
        # distinta, por isso o indicador de tempo permanece não calculável sem PT10 no mesmo registro.
        self._reg(
            "11222333000181",
            None,
            None,
            date(2026, 4, 10),
            {
                "PT01": "Encaminhamento a vaga",
                "PT03": "5211-10",
                "PT07": 4,
                "PT11": "2026-04-10",
            },
        )
        self._reg(
            "11222333000181",
            None,
            None,
            date(2026, 4, 12),
            {
                "PT01": "Encaminhamento a vaga",
                "PT03": "5211-10",
                "PT07": 6,
            },
        )

        qs = "data_inicio=2026-04-01&data_fim=2026-04-30"
        headers = auth_headers(self.col_pat)
        self.assertEqual(self.client.get(f"/api/v1/indicadores/PT-I1/?{qs}", **headers).data["valor"], 5)
        self.assertEqual(self.client.get(f"/api/v1/indicadores/PT-I2/?{qs}", **headers).data["valor"], 1)
        self.assertEqual(self.client.get(f"/api/v1/indicadores/PT-I4/?{qs}", **headers).data["valor"], "20.00")
        self.assertEqual(
            self.client.get(f"/api/v1/indicadores/PT-I5/?{qs}", **headers).data["status"],
            "NAO_CALCULAVEL",
        )
        r6 = self.client.get(f"/api/v1/indicadores/PT-I6/?{qs}", **headers)
        self.assertEqual(r6.data["valor"], 5)
        self.assertEqual(r6.data["grupos"][0]["valor"], 3)
        self.assertEqual(self.client.get(f"/api/v1/indicadores/PT-I8/?{qs}", **headers).data["valor"], 1)
        r9 = self.client.get(f"/api/v1/indicadores/PT-I9/?{qs}", **headers)
        faixas = {g["categoria"]: g["valor"] for g in r9.data["grupos"]}
        self.assertEqual(faixas["1–2 SM"], "50.00")
        self.assertEqual(faixas["2–3 SM"], "50.00")
