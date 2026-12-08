"""Testes das regras operacionais vigentes do PAT na quarta entrega."""

from __future__ import annotations

from datetime import date, timedelta

from django.test import TestCase
from rest_framework.test import APIClient

from sector.models import CodigoSetor, DesfechoAtendimento, RamoAtividade
from users.models import NivelAcesso

from .helpers import auth_headers, create_user, ensure_seeded_sectors


class PATAttendanceTests(TestCase):
    def setUp(self):
        self.setores = ensure_seeded_sectors()
        self.col_pat = create_user(
            matricula="PAT-USR-1",
            nome="Atendente PAT",
            nivel_acesso=NivelAcesso.COLABORADOR,
            setor=self.setores[CodigoSetor.PAT],
        )
        self.client = APIClient()

    def _post(self, campos, desfecho=DesfechoAtendimento.RESOLVIDO):
        return self.client.post(
            "/api/v1/atendimentos/",
            {
                "empresa": {
                    "cnpj": "11222333000181",
                    "razao_social": "Indústria PAT Ltda",
                    "ramo_atividade": RamoAtividade.INDUSTRIA_PRODUCAO,
                },
                "data_atendimento": date.today().isoformat(),
                "desfecho": desfecho,
                "campos_especificos": campos,
            },
            format="json",
            **auth_headers(self.col_pat),
        )

    def test_captacao_encaminhamento_and_orientacao_rules(self):
        hoje = date.today()
        r_cap = self._post(
            {
                "PT01": "Captação de vaga",
                "PT02": 3,
                "PT03": "5211-10",
                "PT04": "1–2 SM",
                "PT05": "Médio",
                "PT06": False,
                "PT10": hoje.isoformat(),
            }
        )
        self.assertEqual(r_cap.status_code, 201)
        self.assertEqual(r_cap.data["atendimento"]["campos_especificos"]["PT06"], False)

        # A quarta entrega não coleta resultado nem motivo de encaminhamento.
        # PT08/PT09 não podem voltar a ser aceitos como campos ativos.
        r_retired = self._post(
            {
                "PT01": "Encaminhamento a vaga",
                "PT03": "5211-10",
                "PT07": 2,
                "PT08": "Não contratado",
                "PT09": "Perfil não aderente",
            }
        )
        self.assertEqual(r_retired.status_code, 400)
        self.assertTrue({"PT08", "PT09"}.intersection(r_retired.data.get("campos", {})))

        # PT11 continua sujeito à validação de data e não aceita datas futuras.
        r_future = self._post(
            {
                "PT01": "Encaminhamento a vaga",
                "PT03": "5211-10",
                "PT07": 1,
                "PT11": (hoje + timedelta(days=1)).isoformat(),
            }
        )
        self.assertEqual(r_future.status_code, 400)
        self.assertIn("PT11", r_future.data["campos"])

        # Orientação à empresa não aceita campos de vaga ou encaminhamento.
        r_ori = self._post(
            {
                "PT01": "Orientação à empresa",
                "PT02": 2,
            }
        )
        self.assertEqual(r_ori.status_code, 400)
        self.assertIn("PT02", r_ori.data["campos"])
