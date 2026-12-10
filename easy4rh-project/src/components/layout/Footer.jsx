import { Link } from 'react-router-dom'
import { Mail } from 'lucide-react'
import { PATHS } from '../../routes/paths'
import { PILARES } from '../../content/pilares'
import { SITE, whatsappLink } from '../../content/site'
import { InstagramIcon, TikTokIcon, WhatsAppIcon } from './SocialIcons'
import logoLight from '../../assets/brand/logo-light.webp'

const COLUMNS = [
  {
    title: 'Serviços',
    links: PILARES.map((p) => ({ to: PATHS.pilar(p.key), label: p.name })),
  },
  {
    title: 'Treinamentos',
    links: [
      { to: PATHS.treinamentos, label: 'Cursos online' },
      { to: PATHS.trilhas, label: 'Trilhas corporativas' },
      { to: PATHS.easyPlus, label: 'Easy+ (PLUS)' },
      { to: PATHS.diagnostico, label: 'Diagnóstico dos 4 Ps' },
    ],
  },
  {
    title: 'Easy4RH',
    links: [
      { to: PATHS.sobre, label: 'Sobre nós' },
      { to: PATHS.vagas, label: 'Vagas' },
      { to: PATHS.faq, label: 'Perguntas frequentes' },
      { to: PATHS.login, label: 'Entrar na plataforma' },
    ],
  },
]

export default function Footer() {
  return (
    <footer className="bg-navy text-white print:hidden">
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-5 py-16 sm:px-6 lg:grid-cols-[1.3fr_2fr] lg:px-8">
        <div className="max-w-sm">
          <img src={logoLight} alt="Easy4RH" className="h-10 w-auto" width="119" height="40" />
          <p className="mt-5 text-[15px] leading-relaxed text-white/70">
            Gestão de pessoas estratégica para o varejo, estruturada em Pessoas, Processos, Performance e Prevenção.
          </p>
          <p className="mt-4 font-display text-lg font-semibold text-white">{SITE.tagline}</p>
          <div className="mt-6 flex gap-2">
            {[
              { href: SITE.social.instagram, label: 'Instagram', Icon: InstagramIcon },
              { href: SITE.social.tiktok, label: 'TikTok', Icon: TikTokIcon },
              { href: whatsappLink(), label: 'WhatsApp', Icon: WhatsAppIcon },
            ].map(({ href, label, Icon }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}
                className="grid size-10 place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20">
                <Icon className="size-[18px]" />
              </a>
            ))}
          </div>
        </div>

        <div className="grid gap-10 sm:grid-cols-3">
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-300">{col.title}</p>
              <ul className="mt-4 space-y-3">
                {col.links.map((l) => (
                  <li key={l.to}>
                    <Link to={l.to} className="text-[15px] text-white/75 transition-colors hover:text-white">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-5 py-6 text-sm text-white/60 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} Easy4RH. Todos os direitos reservados.</p>
          <a href={`mailto:${SITE.email}`} className="inline-flex items-center gap-2 hover:text-white">
            <Mail className="size-4" aria-hidden /> {SITE.email}
          </a>
        </div>
      </div>
    </footer>
  )
}
