import { ShieldAlert, Store, ClipboardList, BookOpen } from 'lucide-react'
import liderLealCover from '../assets/content/lider-leal.webp'
import apostilaCover from '../assets/content/apostila-nr01.webp'

// Trilhas e materiais da Easy4RH (apresentação institucional, dez/2026).

export const TRILHAS = [
  {
    slug: 'lideranca-varejo',
    name: 'Trilha de Liderança no Varejo',
    kicker: 'Desenvolvimento comportamental aplicado à gestão',
    icon: Store,
    accent: 'var(--color-pessoas)',
    description:
      'Formação estruturada para desenvolver as quatro responsabilidades essenciais da liderança no varejo: Pessoas, Cliente, Operação e Resultado, conectando desenvolvimento comportamental, gestão e prática na rotina da loja.',
    facts: [
      { value: '12', label: 'módulos' },
      { value: '48', label: 'vídeos' },
      { value: '3h30–4h30', label: 'de aprendizagem' },
    ],
    format: ['Conteúdo gravado', 'Prática na loja', 'Avaliação', 'Certificado'],
    skills: 'Liderança, comunicação, feedback, gestão de conflitos, leitura de indicadores e formação de equipe.',
    modules: [
      ['Agora você é líder', 'Transição de papel, postura e responsabilidade.'],
      ['Negócio e indicadores', 'Metas, faturamento, ticket, PA/UPT, conversão e produtividade.'],
      ['Rotina da loja', 'Abertura, fechamento, priorização e rituais de gestão.'],
      ['Liderando pessoas', 'Delegação, autonomia, acompanhamento e reconhecimento.'],
      ['Comunicação', 'Clareza, escuta, alinhamento e comunicação sob pressão.'],
      ['Feedback e conversas difíceis', 'Feedback, acordos e desenvolvimento.'],
      ['Conflitos e ambiente seguro', 'Mediação, respeito, inclusão e encaminhamento.'],
      ['Gestão de performance', '1:1, PDI, metas e acompanhamento.'],
      ['Experiência do cliente', 'Atendimento, jornada, reclamações e tomada de decisão.'],
      ['Operação, estoque, caixa e perdas', 'Rotina operacional, controles e prevenção de perdas.'],
      ['Gestão de pessoas na rotina', 'Escala, faltas, atrasos e situações sensíveis.'],
      ['Formando novos talentos', 'Treinamento, integração, potencial e sucessão.'],
    ],
  },
  {
    slug: 'nr-01',
    name: 'Trilha NR-01: Riscos Psicossociais',
    kicker: 'Capacitação completa em uma jornada de aprendizagem',
    icon: ShieldAlert,
    accent: 'var(--color-prevencao)',
    description:
      'Conteúdo dividido em 4 módulos, com linguagem didática e foco na aplicação prática: dos fundamentos da norma ao papel da liderança na prevenção, com fixação e avaliação no final.',
    facts: [
      { value: '24', label: 'vídeos gravados' },
      { value: '4', label: 'módulos + fixação' },
      { value: '100%', label: 'online' },
    ],
    format: ['Conteúdo 100% gravado', 'Atividades de fixação', 'Quiz e casos práticos', 'Certificado'],
    skills: 'Leitura da NR-01, identificação de riscos psicossociais, liderança preventiva e prevenção na prática.',
    modules: [
      ['Entendendo a NR-01', '6 vídeos. Fundamentos e conceitos essenciais.'],
      ['Identificando riscos psicossociais', '6 vídeos. Reconhecimento e compreensão dos riscos.'],
      ['Liderança preventiva', '6 vídeos. O papel da liderança na prevenção.'],
      ['Prevenção na prática', '6 vídeos. Aplicação dos conhecimentos no dia a dia.'],
      ['Fixação e avaliação', 'Quiz, casos práticos, desafio e certificado.'],
    ],
  },
  {
    slug: 'lideranca-operacao',
    name: 'Formação Prática para a Liderança da Operação',
    kicker: 'Líder Leal: liderando a rotina',
    icon: ClipboardList,
    accent: 'var(--color-processos)',
    cover: liderLealCover,
    description:
      'Material que reúne conteúdo de formação, guia de rotina e instrumentos de gestão em um só lugar. Transforma os desafios da operação em orientações práticas, ferramentas e padrões de atuação, da abertura ao fechamento da loja.',
    facts: [
      { value: '21', label: 'capítulos' },
      { value: 'Da abertura', label: 'ao fechamento da loja' },
      { value: 'Guia', label: 'de rotina do líder' },
    ],
    format: ['Material de formação', 'Guia de rotina', 'Checklists operacionais', 'Modelos de registro'],
    skills: 'Rotina do líder, operação do PDV, atendimento, vendas, caixa, estoque, gestão de pessoas e tomada de decisão.',
    modules: [
      ['O papel da liderança operacional', 'Responsabilidades, postura e atuação do líder.'],
      ['O modelo de gestão da loja', 'Princípios e organização da gestão da operação.'],
      ['A rotina do líder', 'Antes, durante e depois da operação.'],
      ['Abertura de loja', 'Preparação da operação e da equipe.'],
      ['Guia prático para operação do PDV', 'Orientações para condução da operação.'],
      ['Preparação da equipe e distribuição de tarefas', 'Organização, prioridades e responsabilidades.'],
      ['Atendimento e experiência do cliente', 'Padrões de atendimento e experiência.'],
      ['Vendas e conversão', 'Atuação comercial e oportunidades de venda.'],
      ['Caixa e segurança financeira', 'Controles, procedimentos e segurança.'],
      ['Estoque, recebimento e prevenção de perdas', 'Organização, controle e prevenção.'],
      ['Visual merchandising, organização e manutenção', 'Padrão visual e conservação da loja.'],
      ['Gestão de pessoas na prática', 'Acompanhamento, orientação e desenvolvimento.'],
      ['Comunicação, reuniões e passagem de turno', 'Alinhamento e continuidade da operação.'],
      ['Metas, indicadores e tomada de decisão', 'Leitura de resultados e ação do líder.'],
      ['Gestão comercial e leitura do negócio', 'Visão do negócio e direcionamento comercial.'],
      ['Fechamento de loja', 'Conferências, organização e encerramento da operação.'],
      ['Situações críticas e planos de resposta', 'Como agir diante de diferentes situações.'],
      ['Checklists operacionais', 'Ferramentas para garantir a execução dos processos.'],
      ['Modelos de registros e ferramentas de liderança', 'Instrumentos para apoiar a gestão.'],
      ['Plano de desenvolvimento do líder', 'Reflexão, evolução e próximos passos.'],
      ['Encerramento: o padrão que queremos construir', 'Consolidação dos aprendizados e do papel da liderança.'],
    ],
  },
  {
    slug: 'apostila-nr-01',
    name: 'Apostila NR-01 na Prática',
    kicker: 'Material de apoio à capacitação',
    icon: BookOpen,
    accent: 'var(--color-performance)',
    cover: apostilaCover,
    description:
      'Material que apresenta os principais conceitos e orientações da NR-01 de forma clara, didática e prática: como identificar, avaliar e prevenir riscos psicossociais com método e dados. Pode apoiar o treinamento ou ser usado de forma independente.',
    facts: [
      { value: 'Avulsa', label: 'ou com treinamento' },
      { value: 'NR-01', label: 'riscos psicossociais' },
      { value: 'Sob medida', label: 'em pacotes' },
    ],
    format: ['Apostila NR-01 avulsa', 'Treinamento NR-01 + Apostila', 'Pacotes personalizados'],
    skills: 'Identificação e avaliação de riscos psicossociais, prevenção e acompanhamento.',
    modules: [],
  },
]

