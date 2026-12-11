// ============================================================
// Cursos do instrutor: lista, editor (módulos + aulas com vídeo)
// e acompanhamento dos alunos.
// ============================================================

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Archive, ArrowDown, ArrowLeft, ArrowUp, Award, BarChart3, BookOpen, ChevronDown, Clock, Eye, EyeOff, FileVideo, GraduationCap,
  ImagePlus, Layers, Loader2, Pencil, PlayCircle, Plus, Rocket, Trash2, Users, Video,
} from 'lucide-react'
import { coursesApi, lessonsApi, sectionsApi, uploadApi } from '../../../services/api'
import { PATHS } from '../../../routes/paths'
import Button from '../../../components/ui/Button'
import { cn } from '../../../components/ui/cn'
import {
  ActionMenu, Avatar, ChoiceGroup, EmptyState, FormField, Notice, PageHeader, Panel, ProgressBar, SkeletonRows, StatCard, StatusPill, Toggle, inputCls,
} from '../../../components/dashboard/kit'
import { useConfirm, useToast } from '../../../components/dashboard/feedback'
import { COURSE_LEVELS, COURSE_STATUS, fmtDate, labelOf } from './meta'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000'
const EMPTY_COURSE = { title: '', description: '', thumbnailUrl: '', level: 'BEGINNER', category: '', certificateEnabled: false }
const blankLesson = () => ({ uid: crypto.randomUUID?.() || String(Math.random()), title: '', description: '', videoUrl: '', minutes: '', isFree: false, videoFile: null, open: true })
const blankSection = () => ({ uid: crypto.randomUUID?.() || String(Math.random()), title: '', lessons: [blankLesson()], open: true })

