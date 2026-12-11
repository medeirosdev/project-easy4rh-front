import { useEffect, useMemo, useRef, useState } from 'react'
import { Building2, Check, ExternalLink, Globe, Heart, ImagePlus, Loader2, MapPin, Share2, UploadCloud, Video } from 'lucide-react'
import { companiesApi } from '../../../services/api'
import { PATHS } from '../../../routes/paths'
import Button from '../../../components/ui/Button'
import { cn } from '../../../components/ui/cn'
import CompanyLogo from '../../../components/jobs/CompanyLogo'
import { UFS } from '../../../components/jobs/jobMeta'
import { ChoiceGroup, FormField, Notice, PageHeader, Panel, ProgressBar, inputCls, selectCls, selectStyle, CharCount } from '../../../components/dashboard/kit'
import { useToast } from '../../../components/dashboard/feedback'
import { useRecruiter } from './RecruiterData'
import { COMPANY_SIZES, LEGAL_NATURES, labelOf, normalizeUrl } from './meta'

const FIELDS = [
  'name', 'razaoSocial', 'cnpj', 'industry', 'size', 'legalNature', 'description', 'mission', 'values',
  'website', 'linkedinUrl', 'instagramUrl', 'glassdoorUrl',
  'zipCode', 'address', 'addressNumber', 'addressComplement', 'neighborhood', 'city', 'state',
]
const URL_FIELDS = ['website', 'linkedinUrl', 'instagramUrl', 'glassdoorUrl']

const toForm = (c) => Object.fromEntries(FIELDS.map((k) => [k, c?.[k] ?? '']))

const maskCnpj = (v) => v.replace(/\D/g, '').slice(0, 14)
  .replace(/^(\d{2})(\d)/, '$1.$2').replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
  .replace(/\.(\d{3})(\d)/, '.$1/$2').replace(/(\d{4})(\d)/, '$1-$2')
const maskCep = (v) => v.replace(/\D/g, '').slice(0, 8).replace(/^(\d{5})(\d)/, '$1-$2')

