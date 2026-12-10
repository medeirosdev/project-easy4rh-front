import { Users, Workflow, TrendingUp, ShieldCheck } from 'lucide-react'

// Os 4 Ps da Easy4RH. Textos da apresentação institucional (dez/2026).
// `color` usa os tokens do tema (index.css). Serviços detalhados: pilarDetalhes.js.

export const PILARES = [
  {
    key: 'pessoas',
    name: 'Pessoas',
    icon: Users,
    color: 'var(--color-pessoas)',
    tagline: 'Desenvolvimento humano estratégico',
    headline: 'São as pessoas que fazem a empresa crescer.',
    summary:
      'Começa pelo mapeamento de perfil, com ferramentas como o DISC, e segue para a avaliação de experiência e desempenho, a matriz 9 Box e a cultura de feedback. O PDI, a gestão de talentos e a trilha de carreira mostram a cada colaborador para onde ele pode ir. Treinamentos técnicos, comportamentais e de liderança sustentam essa evolução, enquanto endomarketing, gincanas e dinâmicas fortalecem o engajamento e o senso de pertencimento.',
    outcome: 'Colaboradores que sabem para onde podem ir e lideranças preparadas para levá-los até lá.',
  },
  {
    key: 'processos',
    name: 'Processos',
    icon: Workflow,
    color: 'var(--color-processos)',
    tagline: 'Organização e eficiência',
    headline: 'Processos bem desenhados dão consistência e segurança à rotina de RH.',
    summary:
      'Esta área organiza todo o ciclo do colaborador: recrutamento e seleção, descritivos de cargos e manuais operacionais, admissão e demissão, onboarding e offboarding. Inclui ainda a folha de pagamento, a política de remuneração e benefícios, a gestão de ponto, jornada e escalas, a saúde e segurança do trabalho (SST) e a gestão de documentos. Por fim, a construção e revisão da cultura mantém tudo alinhado aos valores da empresa.',
    outcome: 'Uma operação organizada, que cumpre a legislação e oferece boa experiência a quem entra, permanece e sai.',
  },
  {
    key: 'performance',
    name: 'Performance',
    icon: TrendingUp,
    color: 'var(--color-performance)',
    tagline: 'Metas, indicadores e resultados',
    headline: 'O que não é medido não pode ser melhorado.',
    summary:
      'A área de Performance traz os números que sustentam as decisões de RH: gestão de KPIs, comparação entre quadro orçado e quadro ativo (headcount), taxa de promoções internas e índice de diversidade e inclusão. Também acompanha os custos da folha de pagamento (FOPA e FAT), o custo de benefício por colaborador e o custo de horas extras.',
    outcome: 'Um RH que deixa de agir por percepção, mostra seu impacto financeiro e orienta a liderança com dados confiáveis.',
  },
  {
    key: 'prevencao',
    name: 'Prevenção',
    icon: ShieldCheck,
    color: 'var(--color-prevencao)',
    tagline: 'Saúde organizacional e cultura preventiva',
    headline: 'Uma gestão de pessoas eficiente começa antes do problema aparecer.',
    summary:
      'Pesquisa de clima, código de ética e conduta, ouvidoria e entrevista de desligamento ajudam a identificar sinais de insatisfação cedo. Políticas claras contra assédio e discriminação, regras de advertências e medidas disciplinares, e a boa gestão de conflitos internos, inclusive dossiês e acordos extrajudiciais, reduzem riscos trabalhistas. A política de segurança do trabalho e o cumprimento da NR-01 completam o conjunto.',
    outcome: 'Um ambiente seguro, ético e em conformidade com a lei.',
  },
]

export const getPilar = (key) => PILARES.find((p) => p.key === key)
