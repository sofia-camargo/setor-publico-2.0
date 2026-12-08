# Dicionário e Análise dos Campos Setoriais — SIGDEI (Parte 4)

Este documento registra os campos operacionais vigentes dos quatro setores (`BP`, `PAT`, `SEBRAE`, `PROCON`), sua origem, armazenamento no PostgreSQL e análises de conformidade.

## PAT — campos vigentes na quarta entrega

O formulário PAT contém `PT01`–`PT07` e `PT10`–`PT11`. `PT08` (resultado do encaminhamento) e `PT09` (motivo da não contratação) foram retirados da estrutura vigente e não devem ser ativados por seeds, testes ou dados de demonstração.

- `PT01`: Tipo de atendimento (Captação de vaga, Encaminhamento a vaga, Orientação à empresa).
- `PT02`: Número de vagas captadas; obrigatório em captação.
- `PT03`: Ocupação CBO; aplicável a captação e encaminhamento.
- `PT04`: Faixa salarial; aplicável a captação.
- `PT05`: Escolaridade exigida; aplicável a captação.
- `PT06`: Exigência de experiência; aplicável a captação.
- `PT07`: Número de encaminhamentos; aplicável a encaminhamento.
- `PT10`: Data de abertura da vaga; aplicável a captação.
- `PT11`: Data de preenchimento da vaga; se informado, não pode ser futura. Sem associação explícita com a captação, não se presume o tempo de preenchimento.

`PT-I3` (taxa de aproveitamento) e `PT-I7` (motivos de não contratação) também foram retirados do catálogo vigente. Não reativá-los em códigos, seeds, vínculos de painel ou demonstração.
