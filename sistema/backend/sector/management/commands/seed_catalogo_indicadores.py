"""Popula de forma idempotente o catálogo vigente de indicadores (quarta entrega)."""

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from sector.domain.catalog_definitions import OFFICIAL_INDICATORS
from sector.models import Indicador, Sector


# PT-I3 e PT-I7 foram descontinuados pela quarta entrega. A lista base é mantida
# para não apagar referências históricas, mas nunca deve reativá-los via seed.
REMOVED_PAT_INDICATORS = {"PT-I3", "PT-I7"}


class Command(BaseCommand):
    help = "Popula o catálogo vigente de indicadores (28 ativos; exclui PT-I3 e PT-I7)."

    def handle(self, *args, **options):
        sectors_by_code = {s.codigo: s for s in Sector.objects.all()}
        needed_sectors = {item["setor"] for item in OFFICIAL_INDICATORS if item["setor"] is not None}
        missing = sorted(needed_sectors - set(sectors_by_code.keys()))
        if missing:
            raise CommandError(
                f"Setores ausentes ({', '.join(missing)}). Execute 'seed_setores' antes de 'seed_catalogo_indicadores'."
            )

        active_specs = [
            item for item in OFFICIAL_INDICATORS if item["codigo"] not in REMOVED_PAT_INDICATORS
        ]
        created_count = 0
        updated_count = 0
        official_codes = {item["codigo"] for item in active_specs}

        with transaction.atomic():
            for spec in active_specs:
                sector = sectors_by_code[spec["setor"]] if spec["setor"] else None
                defaults = {
                    "nome": spec["nome"],
                    "id_setor": sector,
                    "escopo": spec["escopo"],
                    "tipo_dado": spec["tipo_dado"],
                    "unidade": spec["unidade"],
                    "formula_descricao": spec["formula_descricao"],
                    "view_origem": spec["view_origem"],
                    "ativo": True,
                }
                indicador, created = Indicador.objects.get_or_create(
                    codigo=spec["codigo"],
                    defaults={**defaults, "view_implementada": False},
                )
                if created:
                    created_count += 1
                else:
                    changed = False
                    for attr, value in defaults.items():
                        if getattr(indicador, attr) != value:
                            setattr(indicador, attr, value)
                            changed = True
                    if changed:
                        indicador.save()
                        updated_count += 1

            # Desativar, sem excluir, preserva histórico e referências existentes.
            deactivated_count = (
                Indicador.objects.exclude(codigo__in=official_codes)
                .filter(ativo=True)
                .update(ativo=False)
            )

        self.stdout.write(
            self.style.SUCCESS(
                f"seed_catalogo_indicadores concluído: {created_count} criados, "
                f"{updated_count} atualizados, {deactivated_count} obsoletos inativados."
            )
        )
