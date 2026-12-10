// Diagnóstico rápido dos 4 Ps. Conteúdo do protótipo aprovado (NovasFeatures/).
// A ordem dos pilares e das perguntas precisa bater com o backend
// (LeadsService: 4 pilares x 6 respostas).

export const SCALE_LABELS = ['Não existe', 'Informal', 'Parcial', 'Estruturado', 'Monitorado']

export const BANDS = [
  [2, 'Prática inexistente ou muito incipiente'],
  [3, 'Prática em desenvolvimento'],
  [4, 'Prática parcialmente estruturada'],
  [4.6, 'Prática estruturada'],
  [5.01, 'Prática monitorada e em melhoria contínua'],
]

export const bandFor = (score) => BANDS.find(([max]) => score < max)?.[1]

/** 0 = abaixo de 3, 1 = de 3 a 4, 2 = 4 ou mais */
export const tierFor = (score) => (score < 3 ? 0 : score < 4 ? 1 : 2)

export const DIAG_PILLARS = [
  {
    key: 'pessoas',
    name: 'Pessoas',
    sub: 'Gestão e desenvolvimento',
    color: 'var(--color-pessoas)',
    questions: [
      'A empresa possui uma área de Recursos Humanos estruturada?',
      'Existe um processo estruturado de integração de novos colaboradores?',
      'As lideranças demonstram preparo para dar feedbacks e conduzir conversas de desenvolvimento?',
      'Os resultados das avaliações são utilizados para definir ações de desenvolvimento?',
      'A empresa realiza pesquisas de clima ou outras formas estruturadas de escuta dos colaboradores?',
      'A empresa acompanha indicadores como absenteísmo, turnover e retenção?',
    ],
    tips: [
      'Defina quem cuida das rotinas de pessoas e combine uma conversa de feedback por trimestre entre cada gestor e sua equipe.',
      'Já existe estrutura. O próximo passo é dar constância: calendário de avaliações, PDI e acompanhamento de indicadores.',
      'Boa base. Use os indicadores de pessoas para priorizar o desenvolvimento e comparar resultados entre períodos.',
    ],
    help: [
      ['Estruturar a rotina de RH: papéis, políticas e planejamento anual de pessoas', 'Desenhar a integração de novos colaboradores e um ciclo simples de feedback', 'Preparar gestores para liderar e conduzir conversas de desenvolvimento'],
      ['Implantar avaliação de desempenho e Planos de Desenvolvimento Individual (PDI)', 'Aplicar pesquisa de clima e transformar os resultados em plano de ação', 'Mapear necessidades de treinamento e montar um calendário anual'],
      ['Criar trilhas de desenvolvimento por função e nível de liderança', 'Conectar indicadores de pessoas aos resultados do negócio', 'Planejar sucessão e retenção de talentos'],
    ],
  },
  {
    key: 'processos',
    name: 'Processos',
    sub: 'Organização e eficiência',
    color: 'var(--color-processos)',
    questions: [
      'Os principais processos da empresa estão mapeados e documentados?',
      'Os processos possuem responsáveis formalmente definidos?',
      'Os processos são executados de maneira padronizada entre equipes, turnos ou unidades?',
      'Existe integração adequada entre os diferentes setores?',
      'Os retrabalhos e erros recorrentes são analisados para identificar suas causas?',
      'Os indicadores de processo são acompanhados regularmente?',
    ],
    tips: [
      'Escolha o processo mais crítico, mapeie-o em uma página e nomeie quem responde por ele.',
      'Os processos existem, mas variam entre equipes. Padronize os que mais geram retrabalho e treine quem os executa.',
      'Boa base. Acompanhe os efeitos das melhorias com indicadores e revise os processos a cada mudança.',
    ],
    help: [
      ['Mapear e documentar os processos mais críticos, com responsáveis definidos', 'Criar procedimentos simples e treinar as equipes para segui-los', 'Organizar rotinas de acompanhamento de pendências e prioridades'],
      ['Padronizar processos entre equipes, turnos ou unidades', 'Analisar as causas de retrabalho e de erros recorrentes', 'Treinar as equipes quando um processo é implantado ou alterado'],
      ['Definir indicadores de processo e acompanhar o efeito das melhorias', 'Simplificar ou automatizar atividades manuais e repetitivas', 'Estruturar um fluxo contínuo de sugestões de melhoria'],
    ],
  },
  {
    key: 'performance',
    name: 'Performance',
    sub: 'Metas e resultados',
    color: 'var(--color-performance)',
    questions: [
      'A empresa possui objetivos estratégicos claramente definidos?',
      'Esses objetivos são desdobrados em metas por área, equipe ou função?',
      'As metas possuem responsáveis, prazos e critérios de acompanhamento?',
      'A empresa utiliza indicadores de desempenho (KPIs) para acompanhar resultados?',
      'Quando uma meta não é alcançada, a empresa investiga as causas?',
      'Os planos de ação possuem responsáveis e prazos definidos?',
    ],
    tips: [
      'Defina de 3 a 5 indicadores prioritários, com meta, prazo e responsável, e reúna a liderança todo mês para analisá-los.',
      'As metas existem. Falta ligar análise e ação: para cada meta não atingida, um plano com dono e prazo.',
      'Boa base. Conecte os indicadores de pessoas aos resultados operacionais e financeiros.',
    ],
    help: [
      ['Definir objetivos e desdobrá-los em metas por área e função', 'Escolher os primeiros indicadores (KPIs) e a rotina de análise', 'Montar planos de ação com responsáveis e prazos'],
      ['Organizar reuniões de resultado e planos de ação para metas não atingidas', 'Alinhar critérios de avaliação com feedback, reconhecimento e desenvolvimento', 'Apoiar gestores na leitura e no uso dos indicadores'],
      ['Integrar indicadores de pessoas, operação e finanças', 'Medir a efetividade dos treinamentos', 'Construir painéis e relatórios para apoiar decisões'],
    ],
  },
  {
    key: 'prevencao',
    name: 'Prevenção',
    sub: 'Saúde organizacional e cultura preventiva',
    color: 'var(--color-prevencao)',
    questions: [
      'A empresa possui uma política ou diretriz formal de saúde, segurança e prevenção?',
      'RH, lideranças e Segurança do Trabalho atuam de forma integrada?',
      'Existem canais conhecidos e acessíveis para comunicar situações de risco ou condições inadequadas?',
      'A empresa possui práticas para identificar fatores relacionados à organização do trabalho que possam gerar riscos psicossociais?',
      'Existem ações para prevenir situações de assédio, discriminação, violência ou desrespeito?',
      'Quando são identificados fatores de risco, existem medidas de prevenção e acompanhamento?',
    ],
    tips: [
      'Reúna RH, lideranças e Segurança do Trabalho para combinar papéis e canais de relato, e busque uma avaliação técnica dos riscos.',
      'Há práticas de prevenção. Garanta responsáveis, prazos e acompanhamento da eficácia das medidas.',
      'Boa base. Revise as ações preventivas sempre que o trabalho mudar e mantenha a escuta ativa.',
    ],
    help: [
      ['Estruturar política e papéis de prevenção, integrando RH, lideranças e Segurança do Trabalho', 'Criar canais conhecidos para relatos de risco, assédio e desrespeito', 'Encaminhar a avaliação técnica dos riscos, incluindo os psicossociais, a profissionais competentes'],
      ['Aplicar o Check-up de Prevenção e NR-01 para organizar o que já existe', 'Preparar gestores para reconhecer sinais de sobrecarga nas equipes', 'Acompanhar a eficácia das medidas, com responsáveis e prazos'],
      ['Revisar as ações preventivas sempre que o trabalho muda', 'Fortalecer treinamentos e ações educativas adequados a cada público', 'Acompanhar indicadores como afastamentos, absenteísmo e rotatividade'],
    ],
  },
]

export const TOTAL_QUESTIONS = DIAG_PILLARS.reduce((n, p) => n + p.questions.length, 0)

/** Média das respostas numéricas (1 a 5), ou null se não houver nenhuma. */
export function pillarScore(answers) {
  const nums = answers.filter((a) => typeof a === 'number')
  return nums.length ? { mean: nums.reduce((s, n) => s + n, 0) / nums.length, count: nums.length } : null
}

export const formatScore = (n) => n.toFixed(1).replace('.', ',')
