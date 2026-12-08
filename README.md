# SIGDEI — Sistema de Gestão do Desenvolvimento Econômico

![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![Django](https://img.shields.io/badge/Django-092E20?style=for-the-badge&logo=django&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL_16-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![Ollama](https://img.shields.io/badge/Ollama-000000?style=for-the-badge&logo=ollama&logoColor=white)

## Sobre o projeto

O SIGDEI é uma plataforma de análise e gestão de processos desenvolvida para o Departamento de Desenvolvimento Econômico da Prefeitura Municipal de Iracemápolis/SP.

O projeto foi elaborado pela equipe GAFIA, no âmbito do Projeto Interdisciplinar IV do curso de Sistemas de Informação da Fundação Hermínio Ometto (FHO).

A solução propõe a modernização da gestão pública por meio da centralização de informações, digitalização dos atendimentos, integração entre setores, geração automática de indicadores e utilização de inteligência artificial como ferramenta de apoio à tomada de decisões.

## Problema identificado

A utilização de registros descentralizados e processos manuais dificulta a consolidação das informações, o acompanhamento dos atendimentos e a análise integrada dos resultados do Departamento de Desenvolvimento Econômico.

Entre os principais desafios identificados estão:

- Fragmentação das informações entre setores;
- Duplicidade de cadastros empresariais;
- Dificuldade de acompanhamento dos atendimentos;
- Consolidação manual de indicadores;
- Limitações na rastreabilidade das informações;
- Dificuldade de identificar relações entre ações de desenvolvimento econômico.

O SIGDEI busca atender a essas necessidades por meio de uma infraestrutura tecnológica integrada.

## Objetivos

### Objetivo geral

Desenvolver uma plataforma integrada de gestão e análise de informações para auxiliar o Departamento de Desenvolvimento Econômico na organização dos atendimentos e na tomada de decisões fundamentadas em dados.

### Objetivos específicos

- Centralizar o cadastro de empresas por CNPJ;
- Padronizar o registro de atendimentos;
- Integrar informações entre os setores;
- Automatizar o cálculo de indicadores;
- Disponibilizar dashboards gerenciais;
- Garantir controle de acesso e segregação das informações;
- Possibilitar o acompanhamento dos resultados das ações públicas;
- Utilizar inteligência artificial para facilitar a consulta aos indicadores;
- Melhorar a rastreabilidade e a qualidade das informações institucionais.

## Setores contemplados

| Setor | Finalidade | Integração operacional | Integração analítica |
|---|---|---|---|
| Banco do Povo | Crédito e financiamento empresarial | Sim | Sim |
| PAT | Intermediação de emprego e captação de vagas | Sim | Sim |
| SEBRAE Aqui | Orientação e desenvolvimento empresarial | Sim | Sim |
| PROCON | Proteção e defesa do consumidor | Sim | Não |

O PROCON participa exclusivamente da integração operacional, considerando a natureza distinta de suas atividades e a necessidade de proteção dos registros de reclamações.

## Principais funcionalidades

### Gestão de usuários

- Autenticação de usuários;
- Gerenciamento de perfis;
- Controle de acesso baseado em papéis;
- Segregação de informações por setor.

### Cadastro empresarial

- Cadastro centralizado de empresas;
- Identificação pelo CNPJ completo;
- Prevenção de duplicidade;
- Vinculação automática dos atendimentos;
- Consulta ao histórico autorizado.

### Gestão de atendimentos

- Registro individual e rastreável;
- Formulários dinâmicos por setor;
- Campos condicionais conforme o tipo de atendimento;
- Consulta por setor e período;
- Histórico empresarial integrado;
- Validação das regras de negócio.

### Acompanhamento do PAT

- Registro de captação de vagas;
- Registro de encaminhamentos;
- Orientação empresarial;
- Desfecho inicial automático;
- Preenchimentos parciais ou totais de vagas;
- Controle do saldo de vagas;
- Atualização manual dos desfechos;
- Reabertura autorizada de atendimentos;
- Histórico de alterações.

### Dashboards e indicadores

- Cálculo automático dos indicadores;
- Filtros por período e setor;
- Configuração dos indicadores exibidos;
- Gráficos e tabelas gerenciais;
- Guia de Indicadores;
- Detalhamento das fórmulas;
- Exportação de relatórios em PDF.

## Indicadores cruzados

O SIGDEI possibilita analisar a integração das ações realizadas pelo SEBRAE Aqui, Banco do Povo e PAT.

| Código | Indicador | Finalidade |
|---|---|---|
| IC-01 | Integração entre Setores | Identificar o percentual de empresas atendidas pelo SEBRAE que receberam crédito posteriormente. |
| IC-02 | Vagas captadas após concessão de crédito | Relacionar as vagas captadas posteriormente ao volume de crédito liberado. |
| IC-03 | Empresas com jornada completa | Identificar empresas que percorreram os três setores na sequência estabelecida. |
| IC-04 | Empresas atendidas em múltiplos setores | Identificar a proporção de empresas atendidas por dois ou mais setores. |

Os indicadores são calculados a partir de registros estruturados, utilizando regras de negócio e fontes oficiais de dados.

O IC-02 representa uma associação temporal entre crédito liberado e abertura posterior de vagas, não constituindo comprovação isolada de causalidade.

## Assistente GAFIA — Inteligência Artificial

O Assistente GAFIA permite que gestores e secretários consultem indicadores por meio de perguntas em linguagem natural.

Sua arquitetura prioriza o uso de modelos locais, preservando a independência em relação aos serviços externos de inteligência artificial.

### Modelos locais

| Modelo | Responsabilidade |
|---|---|
| Qwen 2.5 1.5B | Interpretação e direcionamento das consultas. |
| Llama 3.2 3B | Geração de respostas em linguagem natural. |
| Ollama | Ambiente de execução dos modelos locais. |

### Provedores externos opcionais

- Google Gemini;
- OpenAI;
- Anthropic.

A arquitetura permite a utilização opcional de provedores externos, mediante configuração de credenciais e autorização institucional.

### Fluxo de funcionamento

1. O usuário realiza uma pergunta em linguagem natural.
2. O sistema verifica suas permissões.
3. O modelo interpreta a solicitação.
4. O orquestrador seleciona uma ferramenta autorizada.
5. O backend consulta os indicadores oficiais no PostgreSQL.
6. Os resultados são encaminhados ao gerador de respostas.
7. O assistente apresenta uma resposta fundamentada nos dados.
8. As fontes utilizadas são disponibilizadas para rastreabilidade.

A inteligência artificial não é responsável pelo cálculo oficial dos indicadores. Sua função é interpretar as solicitações e apresentar os resultados calculados pelo sistema.

### Arquitetura da inteligência artificial

```mermaid
flowchart TD
    U["Usuário"] --> F["Frontend SIGDEI"]
    F --> API["Django REST Framework"]
    API --> P["Autenticação e autorização"]
    P --> AF["AssistantFacade"]
    AF --> OR["AssistantOrchestrator"]
    OR --> Q["Qwen — Interpretação"]
    Q --> OR
    OR --> T["Ferramentas autorizadas"]
    T --> IF["IndicatorFacade"]
    IF --> DB[("PostgreSQL 16")]
    DB --> IF
    IF --> T
    T --> OR
    OR --> G{"Gerador selecionado"}
    G --> L["Llama — Local"]
    G --> C["Provedor externo opcional"]
    L --> V["Validação da resposta"]
    C --> V
    V --> R["Resposta fundamentada e fontes"]
    R --> U
```

## Arquitetura do sistema

O SIGDEI utiliza uma arquitetura modular em camadas, separando a interface, os serviços de aplicação, as regras de negócio, a persistência e as integrações externas.

```mermaid
flowchart TB
    U["Usuários do Departamento"]
    F["Frontend — HTML, CSS e JavaScript"]
    API["API REST — Django REST Framework"]
    AUTH["Autenticação e autorização"]
    S["Serviços e regras de negócio"]
    I["Indicadores e relatórios"]
    IA["Assistente GAFIA"]
    DB[("PostgreSQL 16")]
    O["Ollama — Qwen e Llama"]
    C["APIs externas opcionais"]

    U --> F
    F --> API
    API --> AUTH
    AUTH --> S
    S --> DB
    API --> I
    I --> DB
    API --> IA
    IA --> I
    IA --> O
    IA -.-> C
```

A arquitetura prioriza a implantação On-Premises, permitindo a execução do sistema na infraestrutura institucional.

## Tecnologias utilizadas

| Tecnologia | Aplicação |
|---|---|
| Python | Desenvolvimento do backend e orquestração da IA. |
| Django | Estrutura principal da aplicação. |
| Django REST Framework | Desenvolvimento da API REST. |
| PostgreSQL 16 | Persistência e cálculo dos indicadores. |
| SQL | Consultas, views e agregação de dados. |
| HTML5 | Estrutura das interfaces. |
| CSS3 | Estilização e responsividade. |
| JavaScript | Interatividade e comunicação com a API. |
| JWT | Autenticação por tokens. |
| Ollama | Execução local dos modelos de IA. |
| Qwen | Interpretação das solicitações. |
| Llama | Geração textual das respostas. |
| Git | Controle de versão. |
| GitHub | Gerenciamento e colaboração no código-fonte. |

## Banco de dados

O PostgreSQL é utilizado como fonte central das informações e dos indicadores oficiais.

A modelagem contempla entidades relacionadas a:

- Usuários;
- Setores;
- Empresas;
- Atendimentos;
- Configuração de campos;
- Valores dos campos específicos;
- Preenchimentos de vagas;
- Histórico de desfechos;
- Indicadores;
- Configuração de painéis;
- Auditoria de consultas da inteligência artificial.

São considerados mecanismos de integridade, como:

- Chaves primárias e estrangeiras;
- Restrições de unicidade;
- Validação de domínios;
- Integridade referencial;
- Transações;
- Views SQL;
- Controle de concorrência;
- Migrations.

## Perfis de acesso

| Funcionalidade | Secretário | Gestor | Colaborador |
|---|---|---|---|
| Gerenciar usuários | Sim | Não | Não |
| Consultar atendimentos do próprio setor | Sim | Sim | Sim |
| Consultar atendimentos de todos os setores | Sim | Não | Não |
| Consultar indicadores setoriais | Todos os setores de fomento | Próprio setor | Próprio setor |
| Configurar indicadores | Conforme autorização | Próprio setor | Não |
| Consultar indicadores cruzados | Sim | Sim | Não |
| Utilizar o Assistente GAFIA | Sim | Sim | Não |
| Acompanhar atendimentos do PAT | Sim | Se vinculado ao PAT | Se vinculado ao PAT |

As informações do PROCON possuem restrições específicas de acesso.

## Padrões de projeto

A arquitetura e a prototipação do SIGDEI foram orientadas pela aplicação de padrões GoF e boas práticas de engenharia de software.

| Padrão | Aplicação |
|---|---|
| Adapter | Padronização da integração com diferentes provedores de IA. |
| Façade | Simplificação do acesso aos serviços e subsistemas. |
| Strategy | Separação das estratégias de cálculo e processamento. |
| Template Method | Padronização do fluxo de registro de atendimentos. |
| Factory Method | Proposta de criação dos processadores especializados. |
| Composite | Composição das regras de validação. |
| Observer | Proposta de notificação de alterações nos dados. |
| Decorator | Proposta de extensão de comportamentos e monitoramento. |

A arquitetura também é orientada pelos princípios SOLID:

- Single Responsibility Principle;
- Open/Closed Principle;
- Liskov Substitution Principle;
- Interface Segregation Principle;
- Dependency Inversion Principle.

## Segurança e proteção das informações

O SIGDEI foi projetado considerando:

- Autenticação e autorização;
- Controle de acesso baseado em perfis;
- Segregação de informações por setor;
- Validação das operações no backend;
- Proteção dos registros do PROCON;
- Rastreabilidade das alterações;
- Proteção de credenciais;
- Integridade das operações no banco de dados;
- Minimização das informações encaminhadas aos provedores externos de IA.

A utilização de serviços externos está condicionada à autorização institucional e às políticas aplicáveis de proteção de dados.

## Identidade visual

A interface foi desenvolvida considerando uma identidade institucional, com foco em legibilidade, organização, acessibilidade e experiência do usuário.

A paleta principal utiliza:

| Cor | Código | Aplicação |
|---|---|---|
| Azul institucional | #003580 | Títulos, botões e indicadores. |
| Cinza | #A8A8A8 | Composição dos gráficos. |
| Branco | #FFFFFF | Cards e superfícies. |
| Cinza claro | #F4F7FB | Fundo da aplicação. |

## Engenharia de Software

O projeto contempla a elaboração de artefatos de especificação, análise, modelagem e validação:

- Requisitos funcionais;
- Requisitos não funcionais;
- Regras de negócio;
- User Stories;
- Especificação de casos de uso;
- Diagramas de casos de uso;
- Diagramas de classes;
- Diagramas de sequência;
- Diagramas de atividades;
- Diagramas de estados;
- Diagrama de implantação;
- Diagrama de componentes;
- Modelo entidade-relacionamento;
- Modelagem BPMN;
- Matriz de rastreabilidade;
- Plano de testes.

## Gerência de Projetos

O desenvolvimento foi acompanhado por práticas de gerenciamento de projetos, contemplando:

- Termo de Abertura do Projeto (TAP);
- Estrutura Analítica do Projeto (EAP);
- Dicionário da EAP;
- Método do Diagrama de Precedência (PDM);
- Cronograma;
- Matriz RACI;
- Gerenciamento de riscos;
- Gerenciamento de custos;
- Análise de retorno sobre investimento (ROI);
- Diagrama de Ishikawa;
- Plano de ação 5W2H;
- Plano de comunicação;
- Controle integrado de mudanças;
- Minuta de Contrato e SLA;
- Termo de Aceite do Cliente;
- Encerramento do projeto.

## Objetivos de Desenvolvimento Sustentável

O SIGDEI está alinhado ao ODS 9 — Indústria, Inovação e Infraestrutura, estabelecido pela Organização das Nações Unidas.

O projeto contribui para esse objetivo por meio da modernização tecnológica da gestão pública, digitalização de processos, integração de informações e disponibilização de ferramentas de apoio ao desenvolvimento econômico.

## Pré-requisitos para execução

- Python em versão compatível com as dependências do projeto;
- PostgreSQL 16;
- Ollama;
- Git;
- Navegador web atualizado;
- Ambiente virtual Python;
- Recursos computacionais compatíveis com a execução dos modelos locais.

Os provedores externos de inteligência artificial são opcionais.

## Instalação e configuração

Clone o repositório:

```bash
git clone https://github.com/sofia-camargo/setor-publico-2.0.git
cd setor-publico-2.0
```

Crie um ambiente virtual Python:

```bash
python -m venv .venv
```

Ative o ambiente virtual no Windows:

```bash
.venv\Scripts\activate
```

No Linux:

```bash
source .venv/bin/activate
```

Instale as dependências conforme o arquivo de requisitos disponibilizado no repositório.

Configure o PostgreSQL e as variáveis de ambiente de acordo com as instruções de instalação do projeto.

Para disponibilizar os modelos locais, instale o Ollama e execute:

```bash
ollama pull qwen2.5:1.5b
ollama pull llama3.2:3b
```

No diretório que contém o arquivo `manage.py`, execute as migrations:

```bash
python manage.py migrate
```

Inicie o servidor de desenvolvimento:

```bash
python manage.py runserver
```

Acesse:

```text
http://127.0.0.1:8000
```

Os procedimentos específicos de carga inicial, criação de usuários, configuração das views e inicialização da aplicação deverão seguir a documentação técnica disponível no repositório.

## Testes e qualidade

A estratégia de qualidade do projeto contempla:

- Testes unitários;
- Testes funcionais;
- Testes de integração;
- Testes das regras de negócio;
- Testes de autorização;
- Validação matemática dos indicadores;
- Testes de regressão;
- Validação das respostas da inteligência artificial;
- Homologação com os usuários responsáveis.

Os resultados efetivos e as evidências deverão ser consultados nos relatórios de testes correspondentes.

## Equipe GAFIA

| Integrante |
|---|
| Sofia Camargo Nunes |
| Giovana Jacobucci |
| Kael Vicente Dipres |
| Kaio Eduardo Bueno de Camargo |
| Virna Karina Amaral Pereira |

## Instituição

**Fundação Hermínio Ometto — FHO**

Curso: Sistemas de Informação

Projeto Interdisciplinar IV — 2026

Beneficiário: Departamento de Desenvolvimento Econômico da Prefeitura Municipal de Iracemápolis/SP.

## Considerações finais

O SIGDEI representa uma proposta de modernização da gestão pública orientada por dados, integrando engenharia de software, banco de dados, inteligência artificial e gerenciamento de projetos.

A solução busca transformar registros operacionais em informações úteis para o planejamento, acompanhamento e avaliação das ações de desenvolvimento econômico.

---

**GAFIA — 2026**

Tecnologia, inovação e inteligência aplicadas à gestão pública.
