import { Mail } from 'lucide-react'
import { SITE, whatsappLink } from '../../content/site'
import { Section, SectionHeading } from '../ui'
import { WhatsAppIcon, InstagramIcon } from '../layout/SocialIcons'
import LeadForm from '../forms/LeadForm'

export default function ContactSection({ id = 'contato', tone = 'canvas' }) {
  const channels = [
    { href: whatsappLink(), Icon: WhatsAppIcon, label: 'WhatsApp', value: SITE.whatsappLabel, external: true },
    { href: `mailto:${SITE.email}`, Icon: Mail, label: 'E-mail', value: SITE.email },
    { href: SITE.social.instagram, Icon: InstagramIcon, label: 'Instagram', value: '@easy4rh', external: true },
  ]
  return (
    <Section id={id} tone={tone}>
      <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
        <div>
          <SectionHeading
            eyebrow="Fale conosco"
            title="Vamos conversar sobre a sua equipe"
            lead="Conte o seu desafio. Respondemos em até 2 dias úteis com o caminho que faz mais sentido para o seu momento."
          />
          <ul className="mt-8 space-y-3">
            {channels.map(({ href, Icon, label, value, external }) => (
              <li key={label}>
                <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="flex items-center gap-4 rounded-2xl bg-white p-4 ring-1 ring-line transition-shadow hover:shadow-card">
                  <span className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-600"><Icon className="size-5" /></span>
                  <span>
                    <span className="block text-xs font-semibold uppercase tracking-wider text-muted">{label}</span>
                    <span className="block font-semibold text-ink">{value}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <LeadForm source="CONTACT" fields={['phone', 'company', 'message']} requiredFields={['message']} />
      </div>
    </Section>
  )
}