function uploadVideoWithProgress(lessonId, file, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    const fd = new FormData()
    fd.append('file', file)
    xhr.upload.onprogress = (e) => { if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100)) }
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try { resolve(JSON.parse(xhr.responseText)) } catch { resolve(null) }
      } else {
        try { reject(new Error(JSON.parse(xhr.responseText)?.message || `Erro ${xhr.status}`)) } catch { reject(new Error(`Erro ${xhr.status}`)) }
      }
    }
    xhr.onerror = () => reject(new Error('Erro de rede'))
    xhr.open('POST', `${API_BASE}/lessons/${lessonId}/upload-video`)
    const token = localStorage.getItem('access_token')
    if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`)
    xhr.send(fd)
  })
}

export default function CoursesSection() {
  const toast = useToast()
  const confirm = useConfirm()
  const [courses, setCourses] = useState([])
  const [status, setStatus] = useState('loading')
  const [view, setView] = useState({ name: 'list' }) // list | editor{id} | stats{course}

  const load = useCallback(async () => {
    setStatus('loading')
    try {
      const data = await coursesApi.myCourses()
      setCourses(Array.isArray(data) ? data : data?.data || data?.courses || [])
      setStatus('ready')
    } catch {
      setStatus('error')
    }
  }, [])
  useEffect(() => { load() }, [load])

  const act = async (course, action, message) => {
    try {
      await coursesApi[action](course.id)
      const next = { publish: 'PUBLISHED', unpublish: 'DRAFT', archive: 'ARCHIVED' }[action]
      if (action === 'delete') setCourses((cs) => cs.filter((c) => c.id !== course.id))
      else setCourses((cs) => cs.map((c) => (c.id === course.id ? { ...c, status: next } : c)))
      toast.success(message)
    } catch (err) {
      toast.error(err.message || 'Não foi possível concluir a ação.')
    }
  }

  if (view.name === 'editor') {
    return <CourseEditor courseId={view.id} onClose={(changed) => { setView({ name: 'list' }); if (changed) load() }} />
  }
  if (view.name === 'stats') return <CourseStats course={view.course} onBack={() => setView({ name: 'list' })} />

  return (
    <>
      <PageHeader
        eyebrow="Educação"
        title="Meus cursos"
        description="Crie trilhas em vídeo para a sua equipe ou para o público da Easy4RH."
        actions={<Button onClick={() => setView({ name: 'editor', id: null })}><Plus className="size-4" aria-hidden /> Novo curso</Button>}
      />
      {status === 'error' && <Notice tone="error" title="Não conseguimos carregar seus cursos" action={<Button size="sm" variant="secondary" onClick={load}>Tentar de novo</Button>} />}
      {status === 'loading' ? <SkeletonRows rows={3} /> : courses.length === 0 && status === 'ready' ? (
        <Panel>
          <EmptyState icon={GraduationCap} title="Nenhum curso ainda"
            description="Monte módulos e aulas, envie os vídeos e publique quando estiver pronto."
            action={<Button onClick={() => setView({ name: 'editor', id: null })}><Plus className="size-4" aria-hidden /> Criar primeiro curso</Button>} />
        </Panel>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {courses.map((c, i) => {
            const st = COURSE_STATUS[c.status] || COURSE_STATUS.DRAFT
            const students = c._count?.enrollments ?? 0
            return (
              <li key={c.id} className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-line/70 transition hover:-translate-y-0.5 hover:shadow-lift"
                style={{ animation: `fade-up .4s ${Math.min(i, 8) * 40}ms ease both` }}>
                <div className="relative aspect-[16/9] overflow-hidden bg-gradient-to-br from-navy via-brand-800 to-brand-600">
                  {c.thumbnailUrl
                    ? <img src={c.thumbnailUrl} alt="" className="size-full object-cover transition duration-500 group-hover:scale-105" loading="lazy" />
                    : <GraduationCap className="absolute left-1/2 top-1/2 size-12 -translate-x-1/2 -translate-y-1/2 text-white/40" aria-hidden />}
                  <span className="absolute left-3 top-3"><StatusPill color={st.color} className="bg-white/95">{st.label}</StatusPill></span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-xs font-semibold text-brand-600">{[c.category, labelOf(COURSE_LEVELS, c.level)].filter(Boolean).join(' · ')}</p>
                  <h3 className="mt-1 line-clamp-2 font-display text-lg font-bold leading-snug text-navy">{c.title}</h3>
                  <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                    <span className="inline-flex items-center gap-1.5 text-sm text-muted"><Users className="size-4" aria-hidden /> {students} {students === 1 ? 'aluno' : 'alunos'}</span>
                    <div className="flex items-center gap-1.5">
                      <Button size="sm" variant="secondary" onClick={() => setView({ name: 'editor', id: c.id })}><Pencil className="size-3.5" aria-hidden /> Editar</Button>
                      <ActionMenu label={`Ações de ${c.title}`} items={[
                        { label: 'Alunos e progresso', icon: BarChart3, onClick: () => setView({ name: 'stats', course: c }) },
                        { label: 'Ver página do curso', icon: Eye, href: PATHS.curso(c.id), external: true, hidden: c.status !== 'PUBLISHED' },
                        { label: 'Publicar', icon: Rocket, onClick: () => act(c, 'publish', 'Curso publicado!'), hidden: c.status === 'PUBLISHED' },
                        { label: 'Despublicar', icon: EyeOff, onClick: () => act(c, 'unpublish', 'Curso despublicado.'), hidden: c.status !== 'PUBLISHED' },
                        { label: 'Arquivar', icon: Archive, onClick: () => act(c, 'archive', 'Curso arquivado.'), hidden: c.status !== 'PUBLISHED' },
                        {
                          label: 'Excluir', icon: Trash2, tone: 'danger', hidden: c.status !== 'DRAFT',
                          onClick: async () => { if (await confirm({ title: 'Excluir curso?', description: c.title, body: 'Módulos, aulas e vídeos serão apagados. Não dá para desfazer.', confirmLabel: 'Excluir', tone: 'danger' })) act(c, 'delete', 'Curso excluído.') },
                        },
                      ]} />
                    </div>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}

// ── Editor ──────────────────────────────────────────────────

function CourseEditor({ courseId: initialId, onClose }) {
  const toast = useToast()
  const confirm = useConfirm()
  const [courseId, setCourseId] = useState(initialId)
  const [info, setInfo] = useState(EMPTY_COURSE)
  const [sections, setSections] = useState(initialId ? [] : [blankSection()])
  const [deleted, setDeleted] = useState({ sections: [], lessons: [] })
  const [loading, setLoading] = useState(!!initialId)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [progress, setProgress] = useState({})
  const [thumbUploading, setThumbUploading] = useState(false)
  const thumbInput = useRef(null)
  const idsRef = useRef({}) // uid → id criado nesta sessão (evita duplicar ao tentar de novo)

  useEffect(() => {
    if (!initialId) return
    coursesApi.get(initialId).then((data) => {
      setInfo({
        title: data.title || '', description: data.description || '', thumbnailUrl: data.thumbnailUrl || '',
        level: data.level || 'BEGINNER', category: data.category || '', certificateEnabled: data.certificateEnabled ?? false,
      })
      setSections((data.sections || []).map((sec) => ({
        uid: sec.id, id: sec.id, title: sec.title, open: false,
        lessons: (sec.lessons || []).map((l) => ({
          uid: l.id, id: l.id, title: l.title, description: l.description || '', videoUrl: l.videoUrl || '',
          minutes: l.duration ? String(Math.round((l.duration / 60) * 10) / 10) : '', isFree: !!l.isFree, videoFile: null, open: false,
        })),
      })))
    }).catch((err) => { toast.error(err.message || 'Não foi possível abrir o curso.'); onClose(false) })
      .finally(() => setLoading(false))
  }, [initialId]) // eslint-disable-line react-hooks/exhaustive-deps

  const setField = (k) => (v) => setInfo((i) => ({ ...i, [k]: v }))
  const patchSection = (si, patch) => setSections((ss) => ss.map((s, i) => (i === si ? { ...s, ...patch } : s)))
  const patchLesson = (si, li, patch) => setSections((ss) => ss.map((s, i) => (i !== si ? s : { ...s, lessons: s.lessons.map((l, j) => (j === li ? { ...l, ...patch } : l)) })))
  const swap = (arr, i, j) => { const a = [...arr]; [a[i], a[j]] = [a[j], a[i]]; return a }

  const removeSection = async (si) => {
    const sec = sections[si]
    if (sec.lessons.some((l) => l.title) && !(await confirm({ title: 'Remover módulo?', description: sec.title || `Módulo ${si + 1}`, body: `As ${sec.lessons.length} aulas dele também serão removidas ao salvar.`, confirmLabel: 'Remover', tone: 'danger' }))) return
    const id = sec.id || idsRef.current[sec.uid]
    if (id) setDeleted((d) => ({ ...d, sections: [...d.sections, id] }))
    setSections((ss) => ss.filter((_, i) => i !== si))
  }
  const removeLesson = (si, li) => {
    const les = sections[si].lessons[li]
    const id = les.id || idsRef.current[les.uid]
    if (id) setDeleted((d) => ({ ...d, lessons: [...d.lessons, id] }))
    setSections((ss) => ss.map((s, i) => (i !== si ? s : { ...s, lessons: s.lessons.filter((_, j) => j !== li) })))
  }

  const uploadThumb = async (file) => {
    if (!file) return
    if (!file.type.startsWith('image/')) return toast.error('Envie uma imagem (JPG, PNG ou WebP).')
    if (file.size > 5 * 1024 * 1024) return toast.error('A capa pode ter no máximo 5 MB.')
    setThumbUploading(true)
    try {
      const res = await uploadApi.image(file)
      const url = res?.secureUrl || res?.url
      if (url) setInfo((i) => ({ ...i, thumbnailUrl: url }))
    } catch (err) {
      toast.error(err.message || 'Falha ao enviar a capa.')
    } finally {
      setThumbUploading(false)
    }
  }

  const save = async () => {
    if (!info.title.trim() || !info.description.trim()) { setError('Preencha o título e a descrição do curso.'); return }
    setSaving(true)
    setError('')
    let videoFailed = false
    let partialFailure = false
    const lessonPayload = (les, order) => ({
      title: les.title.trim(),
      description: les.description.trim() || undefined,
      videoUrl: les.videoUrl.trim() || undefined,
      duration: les.minutes ? Math.round(Number(String(les.minutes).replace(',', '.')) * 60) || undefined : undefined,
      isFree: les.isFree,
      order,
    })
    try {
      const coursePayload = {
        title: info.title.trim(), description: info.description.trim(), thumbnailUrl: info.thumbnailUrl || undefined,
        level: info.level, category: info.category.trim() || 'Geral', certificateEnabled: info.certificateEnabled,
      }
      let id = courseId
      if (!id) {
        const created = await coursesApi.create({ ...coursePayload, price: 0 })
        id = created.id
        setCourseId(id)
      } else {
        await coursesApi.update(id, coursePayload)
      }

      const [ld, sd] = await Promise.all([
        Promise.allSettled(deleted.lessons.map((x) => lessonsApi.delete(x))),
        Promise.allSettled(deleted.sections.map((x) => sectionsApi.delete(x))),
      ])
      if ([...ld, ...sd].some((r) => r.status === 'rejected')) partialFailure = true
      setDeleted({ sections: [], lessons: [] })

      const sectionIds = []
      for (const [si, sec] of sections.entries()) {
        if (!sec.title.trim()) continue
        let sectionId = sec.id || idsRef.current[sec.uid]
        if (sectionId) await sectionsApi.update(sectionId, { title: sec.title.trim(), order: si })
        else {
          sectionId = (await sectionsApi.create(id, { title: sec.title.trim(), order: si })).id
          idsRef.current[sec.uid] = sectionId
        }
        sectionIds.push(sectionId)

        for (const [li, les] of sec.lessons.entries()) {
          if (!les.title.trim()) continue
          let lessonId = les.id || idsRef.current[les.uid]
          if (lessonId) await lessonsApi.update(lessonId, lessonPayload(les, li))
          else {
            lessonId = (await lessonsApi.create(sectionId, lessonPayload(les, li))).id
            idsRef.current[les.uid] = lessonId
          }
          if (les.videoFile) {
            const key = les.uid
            try {
              setProgress((p) => ({ ...p, [key]: 0 }))
              const res = await uploadVideoWithProgress(lessonId, les.videoFile, (pct) => setProgress((p) => ({ ...p, [key]: pct })))
              const url = res?.lesson?.videoUrl
              setSections((ss) => ss.map((s) => ({ ...s, lessons: s.lessons.map((l) => (l.uid === key ? { ...l, videoFile: null, ...(url && { videoUrl: url }) } : l)) })))
            } catch (err) {
              videoFailed = true
              setError(`Falha ao enviar o vídeo da aula “${les.title}”: ${err.message}`)
            } finally {
              setProgress((p) => { const n = { ...p }; delete n[key]; return n })
            }
          }
        }
      }
      if (sectionIds.length > 1) {
        try { await sectionsApi.reorder(id, sectionIds) } catch { partialFailure = true }
      }

      if (videoFailed) return
      if (partialFailure) toast.error('O curso foi salvo, mas algumas exclusões ou a ordem dos módulos não foram aplicadas. Confira e salve de novo.')
      else toast.success(initialId ? 'Curso atualizado.' : 'Curso criado como rascunho. Publique quando estiver pronto.')
      onClose(true)
    } catch (err) {
      setError(err.message || 'Não foi possível salvar o curso.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="grid place-items-center py-32"><Loader2 className="size-8 animate-spin text-brand-500" aria-label="Carregando" /></div>

  const totalLessons = sections.reduce((n, s) => n + s.lessons.filter((l) => l.title.trim()).length, 0)
  const totalMinutes = sections.reduce((n, s) => n + s.lessons.reduce((m, l) => m + (Number(String(l.minutes).replace(',', '.')) || 0), 0), 0)

  return (
    <>
      <PageHeader
        eyebrow="Cursos"
        title={initialId ? 'Editar curso' : 'Novo curso'}
        description={`${sections.length} ${sections.length === 1 ? 'módulo' : 'módulos'} · ${totalLessons} ${totalLessons === 1 ? 'aula' : 'aulas'}${totalMinutes ? ` · ${Math.round(totalMinutes)} min` : ''}`}
        actions={<Button variant="secondary" size="sm" onClick={() => onClose(false)}><ArrowLeft className="size-4" aria-hidden /> Voltar</Button>}
      />

      <div className="grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
        <div className="space-y-6 xl:sticky xl:top-6 xl:self-start">
          <Panel title="Informações" icon={BookOpen}>
            <div className="space-y-5">
              <div>
                <p className="mb-1.5 text-sm font-semibold text-ink">Capa</p>
                <button type="button" onClick={() => thumbInput.current?.click()}
                  className="group relative grid aspect-[16/9] w-full place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-line bg-canvas transition hover:border-brand-300">
                  {info.thumbnailUrl ? (
                    <>
                      <img src={info.thumbnailUrl} alt="" className="absolute inset-0 size-full object-cover" />
                      <span className="absolute inset-0 grid place-items-center bg-navy/60 text-sm font-semibold text-white opacity-0 transition group-hover:opacity-100">Trocar capa</span>
                    </>
                  ) : <span className="flex flex-col items-center gap-1.5 text-xs font-medium text-muted"><ImagePlus className="size-7 text-brand-500" aria-hidden />Enviar imagem 16:9</span>}
                  {thumbUploading && <span className="absolute inset-0 grid place-items-center bg-white/80"><Loader2 className="size-6 animate-spin text-brand-600" aria-hidden /></span>}
                </button>
                <input ref={thumbInput} type="file" accept="image/*" className="sr-only" tabIndex={-1} onChange={(e) => { uploadThumb(e.target.files?.[0]); e.target.value = '' }} />
              </div>
              <FormField label="Título" required>{(a) => <input {...a} value={info.title} onChange={(e) => setField('title')(e.target.value)} className={cn(inputCls, 'font-semibold')} placeholder="Ex.: Liderança no varejo" />}</FormField>
              <FormField label="Descrição" required>{(a) => <textarea {...a} rows={4} value={info.description} onChange={(e) => setField('description')(e.target.value)} className={cn(inputCls, 'resize-y')} placeholder="O que o aluno vai aprender" />}</FormField>
              <FormField label="Categoria">{(a) => <input {...a} value={info.category} onChange={(e) => setField('category')(e.target.value)} className={inputCls} placeholder="Ex.: Gestão" />}</FormField>
              <ChoiceGroup label="Nível" options={COURSE_LEVELS} value={info.level} onChange={setField('level')} />
              <Toggle checked={info.certificateEnabled} onChange={setField('certificateEnabled')} label="Emitir certificado" description="Quem concluir 100% das aulas recebe o certificado." />
            </div>
          </Panel>
        </div>

        <div className="min-w-0 space-y-4">
          {sections.map((sec, si) => (
            <section key={sec.uid} className="overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-line/70">
              <header className="flex items-center gap-2 bg-canvas/60 px-4 py-3 sm:px-5">
                <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-navy text-xs font-bold text-white">{si + 1}</span>
                <input value={sec.title} onChange={(e) => patchSection(si, { title: e.target.value })} placeholder={`Nome do módulo ${si + 1}`}
                  className="min-w-0 flex-1 rounded-lg border-0 bg-transparent px-2 py-1.5 font-display text-base font-bold text-navy placeholder:text-muted/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-200" aria-label={`Nome do módulo ${si + 1}`} />
                <span className="hidden text-xs text-muted sm:inline">{sec.lessons.length} aulas</span>
                <IconBtn label="Mover módulo para cima" disabled={si === 0} onClick={() => setSections((ss) => swap(ss, si, si - 1))}><ArrowUp className="size-4" /></IconBtn>
                <IconBtn label="Mover módulo para baixo" disabled={si === sections.length - 1} onClick={() => setSections((ss) => swap(ss, si, si + 1))}><ArrowDown className="size-4" /></IconBtn>
                <IconBtn label="Remover módulo" danger onClick={() => removeSection(si)}><Trash2 className="size-4" /></IconBtn>
                <IconBtn label={sec.open ? 'Recolher módulo' : 'Expandir módulo'} onClick={() => patchSection(si, { open: !sec.open })}><ChevronDown className={cn('size-4 transition', sec.open && 'rotate-180')} /></IconBtn>
              </header>
              {sec.open && (
                <div className="space-y-2 p-3 sm:p-4">
                  {sec.lessons.map((les, li) => (
                    <LessonRow key={les.uid} les={les} index={li} total={sec.lessons.length} progress={progress[les.uid]}
                      onPatch={(p) => patchLesson(si, li, p)}
                      onMove={(d) => setSections((ss) => ss.map((s, i) => (i !== si ? s : { ...s, lessons: swap(s.lessons, li, li + d) })))}
                      onRemove={() => removeLesson(si, li)}
                      onError={(m) => toast.error(m)} />
                  ))}
                  <button type="button" onClick={() => patchSection(si, { lessons: [...sec.lessons, blankLesson()] })}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line py-3 text-sm font-semibold text-muted transition hover:border-brand-300 hover:text-brand-700">
                    <Plus className="size-4" aria-hidden /> Adicionar aula
                  </button>
                </div>
              )}
            </section>
          ))}

          <button type="button" onClick={() => setSections((ss) => [...ss, blankSection()])}
            className="flex w-full items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-brand-200 bg-brand-50/40 py-5 text-sm font-bold text-brand-700 transition hover:bg-brand-50">
            <Layers className="size-4" aria-hidden /> Adicionar módulo
          </button>

          {error && <Notice tone="error" title="Não foi possível salvar">{error}</Notice>}

          <div className="sticky bottom-0 z-20 -mx-4 border-t border-line bg-canvas/90 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border sm:bg-white/90 sm:shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm text-muted">Vídeos são enviados ao salvar.</span>
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => onClose(false)} disabled={saving}>Cancelar</Button>
                <Button onClick={save} disabled={saving}>{saving && <Loader2 className="size-4 animate-spin" aria-hidden />} {initialId ? 'Salvar alterações' : 'Criar curso'}</Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

function IconBtn({ label, onClick, disabled, danger, children }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} aria-label={label} title={label}
      className={cn('grid size-8 shrink-0 place-items-center rounded-lg text-muted transition disabled:opacity-30', danger ? 'hover:bg-red-50 hover:text-red-600' : 'hover:bg-white hover:text-ink')}>
      {children}
    </button>
  )
}

function LessonRow({ les, index, total, progress, onPatch, onMove, onRemove, onError }) {
  const fileRef = useRef(null)
  const hasVideo = les.videoFile || les.videoUrl
  return (
    <div className="rounded-2xl ring-1 ring-line">
      <div className="flex items-center gap-2 px-3 py-2">
        <PlayCircle className={cn('size-5 shrink-0', hasVideo ? 'text-brand-600' : 'text-muted/50')} aria-hidden />
        <input value={les.title} onChange={(e) => onPatch({ title: e.target.value })} placeholder={`Título da aula ${index + 1}`}
          className="min-w-0 flex-1 rounded-lg bg-transparent px-2 py-1.5 text-sm font-semibold text-ink placeholder:text-muted/60 focus:bg-canvas focus:outline-none" aria-label={`Título da aula ${index + 1}`} />
        {les.minutes && <span className="hidden items-center gap-1 text-xs text-muted sm:inline-flex"><Clock className="size-3.5" aria-hidden />{les.minutes} min</span>}
        {les.isFree && <span className="hidden rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 sm:inline">Grátis</span>}
        <IconBtn label="Mover aula para cima" disabled={index === 0} onClick={() => onMove(-1)}><ArrowUp className="size-4" /></IconBtn>
        <IconBtn label="Mover aula para baixo" disabled={index === total - 1} onClick={() => onMove(1)}><ArrowDown className="size-4" /></IconBtn>
        <IconBtn label="Remover aula" danger onClick={onRemove}><Trash2 className="size-4" /></IconBtn>
        <IconBtn label={les.open ? 'Recolher aula' : 'Editar detalhes da aula'} onClick={() => onPatch({ open: !les.open })}><ChevronDown className={cn('size-4 transition', les.open && 'rotate-180')} /></IconBtn>
      </div>
      {progress !== undefined && (
        <div className="px-4 pb-3">
          <div className="mb-1 flex justify-between text-xs text-muted"><span>Enviando vídeo…</span><span className="tabular-nums">{progress}%</span></div>
          <ProgressBar value={progress} label="Envio do vídeo" />
        </div>
      )}
      {les.open && (
        <div className="grid gap-4 border-t border-line/70 p-4 sm:grid-cols-2">
          <FormField label="Descrição" className="sm:col-span-2">{(a) => <input {...a} value={les.description} onChange={(e) => onPatch({ description: e.target.value })} className={inputCls} placeholder="Resumo da aula" />}</FormField>
          <div className="sm:col-span-2">
            <p className="mb-1.5 text-sm font-semibold text-ink">Vídeo</p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input value={les.videoUrl} onChange={(e) => onPatch({ videoUrl: e.target.value })} className={inputCls} placeholder="Cole um link (YouTube, Vimeo…)" aria-label="Link do vídeo" />
              <Button variant="secondary" onClick={() => fileRef.current?.click()} className="shrink-0"><FileVideo className="size-4" aria-hidden /> {les.videoFile ? 'Trocar arquivo' : 'Enviar arquivo'}</Button>
              <input ref={fileRef} type="file" accept="video/*" className="sr-only" tabIndex={-1} onChange={(e) => {
                const f = e.target.files?.[0]
                e.target.value = ''
                if (!f) return
                if (f.size > 500 * 1024 * 1024) { onError('O vídeo pode ter no máximo 500 MB.'); return }
                onPatch({ videoFile: f })
              }} />
            </div>
            {les.videoFile && <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-brand-700"><Video className="size-3.5" aria-hidden />{les.videoFile.name} · será enviado ao salvar</p>}
          </div>
          <FormField label="Duração (minutos)">{(a) => <input {...a} inputMode="decimal" value={les.minutes} onChange={(e) => onPatch({ minutes: e.target.value.replace(/[^\d.,]/g, '') })} className={inputCls} placeholder="Ex.: 12" />}</FormField>
          <div className="flex items-end">
            <Toggle className="w-full" checked={les.isFree} onChange={(v) => onPatch({ isFree: v })} label="Aula gratuita" description="Aberta como amostra." />
          </div>
        </div>
      )}
    </div>
  )
}

// ── Alunos ──────────────────────────────────────────────────

function CourseStats({ course, onBack }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    Promise.all([coursesApi.stats(course.id), coursesApi.students(course.id)])
      .then(([stats, students]) => setData({ stats, students: Array.isArray(students) ? students : students?.data || [] }))
      .catch((err) => { setError(err.message || 'Erro ao carregar os dados do curso.'); setData({ stats: null, students: [] }) })
  }, [course.id])
  const pct = (v) => (v != null ? `${Math.round(v)}%` : '—')
  return (
    <>
      <PageHeader eyebrow="Cursos" title={course.title} description="Matrículas e progresso dos alunos."
        actions={<Button variant="secondary" size="sm" onClick={onBack}><ArrowLeft className="size-4" aria-hidden /> Meus cursos</Button>} />
      {error && <Notice tone="error" className="mb-5">{error}</Notice>}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Alunos matriculados" value={data?.stats?.totalStudents ?? data?.students.length ?? 0} icon={Users} loading={!data} />
        <StatCard label="Taxa de conclusão" value={pct(data?.stats?.completionRate)} icon={Award} tone="emerald" loading={!data} />
        <StatCard label="Progresso médio" value={pct(data?.stats?.averageProgress)} icon={BarChart3} tone="amber" loading={!data} />
      </div>
      <Panel title="Alunos" icon={GraduationCap} bodyClassName="p-0">
        {!data ? <div className="p-5"><SkeletonRows rows={3} /></div> : data.students.length === 0 ? (
          <EmptyState compact icon={Users} title="Nenhum aluno matriculado" description="Divulgue o curso para começar a receber alunos." />
        ) : (
          <ul className="divide-y divide-line/70">
            {data.students.map((stu, i) => {
              const u = stu.user || stu.student || {}
              const name = u.fullName || u.name || u.email || 'Aluno'
              const p = Math.round(stu.progress || 0)
              return (
                <li key={stu.id || i} className="flex flex-wrap items-center gap-4 px-5 py-3.5 sm:px-6">
                  <Avatar name={name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-ink">{name}</p>
                    {stu.enrolledAt && <p className="text-xs text-muted">Desde {fmtDate(stu.enrolledAt)}</p>}
                  </div>
                  <div className="flex w-full items-center gap-3 sm:w-56">
                    <ProgressBar value={p} color={p >= 100 ? '#16a34a' : undefined} label={`Progresso de ${name}`} />
                    <span className={cn('w-11 text-right text-sm font-bold tabular-nums', p >= 100 ? 'text-emerald-600' : 'text-navy')}>{p}%</span>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </Panel>
    </>
  )
}
