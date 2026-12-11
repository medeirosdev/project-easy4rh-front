// Dados institucionais e de contato usados em vários pontos do site.

export const SITE = {
  name: 'Easy4RH',
  tagline: 'Fácil para você. Estratégico para o seu negócio.',
  email: 'contato@easy4rh.com.br',
  whatsapp: '5511998706586',
  whatsappLabel: '(11) 99870-6586',
  social: {
    instagram: 'https://www.instagram.com/easy4rh/',
    tiktok: 'https://www.tiktok.com/@easy4rh',
  },
  foundedYear: 2025,
  // Redes citadas na apresentação institucional
  clients: ['LIVE!', 'Sucos S.A.', 'Havaianas', 'Polo Wear'],
}

export const whatsappLink = (text = 'Olá! Vim pelo site da Easy4RH.') =>
  `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`

export const EMPLOYEE_RANGES = ['Até 19', '20 a 99', '100 a 499', '500 ou mais']