export default function CompanySection() {
  const { company, companyStatus, setCompany, loadCompany } = useRecruiter()
  const toast = useToast()
  const [form, setForm] = useState(() => toForm(company))
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(null) // 'logo' | 'video'
  const [dragOver, setDragOver] = useState(false)
  const logoInput = useRef(null)
  const videoInput = useRef(null)

  // Só recarrega o formulário quando a empresa muda (carga/cadastro): enviar logo ou
  // vídeo também atualiza `company`, e não pode apagar o que ainda não foi salvo.
  useEffect(() => { setForm(toForm(company)) }, [company?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const saved = useMemo(() => toForm(company), [company])
  const dirty = FIELDS.some((k) => String(form[k] ?? '') !== String(saved[k] ?? ''))

  const set = (k, transform) => (e) => {
    const value = transform ? transform(e.target.value) : e.target.value
    setForm((f) => ({ ...f, [k]: value }))
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }))
  }
  const bind = (k, transform) => ({ value: form[k], onChange: set(k, transform) })

  const completeness = useMemo(() => {
    const items = [
      { ok: !!form.name.trim(), label: 'Nome da empresa' },
      { ok: !!company?.logoUrl, label: 'Logo' },
      { ok: form.description.trim().length >= 80, label: 'Descrição (80+ caracteres)' },
      { ok: !!form.industry.trim() && !!form.size, label: 'Setor e porte' },
      { ok: !!form.city.trim() && !!form.state, label: 'Cidade da sede' },
      { ok: !!(form.mission.trim() || form.values.trim()), label: 'Missão ou valores' },
      { ok: URL_FIELDS.some((k) => form[k].trim()), label: 'Site ou rede social' },
      { ok: !!company?.aboutVideoUrl, label: 'Vídeo institucional' },
    ]
    return { items, pct: Math.round((items.filter((i) => i.ok).length / items.length) * 100) }
  }, [form, company])

  const save = async (e) => {
    e?.preventDefault()
    if (!form.name.trim()) {
      setErrors({ name: 'Informe o nome da empresa.' })
      requestAnimationFrame(() => document.querySelector('[aria-invalid="true"]')?.focus())
      return
    }
    if (form.cnpj && form.cnpj.replace(/\D/g, '').length !== 14) {
      setErrors({ cnpj: 'CNPJ incompleto: são 14 dígitos.' })
      return
    }
    setSaving(true)
    try {
      const payload = {}
      for (const k of FIELDS) {
        let v = typeof form[k] === 'string' ? form[k].trim() : form[k]
        if (URL_FIELDS.includes(k)) v = normalizeUrl(v)
        if (v === '') {
          // Na edição, vazio apaga; porte não pode ser nulo
          if (company && k !== 'size') payload[k] = null
          continue
        }
        payload[k] = v
      }
      const result = company ? await companiesApi.update(company.id, payload) : await companiesApi.create(payload)
      setCompany(result)
      setForm(toForm(result))
      toast.success(company ? 'Dados da empresa salvos.' : 'Empresa cadastrada! Agora você já pode publicar vagas.')
    } catch (err) {
      toast.error(err.message || 'Não foi possível salvar.')
    } finally {
      setSaving(false)
    }
  }

  const upload = async (kind, file) => {
    if (!file) return
    if (!company) { toast.info('Salve os dados da empresa antes de enviar arquivos.'); return }
    const isLogo = kind === 'logo'
    if (isLogo && !file.type.startsWith('image/')) return toast.error('O logo precisa ser uma imagem (PNG, JPG, SVG ou WebP).')
    if (!isLogo && !file.type.startsWith('video/')) return toast.error('Envie um arquivo de vídeo (MP4 ou MOV).')
    const max = isLogo ? 5 : 200
    if (file.size > max * 1024 * 1024) return toast.error(`O arquivo pode ter no máximo ${max} MB.`)
    setUploading(kind)
    try {
      const res = isLogo ? await companiesApi.uploadLogo(company.id, file) : await companiesApi.uploadVideo(company.id, file)
      const field = isLogo ? 'logoUrl' : 'aboutVideoUrl'
      const url = res?.company?.[field] || res?.upload?.secureUrl || res?.secureUrl || res?.[field]
      if (url) setCompany({ ...company, ...(res?.company || {}), [field]: url })
      toast.success(isLogo ? 'Logo atualizado.' : 'Vídeo enviado.')
    } catch (err) {
      toast.error(err.message || 'Falha no envio. Tente de novo.')
    } finally {
      setUploading(null)
    }
  }

  if (companyStatus === 'loading') {
    return <div className="grid place-items-center py-32"><Loader2 className="size-8 animate-spin text-brand-500" aria-label="Carregando" /></div>
  }
  if (companyStatus === 'error') {
    return <Notice tone="error" title="Não conseguimos carregar sua empresa" action={<Button size="sm" variant="secondary" onClick={loadCompany}>Tentar de novo</Button>} />
  }

  return (
    <form onSubmit={save} noValidate>
      <PageHeader
        eyebrow="Marca empregadora"
        title={company ? 'Minha empresa' : 'Cadastre sua empresa'}
        description={company ? 'É assim que os candidatos conhecem a sua empresa nas vagas e na página pública.' : 'Com a empresa cadastrada, você já pode publicar vagas.'}
        actions={company && <Button variant="secondary" size="sm" href={PATHS.empresa(company.id)} target="_blank" rel="noreferrer"><ExternalLink className="size-4" aria-hidden /> Ver página pública</Button>}
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-6">
          <Panel title="Identidade" icon={Building2}>
            <div className="flex flex-col gap-6 sm:flex-row">
              <div className="shrink-0">
                <p className="mb-1.5 text-sm font-semibold text-ink">Logo</p>
                <button
                  type="button"
                  onClick={() => (company ? logoInput.current?.click() : toast.info('Salve os dados da empresa antes de enviar o logo.'))}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={(e) => { e.preventDefault(); setDragOver(false); upload('logo', e.dataTransfer.files?.[0]) }}
                  className={cn('group relative grid size-36 place-items-center overflow-hidden rounded-3xl border-2 border-dashed transition',
                    dragOver ? 'border-brand-500 bg-brand-50' : 'border-line bg-canvas hover:border-brand-300 hover:bg-brand-50/40')}
                  aria-label={company?.logoUrl ? 'Trocar logo' : 'Enviar logo'}
                >
                  {company?.logoUrl ? (
                    <>
                      <img src={company.logoUrl} alt="" className="size-full bg-white object-contain p-3" />
                      <span className="absolute inset-0 grid place-items-center bg-navy/60 text-sm font-semibold text-white opacity-0 transition group-hover:opacity-100">Trocar</span>
                    </>
                  ) : (
                    <span className="flex flex-col items-center gap-1.5 px-3 text-center text-xs font-medium text-muted">
                      <ImagePlus className="size-7 text-brand-500" aria-hidden />
                      Arraste ou clique
                    </span>
                  )}
                  {uploading === 'logo' && <span className="absolute inset-0 grid place-items-center bg-white/80"><Loader2 className="size-6 animate-spin text-brand-600" aria-hidden /></span>}
                </button>
                <input ref={logoInput} type="file" accept="image/*" className="sr-only" tabIndex={-1} onChange={(e) => { upload('logo', e.target.files?.[0]); e.target.value = '' }} />
                <p className="mt-1.5 text-xs text-muted">PNG ou SVG, até 5 MB</p>
              </div>
              <div className="grid flex-1 gap-5 sm:grid-cols-2">
                <FormField label="Nome da empresa" required error={errors.name} className="sm:col-span-2" hint="Como os candidatos conhecem a marca.">
                  {(a) => <input {...a} {...bind('name')} className={cn(inputCls, 'text-base font-semibold')} placeholder="Ex.: Loja Exemplo" maxLength={120} />}
                </FormField>
                <FormField label="Setor">
                  {(a) => <input {...a} {...bind('industry')} className={inputCls} placeholder="Ex.: Varejo de moda" />}
                </FormField>
                <FormField label="Natureza jurídica">
                  {(a) => (
                    <select {...a} {...bind('legalNature')} className={selectCls} style={selectStyle}>
                      <option value="">Selecione</option>
                      {LEGAL_NATURES.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  )}
                </FormField>
              </div>
            </div>
            <ChoiceGroup className="mt-6" label="Porte (número de pessoas)" options={COMPANY_SIZES} value={form.size} onChange={(v) => setForm((f) => ({ ...f, size: v }))} />
          </Panel>

          <Panel title="Sobre a empresa" description="Conte por que vale a pena trabalhar com vocês." icon={Heart}>
            <div className="space-y-5">
              <FormField label="Descrição" counter={<CharCount value={form.description} min={80} />}>
                {(a) => <textarea {...a} {...bind('description')} rows={5} className={cn(inputCls, 'resize-y leading-relaxed')} placeholder="O que a empresa faz, há quanto tempo, quantas lojas, como é o ambiente…" />}
              </FormField>
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField label="Missão">{(a) => <textarea {...a} {...bind('mission')} rows={3} className={cn(inputCls, 'resize-y')} />}</FormField>
                <FormField label="Valores" hint="Um por linha.">{(a) => <textarea {...a} {...bind('values')} rows={3} className={cn(inputCls, 'resize-y')} />}</FormField>
              </div>
            </div>
          </Panel>

          <Panel title="Links" icon={Share2}>
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField label="Site">{(a) => <input {...a} {...bind('website')} inputMode="url" className={inputCls} placeholder="www.suaempresa.com.br" />}</FormField>
              <FormField label="LinkedIn">{(a) => <input {...a} {...bind('linkedinUrl')} inputMode="url" className={inputCls} placeholder="linkedin.com/company/…" />}</FormField>
              <FormField label="Instagram">{(a) => <input {...a} {...bind('instagramUrl')} inputMode="url" className={inputCls} placeholder="instagram.com/…" />}</FormField>
              <FormField label="Glassdoor">{(a) => <input {...a} {...bind('glassdoorUrl')} inputMode="url" className={inputCls} placeholder="glassdoor.com.br/…" />}</FormField>
            </div>
          </Panel>

          <Panel title="Endereço e dados fiscais" description="Só a cidade aparece para os candidatos." icon={MapPin}>
            <div className="grid gap-5 sm:grid-cols-6">
              <FormField label="Razão social" className="sm:col-span-4">{(a) => <input {...a} {...bind('razaoSocial')} className={inputCls} />}</FormField>
              <FormField label="CNPJ" error={errors.cnpj} className="sm:col-span-2">{(a) => <input {...a} {...bind('cnpj', maskCnpj)} inputMode="numeric" className={inputCls} placeholder="00.000.000/0000-00" />}</FormField>
              <FormField label="CEP" className="sm:col-span-2">{(a) => <input {...a} {...bind('zipCode', maskCep)} inputMode="numeric" className={inputCls} placeholder="00000-000" autoComplete="postal-code" />}</FormField>
              <FormField label="Rua / avenida" className="sm:col-span-3">{(a) => <input {...a} {...bind('address')} className={inputCls} autoComplete="address-line1" />}</FormField>
              <FormField label="Número" className="sm:col-span-1">{(a) => <input {...a} {...bind('addressNumber')} className={inputCls} />}</FormField>
              <FormField label="Complemento" className="sm:col-span-2">{(a) => <input {...a} {...bind('addressComplement')} className={inputCls} placeholder="Sala, andar…" />}</FormField>
              <FormField label="Bairro" className="sm:col-span-2">{(a) => <input {...a} {...bind('neighborhood')} className={inputCls} />}</FormField>
              <FormField label="Cidade" className="sm:col-span-1">{(a) => <input {...a} {...bind('city')} className={inputCls} autoComplete="address-level2" />}</FormField>
              <FormField label="UF" className="sm:col-span-1">
                {(a) => (
                  <select {...a} {...bind('state')} className={selectCls} style={selectStyle}>
                    <option value="">UF</option>
                    {UFS.map((uf) => <option key={uf} value={uf}>{uf}</option>)}
                  </select>
                )}
              </FormField>
            </div>
          </Panel>

          <Panel title="Vídeo institucional" description="Um vídeo curto mostrando a equipe e as lojas aumenta muito o interesse." icon={Video}>
            {company?.aboutVideoUrl && (
              <video src={company.aboutVideoUrl} controls className="mb-4 aspect-video w-full rounded-2xl bg-black" />
            )}
            <button type="button" onClick={() => (company ? videoInput.current?.click() : toast.info('Salve os dados da empresa antes de enviar o vídeo.'))}
              disabled={uploading === 'video'}
              className="flex w-full items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-line px-4 py-6 text-sm font-semibold text-muted transition hover:border-brand-300 hover:bg-brand-50/40 hover:text-brand-700 disabled:cursor-wait">
              {uploading === 'video' ? <><Loader2 className="size-5 animate-spin" aria-hidden /> Enviando vídeo… isso pode levar alguns minutos</> : <><UploadCloud className="size-5" aria-hidden /> {company?.aboutVideoUrl ? 'Trocar vídeo' : 'Enviar vídeo'} <span className="font-normal">(MP4 ou MOV, até 200 MB)</span></>}
            </button>
            <input ref={videoInput} type="file" accept="video/*" className="sr-only" tabIndex={-1} onChange={(e) => { upload('video', e.target.files?.[0]); e.target.value = '' }} />
          </Panel>
        </div>

        <aside className="space-y-4 xl:sticky xl:top-6 xl:self-start">
          <div className="overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-line/70">
            <div className="h-20 bg-gradient-to-br from-navy via-brand-800 to-brand-600" />
            <div className="-mt-10 px-5 pb-5">
              <CompanyLogo src={company?.logoUrl || undefined} name={form.name || 'Empresa'} size="lg" className="ring-4 ring-white" />
              <p className="mt-3 font-display text-xl font-bold text-navy">{form.name || 'Nome da empresa'}</p>
              <p className="mt-0.5 text-sm text-muted">{[form.industry, form.size && `${labelOf(COMPANY_SIZES, form.size)} pessoas`, form.city && `${form.city}${form.state ? `/${form.state}` : ''}`].filter(Boolean).join(' · ') || 'Setor · porte · cidade'}</p>
              {form.description && <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-ink">{form.description}</p>}
              {form.website && <p className="mt-3 flex items-center gap-1.5 truncate text-sm font-medium text-brand-700"><Globe className="size-4 shrink-0" aria-hidden />{form.website.replace(/^https?:\/\//, '')}</p>}
            </div>
          </div>

          <div className="rounded-3xl bg-white p-5 shadow-card ring-1 ring-line/70">
            <div className="flex items-baseline justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-muted">Perfil completo</p>
              <p className="font-display text-lg font-bold text-navy">{completeness.pct}%</p>
            </div>
            <ProgressBar value={completeness.pct} className="mt-2" label="Perfil completo" />
            <ul className="mt-4 space-y-2">
              {completeness.items.map((i) => (
                <li key={i.label} className="flex items-center gap-2.5 text-sm">
                  <span className={cn('grid size-5 shrink-0 place-items-center rounded-full', i.ok ? 'bg-emerald-500 text-white' : 'bg-canvas ring-1 ring-line')}>
                    {i.ok && <Check className="size-3" strokeWidth={3} aria-hidden />}
                  </span>
                  <span className={i.ok ? 'text-ink' : 'text-muted'}>{i.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      {/* Barra de salvar: aparece quando há alterações */}
      <div className={cn('fixed inset-x-0 bottom-0 z-40 transition-transform duration-300 lg:left-[264px]', dirty || !company ? 'translate-y-0' : 'translate-y-full')} aria-hidden={!(dirty || !company)}>
        <div className="mx-auto max-w-[1320px] px-4 pb-4 sm:px-6 lg:px-10">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-navy px-5 py-3.5 text-white shadow-lift">
            <p className="text-sm font-medium">{company ? 'Você tem alterações não salvas.' : 'Preencha ao menos o nome e salve para continuar.'}</p>
            <div className="flex gap-2">
              {company && dirty && <Button size="sm" variant="outlineLight" onClick={() => { setForm(saved); setErrors({}) }} tabIndex={dirty ? 0 : -1}>Descartar</Button>}
              <Button size="sm" variant="light" type="submit" disabled={saving} tabIndex={dirty || !company ? 0 : -1}>
                {saving && <Loader2 className="size-4 animate-spin" aria-hidden />} {company ? 'Salvar alterações' : 'Cadastrar empresa'}
              </Button>
            </div>
          </div>
        </div>
      </div>
      <div className="h-20" aria-hidden />
    </form>
  )
}