export const TRILHA_STEPS = [
  { title: 'Conversa inicial', text: 'Entendemos o momento da empresa, o tamanho das equipes e os desafios da liderança.' },
  { title: 'Diagnóstico', text: 'Usamos os 4 Ps para identificar onde a formação vai gerar mais impacto.' },
  { title: 'Proposta', text: 'Indicamos as trilhas e materiais mais adequados, ou montamos um pacote Easy+.' },
  { title: 'Aplicação', text: 'As equipes fazem a trilha e aplicam o conteúdo direto na rotina da loja.' },
  { title: 'Avaliação', text: 'Verificação do aprendizado, atividades de fixação e certificado de conclusão.' },
  { title: 'Acompanhamento', text: 'Consultoria para a liderança apoiar a aplicação dos conteúdos no dia a dia.' },
]

export const TRILHA_FORMATS = [
  { title: 'Trilhas gravadas', text: 'Vídeos objetivos que cada pessoa assiste no próprio ritmo, com avaliação e certificado.' },
  { title: 'Materiais e guias', text: 'Apostilas, guias de rotina, checklists e modelos para usar na operação.' },
  { title: 'Consultoria para a liderança', text: 'Acompanhamento prático e direcionado aos desafios reais de cada líder.' },
]

export const TRILHA_FAQ = [
  { q: 'Para quem são as trilhas?', a: 'Para lideranças de loja, supervisores, gerentes e equipes de RH de empresas do varejo, de lojas independentes a redes e franquias.' },
  { q: 'Os conteúdos são gravados?', a: 'A Trilha NR-01 e a Trilha de Liderança no Varejo são gravadas, então cada pessoa assiste no próprio ritmo. A Formação Prática para a Liderança da Operação e a Apostila NR-01 são materiais de apoio para usar na rotina.' },
  { q: 'As trilhas têm certificado?', a: 'Sim. As trilhas terminam com avaliação do aprendizado e certificado de conclusão.' },
  { q: 'Dá para combinar mais de uma trilha?', a: 'Sim. O Easy+ reúne treinamentos em pacotes prontos, para a empresa contratar uma solução já organizada em vez de cada treinamento separado.' },
  { q: 'As trilhas podem ser adaptadas à minha empresa?', a: 'Sim. Montamos pacotes personalizados conforme a necessidade do cliente. Conte o seu desafio no formulário que a nossa equipe retorna.' },
  { q: 'Como contratar?', a: 'Preencha o formulário desta página ou fale com a gente pelo WhatsApp. Se ainda não sabe por onde começar, faça o Diagnóstico rápido dos 4 Ps.' },
]
