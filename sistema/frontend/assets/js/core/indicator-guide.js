(function (global) {
  "use strict";

  // Conteúdo explicativo do Guia de Indicadores.
  // Fórmulas extraídas da especificação oficial (sector/domain/catalog_definitions.py).
  // Exemplos são fictícios e servem apenas para fins didáticos.
  const GUIDE = {
    // ---------------- Banco do Povo ----------------
    "BP-I1": {
      resumo: "Mede o total, em reais, de crédito efetivamente liberado às empresas no período.",
      metodologia: "Soma o valor aprovado de todas as operações cuja etapa está registrada como 'Liberada' dentro do período filtrado.",
      formula: "Volume = Σ valor aprovado das operações liberadas",
      interpretacao: "Quanto maior o valor, maior o volume de recursos injetados na economia local por meio do Banco do Povo.",
      exemplo: "3 operações liberadas de R$ 10.000,00, R$ 15.000,00 e R$ 20.000,00 → R$ 10.000 + R$ 15.000 + R$ 20.000 = R$ 45.000,00.",
    },
    "BP-I2": {
      resumo: "Indica o valor médio de crédito liberado por operação.",
      metodologia: "Divide o volume total de crédito liberado (BP-I1) pela quantidade de operações liberadas no período.",
      formula: "Ticket médio = Volume liberado ÷ Nº de operações liberadas",
      interpretacao: "Ajuda a entender o porte típico das operações: valores maiores indicam financiamentos de maior porte.",
      exemplo: "R$ 45.000,00 liberados em 3 operações → R$ 45.000 ÷ 3 = R$ 15.000,00 por operação.",
    },
    "BP-I3": {
      resumo: "Mostra o percentual de propostas protocoladas que chegaram à liberação do crédito.",
      metodologia: "Divide o número de operações liberadas pelo número de propostas protocoladas no período e multiplica por 100.",
      formula: "Conversão (%) = (Operações liberadas ÷ Propostas protocoladas) × 100",
      interpretacao: "Percentuais altos indicam que a maior parte das propostas avança até a liberação; percentuais baixos podem sinalizar barreiras no processo.",
      exemplo: "10 propostas protocoladas e 6 liberadas → (6 ÷ 10) × 100 = 60%.",
    },
    "BP-I4": {
      resumo: "Mede quantos dias, em média, uma proposta leva desde o protocolo até a decisão.",
      metodologia: "Calcula a diferença em dias entre a data da decisão e a data do protocolo de cada proposta decidida e obtém a média.",
      formula: "Tempo médio = Média (Data da decisão − Data do protocolo)",
      interpretacao: "Valores menores indicam maior agilidade na análise das propostas.",
      exemplo: "3 propostas decididas em 5, 7 e 9 dias → (5 + 7 + 9) ÷ 3 = 7 dias.",
    },
    "BP-I5": {
      resumo: "Mede o tempo médio entre o protocolo da proposta e a efetiva liberação do crédito.",
      metodologia: "Calcula a diferença em dias entre a data da liberação e a data do protocolo de cada operação liberada e obtém a média.",
      formula: "Tempo médio = Média (Data da liberação − Data do protocolo)",
      interpretacao: "Representa o tempo total que o empreendedor aguarda até receber o recurso; quanto menor, melhor.",
      exemplo: "3 operações liberadas em 10, 14 e 18 dias → (10 + 14 + 18) ÷ 3 = 14 dias.",
    },
    "BP-I6": {
      resumo: "Mostra a participação de cada motivo nos indeferimentos de crédito.",
      metodologia: "Para cada motivo de indeferimento, divide a quantidade de propostas indeferidas por aquele motivo pelo total de indeferimentos e multiplica por 100.",
      formula: "Participação (%) = (Indeferidas pelo motivo ÷ Total indeferido) × 100",
      interpretacao: "Revela os principais obstáculos ao crédito e orienta ações de apoio ao empreendedor.",
      exemplo: "8 propostas indeferidas, 2 por restrição cadastral → (2 ÷ 8) × 100 = 25%.",
    },
    "BP-I7": {
      resumo: "Mostra como as operações se distribuem entre as finalidades do crédito.",
      metodologia: "Para cada finalidade (capital de giro, investimento fixo ou misto), divide a quantidade de operações pelo total do período e multiplica por 100.",
      formula: "Participação (%) = (Operações da finalidade ÷ Total de operações) × 100",
      interpretacao: "Indica para que os empreendedores mais buscam crédito.",
      exemplo: "20 operações, 12 para capital de giro → (12 ÷ 20) × 100 = 60%.",
    },
    "BP-I8": {
      resumo: "Relaciona as ocupações declaradas pelas empresas com o volume de crédito liberado.",
      metodologia: "Soma as ocupações declaradas nas operações liberadas e divide pelo volume liberado expresso em blocos de R$ 100 mil.",
      formula: "Ocupações por R$ 100 mil = Σ ocupações declaradas ÷ (Volume liberado ÷ 100.000)",
      interpretacao: "Valores maiores indicam mais postos de trabalho associados a cada R$ 100 mil liberados.",
      exemplo: "12 ocupações declaradas e R$ 300.000,00 liberados → 12 ÷ (300.000 ÷ 100.000) = 12 ÷ 3 = 4 ocupações por R$ 100 mil.",
    },
    "BP-I9": {
      resumo: "Mostra o volume de crédito liberado em cada ramo de atividade econômica.",
      metodologia: "Soma o valor aprovado das operações liberadas, agrupando pelo ramo de atividade cadastrado da empresa.",
      formula: "Crédito do ramo = Σ valor aprovado das operações liberadas do ramo",
      interpretacao: "Identifica os segmentos da economia local que mais recebem crédito.",
      exemplo: "Alimentos e bebidas: R$ 20.000 + R$ 30.000 = R$ 50.000,00; Varejo em geral: R$ 30.000,00.",
    },

    // ---------------- PAT ----------------
    "PT-I1": {
      resumo: "Mede o número total de vagas de emprego captadas junto às empresas no período.",
      metodologia: "Soma a quantidade de vagas informada em cada atendimento de captação de vaga registrado no período.",
      formula: "Vagas captadas = Σ número de vagas das captações",
      interpretacao: "Indica a capacidade do PAT de mobilizar oportunidades de emprego no município.",
      exemplo: "3 captações com 2, 5 e 3 vagas → 2 + 5 + 3 = 10 vagas.",
    },
    "PT-I2": {
      resumo: "Mede a quantidade de contratações efetivadas a partir dos encaminhamentos do PAT.",
      metodologia: "Conta os registros de encaminhamento cujo resultado foi 'Contratado' no período.",
      formula: "Vagas preenchidas = Contagem de encaminhamentos com resultado 'Contratado'",
      interpretacao: "Representa o resultado concreto do PAT em termos de inserção no mercado de trabalho.",
      exemplo: "No período, 4 encaminhamentos tiveram resultado 'Contratado' → 4 contratações.",
    },
    "PT-I4": {
      resumo: "Mostra o percentual das vagas captadas que foram efetivamente preenchidas.",
      metodologia: "Divide as vagas preenchidas (PT-I2) pelas vagas captadas (PT-I1) e multiplica por 100.",
      formula: "Preenchimento (%) = (Vagas preenchidas ÷ Vagas captadas) × 100",
      interpretacao: "Percentuais altos indicam boa correspondência entre vagas ofertadas e candidatos encaminhados.",
      exemplo: "10 vagas captadas e 4 preenchidas → (4 ÷ 10) × 100 = 40%.",
    },
    "PT-I5": {
      resumo: "Mede quantos dias, em média, uma vaga leva para ser preenchida.",
      metodologia: "Calcula a diferença em dias entre a data de preenchimento e a data de abertura de cada vaga preenchida e obtém a média.",
      formula: "Tempo médio = Média (Data de preenchimento − Data de abertura)",
      interpretacao: "Valores menores indicam maior agilidade na intermediação de mão de obra.",
      exemplo: "3 vagas preenchidas em 12, 18 e 30 dias → (12 + 18 + 30) ÷ 3 = 20 dias.",
    },
    "PT-I6": {
      resumo: "Classifica as ocupações profissionais com maior número de vagas captadas.",
      metodologia: "Soma as vagas captadas agrupando pela ocupação CBO informada e ordena da maior para a menor.",
      formula: "Vagas da ocupação = Σ vagas captadas com aquela ocupação CBO",
      interpretacao: "Revela as profissões mais demandadas pelas empresas e orienta ações de qualificação.",
      exemplo: "Vendedor de comércio varejista: 5 + 3 = 8 vagas; Auxiliar nos serviços de alimentação: 5 vagas.",
    },
    "PT-I8": {
      resumo: "Mede quantas empresas diferentes captaram vagas no PAT no período.",
      metodologia: "Conta os CNPJs distintos que registraram ao menos uma captação de vaga no período.",
      formula: "Empresas parceiras = Contagem de CNPJs distintos com captação",
      interpretacao: "Indica a amplitude da rede de empresas que utilizam o PAT.",
      exemplo: "5 captações realizadas por 3 empresas diferentes → 3 empresas parceiras.",
    },
    "PT-I9": {
      resumo: "Mostra a distribuição das vagas captadas por faixa salarial.",
      metodologia: "Para cada faixa salarial, divide o número de captações naquela faixa pelo total de captações e multiplica por 100.",
      formula: "Participação (%) = (Captações da faixa ÷ Total de captações) × 100",
      interpretacao: "Indica o perfil de remuneração das oportunidades ofertadas no município.",
      exemplo: "10 captações, 4 na faixa de 1–2 salários mínimos → (4 ÷ 10) × 100 = 40%.",
    },

    // ---------------- SEBRAE Aqui ----------------
    "SB-I1": {
      resumo: "Mede o número total de atendimentos realizados pelo SEBRAE Aqui no período.",
      metodologia: "Conta todos os atendimentos registrados no SEBRAE Aqui dentro do período filtrado.",
      formula: "Atendimentos = Contagem de atendimentos do SEBRAE Aqui",
      interpretacao: "Indica o volume de demanda e a capacidade de atendimento do setor.",
      exemplo: "No mês foram registrados 25 atendimentos → 25 atendimentos.",
    },
    "SB-I2": {
      resumo: "Mede quantos Microempreendedores Individuais (MEI) foram formalizados no período.",
      metodologia: "Conta os atendimentos em que foi registrada a formalização de MEI.",
      formula: "MEIs formalizados = Contagem de atendimentos com formalização de MEI",
      interpretacao: "Indica a contribuição do SEBRAE Aqui para a formalização de pequenos negócios.",
      exemplo: "6 atendimentos registraram formalização de MEI → 6 MEIs.",
    },
    "SB-I3": {
      resumo: "Mostra o percentual de orientações sobre formalização que resultaram na abertura de MEI.",
      metodologia: "Divide os MEIs formalizados (SB-I2) pelo número de atendimentos com tema 'Formalização' e multiplica por 100.",
      formula: "Conversão (%) = (MEIs formalizados ÷ Orientações sobre formalização) × 100",
      interpretacao: "Percentuais altos indicam que as orientações se convertem efetivamente em formalização.",
      exemplo: "8 orientações sobre formalização e 6 MEIs formalizados → (6 ÷ 8) × 100 = 75%.",
    },
    "SB-I4": {
      resumo: "Mede a carga horária total de capacitação ofertada em cursos e oficinas.",
      metodologia: "Soma a carga horária, em minutos, registrada nos cursos e oficinas realizados no período.",
      formula: "Carga total (min) = Σ carga horária dos cursos e oficinas",
      interpretacao: "Indica o esforço de qualificação empreendedora oferecido ao município.",
      exemplo: "2 cursos de 240 e 180 minutos → 240 + 180 = 420 minutos (7 horas).",
    },
    "SB-I5": {
      resumo: "Mede o número total de participantes em cursos, palestras e feiras.",
      metodologia: "Soma o número de participantes informado em cada curso, palestra ou feira realizada no período.",
      formula: "Participantes = Σ participantes dos eventos de capacitação",
      interpretacao: "Indica o alcance das ações coletivas de capacitação.",
      exemplo: "Curso com 15, palestra com 25 e feira com 40 participantes → 15 + 25 + 40 = 80 participantes.",
    },
    "SB-I6": {
      resumo: "Mostra quais temas são mais procurados nos atendimentos do SEBRAE Aqui.",
      metodologia: "Para cada tema, divide a quantidade de atendimentos daquele tema pelo total de atendimentos e multiplica por 100.",
      formula: "Participação (%) = (Atendimentos do tema ÷ Total de atendimentos) × 100",
      interpretacao: "Orienta o planejamento de conteúdos e capacitações conforme a demanda real.",
      exemplo: "25 atendimentos, 5 sobre marketing e vendas → (5 ÷ 25) × 100 = 20%.",
    },
    "SB-I7": {
      resumo: "Mede a satisfação média dos empreendedores atendidos (escala de 0 a 10).",
      metodologia: "Calcula a média aritmética das notas de avaliação informadas pelos participantes.",
      formula: "Nota média = Σ notas ÷ Quantidade de avaliações",
      interpretacao: "Notas mais altas indicam maior satisfação com o atendimento prestado.",
      exemplo: "Notas 8, 9 e 10 → (8 + 9 + 10) ÷ 3 = 9,0.",
    },
    "SB-I8": {
      resumo: "Mostra o percentual de empresas que retornaram ao SEBRAE Aqui após atendimentos anteriores.",
      metodologia: "Divide o número de empresas com atendimento anterior registrado pelo total de empresas distintas atendidas no período e multiplica por 100.",
      formula: "Retorno (%) = (Empresas com atendimento anterior ÷ Empresas distintas atendidas) × 100",
      interpretacao: "Indica a fidelização e a continuidade do acompanhamento aos empreendedores.",
      exemplo: "20 empresas atendidas, 5 com atendimento anterior → (5 ÷ 20) × 100 = 25%.",
    },
  };

  // Indicadores removidos da apresentação (dependiam de campos descontinuados do PAT)
  const HIDDEN_CODES = new Set(["PT-I3", "PT-I7"]);

  const TYPE_LABELS = {
    porcentagem: "Percentual",
    numero: "Numérico",
    tempo_dias: "Tempo",
    tempo_minutos: "Tempo",
  };

  function getGuide(code) {
    return GUIDE[String(code || "").toUpperCase()] || null;
  }

  function isHidden(code) {
    return HIDDEN_CODES.has(String(code || "").toUpperCase());
  }

  function typeAndUnitLabel(ind) {
    const type = TYPE_LABELS[ind.tipo_dado] || "Numérico";
    return ind.unidade ? `${type} · ${ind.unidade}` : type;
  }

  global.SIGDEI_INDICATOR_GUIDE = { getGuide, isHidden, typeAndUnitLabel };
})(window);
