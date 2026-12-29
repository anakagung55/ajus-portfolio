import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import { ArrowDown, ArrowUp, Check, ExternalLink, FileText, Pencil, Plus, Trash2 } from 'lucide-react'
import { useSite } from './use-site'
import { CopyInviteLink } from './components'
import {
  createCertificate,
  createExperience,
  createProject,
  deleteCertificate,
  deletePublicFile,
  deleteEndorsement,
  deleteExperience,
  deleteMessage,
  deleteProject,
  getCertificates,
  getEndorsements,
  getExperiences,
  getMessages,
  getProjects,
  getResumes,
  updateCertificate,
  updateEndorsement,
  updateExperience,
  updateMessage,
  updateProject,
  updateResume,
  uploadPublicFile,
} from './lib/api'
import { isSupabaseConfigured, supabase } from './lib/supabase'
import type {
  Certificate,
  CertificateInsert,
  CertificateMediaType,
  Endorsement,
  EndorsementStatus,
  Experience,
  ExperienceGalleryItem,
  ExperienceInsert,
  Message,
  MessageStatus,
  Project,
  ProjectCategory,
  ProjectInsert,
  ProjectAttachment,
  Resume,
} from './lib/types'

type AdminTab = 'inbox' | 'endorsements' | 'resumes' | 'projects' | 'experiences' | 'certificates'

export default function AdminPage() {
  const { t } = useSite()
  const [session, setSession] = useState<Session | null>(null)
  const [checkingSession, setCheckingSession] = useState(isSupabaseConfigured)
  const [tab, setTab] = useState<AdminTab>('inbox')
  const [error, setError] = useState('')
  const [email, setEmail] = useState('agungajus02@gmail.com')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const previousTitle = document.title
    const existingRobots = document.querySelector('meta[name="robots"]')
    const previousRobots = existingRobots?.getAttribute('content')
    const robots = existingRobots ?? document.createElement('meta')
    robots.setAttribute('name', 'robots')
    robots.setAttribute('content', 'noindex, nofollow')
    if (!existingRobots) document.head.appendChild(robots)
    document.title = 'Admin'
    return () => {
      document.title = previousTitle
      if (existingRobots && typeof previousRobots === 'string') robots.setAttribute('content', previousRobots)
      else robots.remove()
    }
  }, [])

  useEffect(() => {
    if (!supabase) return
    let active = true
    void supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!active) return
      if (sessionError) {
        console.error('Unable to restore admin session.', sessionError)
        setError(t('sessionCheckFailed'))
      } else if (data.session?.user.email?.toLowerCase() === 'agungajus02@gmail.com') {
        setSession(data.session)
      }
      setCheckingSession(false)
    })
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (active && nextSession?.user.email?.toLowerCase() === 'agungajus02@gmail.com') {
        setSession(nextSession)
      } else if (active) {
        setSession(null)
      }
    })
    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [t])

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    if (!supabase) return
    if (email.trim().toLowerCase() !== 'agungajus02@gmail.com') {
      setError(t('adminEmailOnly'))
      return
    }
    setBusy(true)
    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })
      if (authError) throw authError
      if (data.user?.email?.toLowerCase() !== 'agungajus02@gmail.com') {
        await supabase.auth.signOut()
        throw new Error(t('adminEmailRestriction'))
      }
      setSession(data.session)
    } catch (authError) {
      console.error('Admin sign-in failed.', authError)
      setError(authError instanceof Error ? authError.message : t('signInFailed'))
    } finally {
      setBusy(false)
    }
  }

  async function signOut() {
    setError('')
    if (!supabase) return
    const { error: signOutError } = await supabase.auth.signOut()
    if (signOutError) {
      console.error('Admin sign-out failed.', signOutError)
      setError(t('signOutFailed'))
    } else {
      setSession(null)
    }
  }

  if (checkingSession) {
    return <div className="page"><p className="mono-meta">VERIFYING SESSION…</p></div>
  }

  if (!session) {
    return (
      <div className="page admin-page">
        <div className="admin-login">
          <h1>{t('signInTitle')}</h1>
          <p>{isSupabaseConfigured ? t('adminNotice') : t('adminEnvironmentMissing')}</p>
          {isSupabaseConfigured && (
            <form className="dossier-form" onSubmit={(event) => void signIn(event)}>
              <label className="form-field"><span>Email</span><input autoComplete="username" onChange={(event) => setEmail(event.target.value)} required type="email" value={email} /></label>
              <label className="form-field"><span>Password</span><input autoComplete="current-password" onChange={(event) => setPassword(event.target.value)} required type="password" value={password} /></label>
              {error && <p className="form-feedback error" role="alert">{error}</p>}
              <button className="button-link" disabled={busy} type="submit">{busy ? '…' : t('signIn')}</button>
            </form>
          )}
        </div>
      </div>
    )
  }

  const tabs: { id: AdminTab; label: string }[] = [
    { id: 'inbox', label: t('inbox') },
    { id: 'endorsements', label: t('reviewTab') },
    { id: 'resumes', label: t('cvManager') },
    { id: 'projects', label: t('projectsCms') },
    { id: 'experiences', label: t('experiencesCms') },
    { id: 'certificates', label: t('certificatesCms') },
  ]

  return (
    <div className="page admin-page">
      <div className="admin-heading">
        <div><h1>Admin</h1></div>
        <button className="button-link secondary" onClick={() => void signOut()} type="button">{t('signOut')}</button>
      </div>
      {error && <p className="form-feedback error" role="alert">{error}</p>}
      <div aria-label="Admin sections" className="admin-tabs" role="tablist">
        {tabs.map((item) => (
          <button
            aria-selected={tab === item.id}
            className={tab === item.id ? 'active' : ''}
            key={item.id}
            onClick={() => setTab(item.id)}
            role="tab"
            type="button"
          >{item.label}</button>
        ))}
      </div>
      <div className="admin-tab-panel" role="tabpanel">
        {tab === 'inbox' && <InboxTab />}
        {tab === 'endorsements' && <EndorsementsTab />}
        {tab === 'resumes' && <ResumesTab />}
        {tab === 'projects' && <ProjectsTab />}
        {tab === 'experiences' && <ExperiencesTab />}
        {tab === 'certificates' && <CertificatesTab />}
      </div>
    </div>
  )
}

function InboxTab() {
  const { t } = useSite()
  const [filter, setFilter] = useState<MessageStatus | 'all'>('all')
  const [items, setItems] = useState<Message[]>([])
  const [source, setSource] = useState<'remote' | 'local' | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    let active = true
    getMessages(filter).then((result) => {
      if (active) {
        setItems(result.data)
        setSource(result.source)
        setError('')
      }
    }).catch((loadError: unknown) => {
      console.error('Unable to load inbox.', loadError)
      if (active)       setError(t('messagesLoadFailed'))
    })
    return () => { active = false }
  }, [filter, refresh, t])

  async function changeStatus(id: string, status: MessageStatus) {
    try {
      const result = await updateMessage(id, status)
      setNotice(result === 'local' ? t('savedLocally') : '')
      setRefresh((value) => value + 1)
    } catch (actionError) {
      console.error('Unable to update message status.', actionError)
      setError(t('messageUpdateFailed'))
    }
  }

  async function remove(id: string) {
    if (!window.confirm(t('deleteMessageConfirm'))) return
    try {
      const result = await deleteMessage(id)
      setNotice(result === 'local' ? t('savedLocally') : '')
      setRefresh((value) => value + 1)
    } catch (actionError) {
      console.error('Unable to delete message.', actionError)
      setError(t('messageDeleteFailed'))
    }
  }

  return (
    <section>
      <div className="admin-section-heading">
        <h2>{t('inbox')}</h2>
        <select aria-label="Filter inbox" onChange={(event) => setFilter(event.target.value as MessageStatus | 'all')} value={filter}>
          {(['all', 'unread', 'read', 'archived'] as const).map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </div>
      <LocalSource source={source} />
      {notice && <p className="form-feedback success">{notice}</p>}
      {error && <p className="form-feedback error">{error}</p>}
      <div className="admin-record-list">
        {items.map((message) => (
          <article className="admin-record" key={message.id}>
            <div className="admin-record-top">
              <div><h3>{message.subject || t('noSubject')}</h3><span>{message.sender_name} · <a href={`mailto:${message.sender_email}`}>{message.sender_email}</a>{message.company && ` · ${message.company}`}</span></div>
              <span className={`status-tag status-${message.status}`}>{message.status}</span>
            </div>
            <p className="admin-message-body">{message.body}</p>
            <div className="admin-record-actions">
              <span className="mono-meta">{formatAdminDate(message.created_at)}</span>
              <a className="small-action" href={`mailto:${message.sender_email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`}>{t('reply')}</a>
              {message.status !== 'read' && <button className="small-action" onClick={() => void changeStatus(message.id, 'read')} type="button">{t('markRead')}</button>}
              {message.status !== 'archived' && <button className="small-action" onClick={() => void changeStatus(message.id, 'archived')} type="button">{t('archive')}</button>}
              <button className="small-action danger-action" onClick={() => void remove(message.id)} type="button">{t('delete')}</button>
            </div>
          </article>
        ))}
        {items.length === 0 && <p className="empty-state">{t('noMessages')}</p>}
      </div>
    </section>
  )
}

function EndorsementsTab() {
  const { t } = useSite()
  const [filter, setFilter] = useState<EndorsementStatus>('pending')
  const [items, setItems] = useState<Endorsement[]>([])
  const [source, setSource] = useState<'remote' | 'local' | null>(null)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    let active = true
    getEndorsements(filter).then((result) => {
      if (active) {
        setItems(result.data)
        setSource(result.source)
      }
    }).catch((loadError: unknown) => {
      console.error('Unable to load endorsements in admin.', loadError)
      if (active)       setError(t('endorsementsLoadFailed'))
    })
    return () => { active = false }
  }, [filter, refresh, t])

  async function setStatus(id: string, status: EndorsementStatus) {
    try {
      const result = await updateEndorsement(id, status)
      setNotice(result === 'local' ? t('savedLocally') : '')
      setRefresh((value) => value + 1)
    } catch (actionError) {
      console.error('Unable to update endorsement.', actionError)
      setError(t('endorsementUpdateFailed'))
    }
  }

  async function remove(id: string) {
    if (!window.confirm(t('deleteRecommendationConfirm'))) return
    try {
      const result = await deleteEndorsement(id)
      setNotice(result === 'local' ? t('savedLocally') : '')
      setRefresh((value) => value + 1)
    } catch (actionError) {
      console.error('Unable to delete endorsement.', actionError)
      setError(t('endorsementDeleteFailed'))
    }
  }

  return (
    <section>
      <div className="admin-section-heading">
        <h2>{t('reviewTab')}</h2>
        <div className="admin-heading-actions">
          <CopyInviteLink />
          <select aria-label="Filter endorsements" onChange={(event) => setFilter(event.target.value as EndorsementStatus)} value={filter}>
            {(['pending', 'approved', 'rejected'] as const).map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </div>
      </div>
      <LocalSource source={source} />
      {notice && <p className="form-feedback success">{notice}</p>}
      {error && <p className="form-feedback error">{error}</p>}
      <div className="admin-record-list">
        {items.map((item) => (
          <article className="admin-record" key={item.id}>
            <div className="admin-record-top"><div><h3>{item.author_name}</h3><span>{item.author_role}{item.company && ` · ${item.company}`} · {item.relationship}</span></div><span className={`status-tag status-${item.status}`}>{item.status}</span></div>
            <p className="admin-message-body">{item.message}</p>
            {item.linkedin_url && <a className="text-link" href={item.linkedin_url} rel="noreferrer" target="_blank">LinkedIn <ExternalLink size={13} /></a>}
            <div className="admin-record-actions">
              <span className="mono-meta">{formatAdminDate(item.created_at)}</span>
              {item.status !== 'approved' && <button className="small-action" onClick={() => void setStatus(item.id, 'approved')} type="button"><Check size={14} />{t('approve')}</button>}
              {item.status !== 'rejected' && <button className="small-action" onClick={() => void setStatus(item.id, 'rejected')} type="button">{t('reject')}</button>}
              <button className="small-action danger-action" onClick={() => void remove(item.id)} type="button">{t('delete')}</button>
            </div>
          </article>
        ))}
        {items.length === 0 && <p className="empty-state">{t('noEndorsements')}</p>}
      </div>
    </section>
  )
}

function ResumesTab() {
  const { t } = useSite()
  const [resumes, setResumes] = useState<Resume[]>([])
  const [source, setSource] = useState<'remote' | 'local' | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    let active = true
    getResumes().then((result) => {
      if (active) {
        setResumes(result.data)
        setSource(result.source)
      }
    }).catch((loadError: unknown) => {
      console.error('Unable to load CV records.', loadError)
      if (active)       setError(t('resumesLoadFailed'))
    })
    return () => { active = false }
  }, [refresh, t])

  async function upload(resume: Resume, file: File | undefined) {
    setNotice('')
    setError('')
    if (!file) return
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setError(t('pdfOnly'))
      return
    }
    try {
      const path = `${resume.slug}/${Date.now()}-${safeFilename(file.name)}`
      const result = await uploadPublicFile('cv-files', path, file)
      const sourceResult = await updateResume(resume.slug, {
        file_path: result.data.path,
        file_url: result.data.url,
        updated_at: new Date().toISOString(),
      })
      setNotice(sourceResult === 'local' ? t('savedLocally') : t('updatedCv'))
      setRefresh((value) => value + 1)
    } catch (uploadError) {
      console.error('CV upload failed.', uploadError)
      setError(uploadError instanceof Error ? uploadError.message : t('pdfUploadFailed'))
    }
  }

  return (
    <section>
      <div className="admin-section-heading"><h2>{t('cvManager')}</h2><span className="mono-meta">STORAGE / CV-FILES</span></div>
      <LocalSource source={source} />
      {notice && <p className="form-feedback success">{notice}</p>}
      {error && <p className="form-feedback error">{error}</p>}
      <div className="resume-admin-list">
        {resumes.map((resume) => (
          <article className="resume-admin-row" key={resume.slug}>
            <FileText aria-hidden="true" size={19} />
            <div className="resume-admin-info">
              <strong>{resume.label}</strong>
              <span className="mono-meta">{resume.download_count} {t('downloads')} · {resume.updated_at ? formatAdminDate(resume.updated_at) : t('notUpdated')}</span>
              {resume.file_url && <a className="text-link" href={resume.file_url} rel="noreferrer" target="_blank">{t('previewOpen')} <ExternalLink size={13} /></a>}
            </div>
            <label className="upload-control">
              <span>{t('uploadPdf')}</span>
              <input accept=".pdf,application/pdf" onChange={(event) => void upload(resume, event.target.files?.[0])} type="file" />
            </label>
          </article>
        ))}
      </div>
    </section>
  )
}

function ExperiencesTab() {
  const { t } = useSite()
  const [items, setItems] = useState<Experience[]>([])
  const [source, setSource] = useState<'remote' | 'local' | null>(null)
  const [selected, setSelected] = useState<Experience | null>(null)
  const [editing, setEditing] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    let active = true
    getExperiences({ published: false }).then((result) => {
      if (active) {
        setItems(result.data)
        setSource(result.source)
        setError('')
      }
    }).catch((loadError: unknown) => {
      console.error('Unable to load experience records in CMS.', loadError)
      if (active) setError(t('experienceLoadFailed'))
    })
    return () => { active = false }
  }, [refresh, t])

  async function remove(item: Experience) {
    if (!window.confirm(`${t('deleteExperienceConfirm')} (${item.company})`)) return
    try {
      const result = await deleteExperience(item.id)
      setNotice(result === 'local' ? t('savedLocally') : t('deletedExperience'))
      setRefresh((value) => value + 1)
    } catch (deleteError) {
      console.error('Unable to delete experience.', deleteError)
      setError(t('experienceDeleteFailed'))
    }
  }

  return (
    <section>
      <div className="admin-section-heading">
        <h2>{t('experiencesCms')}</h2>
        <button className="button-link" onClick={() => { setSelected(null); setEditing(true) }} type="button"><Plus size={15} />{t('createExperience')}</button>
      </div>
      <LocalSource source={source} />
      {notice && <p className="form-feedback success">{notice}</p>}
      {error && <p className="form-feedback error" role="alert">{error}</p>}
      <div className="project-admin-list">
        {items.map((item) => (
          <article className="project-admin-row" key={item.id}>
            <div className="project-admin-info">
              <strong>{item.company}</strong>
              <span className="mono-meta">/{item.slug} · {item.period_label}</span>
            </div>
            <span className={`status-tag ${item.is_published ? 'status-approved' : 'status-archived'}`}>{item.is_published ? t('published') : t('draft')}</span>
            <div className="admin-record-actions">
              <button aria-label={`${t('edit')} ${item.company}`} className="small-action" onClick={() => { setSelected(item); setEditing(true) }} type="button"><Pencil size={14} />{t('edit')}</button>
              <button aria-label={`${t('delete')} ${item.company}`} className="small-action danger-action" onClick={() => void remove(item)} type="button"><Trash2 size={14} />{t('delete')}</button>
            </div>
          </article>
        ))}
        {items.length === 0 && <p className="empty-state">{t('noExperienceRecords')}</p>}
      </div>
      {editing && (
        <ExperienceEditor
          key={selected?.id ?? 'new-experience'}
          onCancel={() => setEditing(false)}
          onSaved={(message) => {
            setEditing(false)
            setNotice(message)
            setRefresh((value) => value + 1)
          }}
          experience={selected}
        />
      )}
    </section>
  )
}

function ExperienceEditor({
  experience,
  onCancel,
  onSaved,
}: {
  experience: Experience | null
  onCancel: () => void
  onSaved: (message: string) => void
}) {
  const { t } = useSite()
  const [slug, setSlug] = useState(experience?.slug ?? '')
  const [logoUrl, setLogoUrl] = useState(experience?.logo_url ?? null)
  const [gallery, setGallery] = useState<ExperienceGalleryItem[]>(experience?.gallery ?? [])
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  async function uploadLogo(file: File | undefined) {
    if (!file) return
    const extension = file.name.split('.').pop()?.toLowerCase()
    if (!['png', 'jpg', 'jpeg', 'webp'].includes(extension ?? '')) {
      setError(t('imagePdfOnly'))
      return
    }
    if (!slug.trim()) {
      setError('Enter an experience slug before uploading a logo.')
      return
    }
    setError('')
    try {
      const result = await uploadPublicFile('experience-media', `${safeFilename(slug)}/logo-${Date.now()}-${safeFilename(file.name)}`, file)
      setLogoUrl(result.data.url)
    } catch (uploadError) {
      console.error('Experience logo upload failed.', uploadError)
      setError(uploadError instanceof Error ? uploadError.message : t('imagePdfOnly'))
    }
  }

  async function uploadPhotos(files: FileList | null) {
    const selectedFiles = Array.from(files ?? [])
    if (selectedFiles.length === 0) return
    if (!slug.trim()) {
      setError('Enter an experience slug before uploading role photos.')
      return
    }
    setError('')
    setUploading(true)
    try {
      for (const file of selectedFiles) {
        const extension = file.name.split('.').pop()?.toLowerCase()
        if (!['png', 'jpg', 'jpeg', 'webp'].includes(extension ?? '')) throw new Error(t('imagePdfOnly'))
        const result = await uploadPublicFile(
          'experience-media',
          `${safeFilename(slug)}/gallery/${Date.now()}-${crypto.randomUUID()}-${safeFilename(file.name)}`,
          file,
        )
        setGallery((current) => [...current, { url: result.data.url, path: result.data.path, caption: '' }])
      }
    } catch (uploadError) {
      console.error('Experience photo upload failed.', uploadError)
      setError(uploadError instanceof Error ? uploadError.message : t('imagePdfOnly'))
    } finally {
      setUploading(false)
    }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    const form = new FormData(event.currentTarget)
    const startYear = Number(form.get('start_year'))
    const endYearValue = String(form.get('end_year') ?? '').trim()
    const endYear = endYearValue ? Number(endYearValue) : null
    if (!Number.isInteger(startYear) || startYear < 1900 || (endYear !== null && (!Number.isInteger(endYear) || endYear < startYear))) {
      setError('Enter a valid start year and an end year that is not earlier.')
      return
    }
    const splitLines = (key: string) => String(form.get(key) ?? '').split(/\r?\n/).map((value) => value.trim()).filter(Boolean)
    const splitComma = (key: string) => String(form.get(key) ?? '').split(',').map((value) => value.trim()).filter(Boolean)
    const record: ExperienceInsert = {
      slug: String(form.get('slug') ?? '').trim().toLowerCase(),
      company: String(form.get('company') ?? '').trim(),
      location: String(form.get('location') ?? '').trim(),
      employment_type: String(form.get('employment_type') ?? '').trim(),
      role_en: String(form.get('role_en') ?? '').trim(),
      role_id: String(form.get('role_id') ?? '').trim(),
      summary_en: String(form.get('summary_en') ?? '').trim(),
      summary_id: String(form.get('summary_id') ?? '').trim(),
      highlights_en: splitLines('highlights_en'),
      highlights_id: splitLines('highlights_id'),
      tools: splitComma('tools'),
      period_label: String(form.get('period_label') ?? '').trim(),
      start_year: startYear,
      end_year: endYear,
      logo_url: logoUrl,
      gallery,
      company_url: String(form.get('company_url') ?? '').trim() || null,
      related_project_slug: String(form.get('related_project_slug') ?? '').trim() || null,
      sort_order: Number(form.get('sort_order')) || 0,
      is_published: form.get('is_published') === 'on',
    }
    setBusy(true)
    try {
      const result = experience
        ? await updateExperience(experience.id, record)
        : await createExperience(record)
      onSaved(result.source === 'local' ? t('savedLocally') : t('savedExperience'))
    } catch (saveError) {
      console.error('Unable to save experience.', saveError)
      setError(saveError instanceof Error ? saveError.message : t('experienceSaveFailed'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="project-editor dossier-form" onSubmit={(event) => void save(event)}>
      <div className="admin-section-heading">
        <h3>{experience ? `${t('edit')}: ${experience.company}` : t('createExperience')}</h3>
        <button className="small-action" onClick={onCancel} type="button">{t('cancel')}</button>
      </div>
      <div className="form-grid">
        <label className="form-field"><span>Slug</span><input defaultValue={experience?.slug ?? ''} name="slug" onChange={(event) => setSlug(event.target.value)} required /></label>
        <Field defaultValue={String(experience?.sort_order ?? 0)} label={t('sortOrder')} name="sort_order" type="number" />
        <Field defaultValue={experience?.company ?? ''} label={t('company')} name="company" required />
        <Field defaultValue={experience?.location ?? ''} label="Location" name="location" required />
        <Field defaultValue={experience?.employment_type ?? ''} label={t('employmentType')} name="employment_type" required />
        <Field defaultValue={experience?.period_label ?? ''} label="Period label" name="period_label" required />
        <Field defaultValue={String(experience?.start_year ?? '')} label={t('startYear')} name="start_year" required type="number" />
        <Field defaultValue={experience?.end_year === null || experience?.end_year === undefined ? '' : String(experience.end_year)} label={t('endYear')} name="end_year" type="number" />
        <Field defaultValue={experience?.role_en ?? ''} label="Role (EN)" name="role_en" required />
        <Field defaultValue={experience?.role_id ?? ''} label="Role (ID)" name="role_id" required />
        <TextField defaultValue={experience?.summary_en ?? ''} label="Summary (EN)" name="summary_en" />
        <TextField defaultValue={experience?.summary_id ?? ''} label="Summary (ID)" name="summary_id" />
        <TextField defaultValue={(experience?.highlights_en ?? []).join('\n')} label="Highlights (EN, one per line)" name="highlights_en" />
        <TextField defaultValue={(experience?.highlights_id ?? []).join('\n')} label="Highlights (ID, one per line)" name="highlights_id" />
        <TextField defaultValue={(experience?.tools ?? []).join(', ')} label={`${t('tools')} (comma-separated)`} name="tools" />
        <Field defaultValue={experience?.company_url ?? ''} label={t('companyUrl')} name="company_url" type="url" />
        <Field defaultValue={experience?.related_project_slug ?? ''} label={t('relatedProject')} name="related_project_slug" />
        <label className="upload-control form-field-wide">
          <span>{t('uploadLogo')}</span>
          <input accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp" onChange={(event) => void uploadLogo(event.target.files?.[0])} type="file" />
        </label>
        {logoUrl && (
          <div className="experience-logo-admin form-field-wide">
            <img alt="Company logo preview" src={logoUrl} />
            <button className="small-action danger-action" onClick={() => setLogoUrl(null)} type="button">{t('delete')}</button>
          </div>
        )}
        <label className="upload-control form-field-wide">
          <span>{uploading ? '…' : t('uploadGallery')}</span>
          <input accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp" disabled={uploading} multiple onChange={(event) => { void uploadPhotos(event.target.files); event.target.value = '' }} type="file" />
        </label>
        {gallery.map((photo, index) => (
          <div className="experience-gallery-admin form-field-wide" key={photo.path ?? photo.url}>
            <img alt={photo.caption || `Role photo ${index + 1}`} src={photo.url} />
            <label className="form-field">
              <span>{t('caption')}</span>
              <input
                onChange={(event) => setGallery((current) => current.map((item, photoIndex) =>
                  photoIndex === index ? { ...item, caption: event.target.value } : item))}
                value={photo.caption ?? ''}
              />
            </label>
            <button className="small-action danger-action" onClick={() => setGallery((current) => current.filter((_, photoIndex) => photoIndex !== index))} type="button">{t('delete')}</button>
          </div>
        ))}
        <label className="compact-check"><input defaultChecked={experience?.is_published ?? false} name="is_published" type="checkbox" />{t('published')}</label>
      </div>
      {error && <p className="form-feedback error" role="alert">{error}</p>}
      <div className="form-actions"><button className="button-link" disabled={busy || uploading} type="submit">{busy ? '…' : t('save')}</button><button className="button-link secondary" onClick={onCancel} type="button">{t('cancel')}</button></div>
    </form>
  )
}

function CertificatesTab() {
  const { t } = useSite()
  const [items, setItems] = useState<Certificate[]>([])
  const [source, setSource] = useState<'remote' | 'local' | null>(null)
  const [selected, setSelected] = useState<Certificate | null>(null)
  const [editing, setEditing] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    let active = true
    getCertificates({ published: false }).then((result) => {
      if (active) {
        setItems(result.data)
        setSource(result.source)
        setError('')
      }
    }).catch((loadError: unknown) => {
      console.error('Unable to load certificates in CMS.', loadError)
      if (active) setError(t('certificateLoadFailed'))
    })
    return () => { active = false }
  }, [refresh, t])

  async function remove(item: Certificate) {
    if (!window.confirm(`${t('deleteCertificateConfirm')} (${item.title})`)) return
    try {
      const result = await deleteCertificate(item.id)
      setNotice(result === 'local' ? t('savedLocally') : t('deletedCertificate'))
      setRefresh((value) => value + 1)
    } catch (deleteError) {
      console.error('Unable to delete certificate.', deleteError)
      setError(t('certificateDeleteFailed'))
    }
  }

  return (
    <section>
      <div className="admin-section-heading">
        <h2>{t('certificatesCms')}</h2>
        <button className="button-link" onClick={() => { setSelected(null); setEditing(true) }} type="button"><Plus size={15} />{t('createCertificate')}</button>
      </div>
      <LocalSource source={source} />
      {notice && <p className="form-feedback success">{notice}</p>}
      {error && <p className="form-feedback error" role="alert">{error}</p>}
      <div className="project-admin-list">
        {items.map((item) => (
          <article className="project-admin-row" key={item.id}>
            <div className="project-admin-info">
              <strong>{item.title}</strong>
              <span className="mono-meta">/{item.slug} · {item.issuer} · {item.category}</span>
            </div>
            <span className={`status-tag ${item.is_published ? 'status-approved' : 'status-archived'}`}>{item.is_published ? t('published') : t('draft')}</span>
            <div className="admin-record-actions">
              <button aria-label={`${t('edit')} ${item.title}`} className="small-action" onClick={() => { setSelected(item); setEditing(true) }} type="button"><Pencil size={14} />{t('edit')}</button>
              <button aria-label={`${t('delete')} ${item.title}`} className="small-action danger-action" onClick={() => void remove(item)} type="button"><Trash2 size={14} />{t('delete')}</button>
            </div>
          </article>
        ))}
        {items.length === 0 && <p className="empty-state">{t('noCertificateRecords')}</p>}
      </div>
      {editing && (
        <CertificateEditor
          certificate={selected}
          key={selected?.id ?? 'new-certificate'}
          onCancel={() => setEditing(false)}
          onSaved={(message) => {
            setEditing(false)
            setNotice(message)
            setRefresh((value) => value + 1)
          }}
        />
      )}
    </section>
  )
}

function CertificateEditor({
  certificate,
  onCancel,
  onSaved,
}: {
  certificate: Certificate | null
  onCancel: () => void
  onSaved: (message: string) => void
}) {
  const { t } = useSite()
  const [slug, setSlug] = useState(certificate?.slug ?? '')
  const [mediaUrl, setMediaUrl] = useState(certificate?.media_url ?? null)
  const [mediaType, setMediaType] = useState<CertificateMediaType | null>(certificate?.media_type ?? null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function uploadMedia(file: File | undefined) {
    if (!file) return
    const extension = file.name.split('.').pop()?.toLowerCase()
    const type: CertificateMediaType | null = extension === 'pdf'
      ? 'pdf'
      : ['png', 'jpg', 'jpeg', 'webp'].includes(extension ?? '') ? 'image' : null
    if (!type) {
      setError(t('imagePdfOnly'))
      return
    }
    if (!slug.trim()) {
      setError('Enter a certificate slug before uploading media.')
      return
    }
    setError('')
    try {
      const result = await uploadPublicFile(
        'certificate-media',
        `${safeFilename(slug)}/${Date.now()}-${safeFilename(file.name)}`,
        file,
      )
      setMediaUrl(result.data.url)
      setMediaType(type)
    } catch (uploadError) {
      console.error('Certificate media upload failed.', uploadError)
      setError(uploadError instanceof Error ? uploadError.message : t('imagePdfOnly'))
    }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setBusy(true)
    const form = new FormData(event.currentTarget)
    const record: CertificateInsert = {
      slug: String(form.get('slug') ?? '').trim().toLowerCase(),
      title: String(form.get('title') ?? '').trim(),
      issuer: String(form.get('issuer') ?? '').trim(),
      category: String(form.get('category') ?? '').trim(),
      issue_date: String(form.get('issue_date') ?? '').trim(),
      credential_id: String(form.get('credential_id') ?? '').trim() || null,
      credential_url: String(form.get('credential_url') ?? '').trim() || null,
      media_url: mediaUrl,
      media_type: mediaType,
      description_en: String(form.get('description_en') ?? '').trim(),
      description_id: String(form.get('description_id') ?? '').trim(),
      sort_order: Number(form.get('sort_order')) || 0,
      is_published: form.get('is_published') === 'on',
    }
    try {
      const result = certificate
        ? await updateCertificate(certificate.id, record)
        : await createCertificate(record)
      onSaved(result.source === 'local' ? t('savedLocally') : t('savedCertificate'))
    } catch (saveError) {
      console.error('Unable to save certificate.', saveError)
      setError(saveError instanceof Error ? saveError.message : t('certificateSaveFailed'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="project-editor dossier-form" onSubmit={(event) => void save(event)}>
      <div className="admin-section-heading">
        <h3>{certificate ? `${t('edit')}: ${certificate.title}` : t('createCertificate')}</h3>
        <button className="small-action" onClick={onCancel} type="button">{t('cancel')}</button>
      </div>
      <div className="form-grid">
        <label className="form-field"><span>Slug</span><input defaultValue={certificate?.slug ?? ''} name="slug" onChange={(event) => setSlug(event.target.value)} required /></label>
        <Field defaultValue={String(certificate?.sort_order ?? 0)} label={t('sortOrder')} name="sort_order" type="number" />
        <Field defaultValue={certificate?.title ?? ''} label="Title" name="title" required />
        <Field defaultValue={certificate?.issuer ?? ''} label="Issuer" name="issuer" required />
        <Field defaultValue={certificate?.category ?? ''} label={t('categoryName')} name="category" required />
        <Field defaultValue={certificate?.issue_date ?? ''} label={t('issueDate')} name="issue_date" />
        <Field defaultValue={certificate?.credential_id ?? ''} label={t('credentialId')} name="credential_id" />
        <Field defaultValue={certificate?.credential_url ?? ''} label={t('credentialUrl')} name="credential_url" type="url" />
        <TextField defaultValue={certificate?.description_en ?? ''} label="Description (EN)" name="description_en" />
        <TextField defaultValue={certificate?.description_id ?? ''} label="Description (ID)" name="description_id" />
        <label className="upload-control form-field-wide">
          <span>{t('uploadCertificateMedia')}</span>
          <input accept=".png,.jpg,.jpeg,.webp,.pdf,image/png,image/jpeg,image/webp,application/pdf" onChange={(event) => void uploadMedia(event.target.files?.[0])} type="file" />
        </label>
        {mediaUrl && (
          <div className="certificate-media-admin form-field-wide">
            {mediaType === 'image' ? <img alt="Certificate media preview" src={mediaUrl} /> : <FileText aria-hidden="true" size={25} />}
            <a className="text-link" href={mediaUrl} rel="noreferrer" target="_blank">{t('previewOpen')} <ExternalLink size={13} /></a>
            <button className="small-action danger-action" onClick={() => { setMediaUrl(null); setMediaType(null) }} type="button">{t('delete')}</button>
          </div>
        )}
        <label className="compact-check"><input defaultChecked={certificate?.is_published ?? false} name="is_published" type="checkbox" />{t('published')}</label>
      </div>
      {error && <p className="form-feedback error" role="alert">{error}</p>}
      <div className="form-actions"><button className="button-link" disabled={busy} type="submit">{busy ? '…' : t('save')}</button><button className="button-link secondary" onClick={onCancel} type="button">{t('cancel')}</button></div>
    </form>
  )
}

type ProjectDraft = {
  slug: string
  title_en: string
  title_id: string
  summary_en: string
  summary_id: string
  problem_en: string
  problem_id: string
  architecture_en: string
  architecture_id: string
  deliverables_en: string
  deliverables_id: string
  category: ProjectCategory
  period: string
  tech_stack: string
  repo_url: string
  live_url: string
  sort_order: string
  is_featured: boolean
  is_published: boolean
}

function ProjectsTab() {
  const { t } = useSite()
  const [projects, setProjects] = useState<Project[]>([])
  const [source, setSource] = useState<'remote' | 'local' | null>(null)
  const [selected, setSelected] = useState<Project | null>(null)
  const [editing, setEditing] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    let active = true
    getProjects({ published: false }).then((result) => {
      if (active) {
        setProjects(result.data)
        setSource(result.source)
      }
    }).catch((loadError: unknown) => {
      console.error('Unable to load projects for CMS.', loadError)
      if (active)       setError(t('projectLoadFailed'))
    })
    return () => { active = false }
  }, [refresh, t])

  async function toggleProject(project: Project, field: 'is_featured' | 'is_published') {
    try {
      const result = await updateProject(project.id, { [field]: !project[field] })
      setNotice(result.source === 'local' ? t('savedLocally') : t('updatedProject'))
      setRefresh((value) => value + 1)
    } catch (actionError) {
      console.error('Unable to update project flags.', actionError)
      setError(t('projectUpdateFailed'))
    }
  }

  async function remove(project: Project) {
    if (!window.confirm(`${t('deleteProjectConfirm')} (${project.title_en})`)) return
    try {
      const result = await deleteProject(project.id)
      setNotice(result === 'local' ? t('savedLocally') : t('deletedProject'))
      setRefresh((value) => value + 1)
    } catch (actionError) {
      console.error('Unable to delete project.', actionError)
      setError(t('projectDeleteFailed'))
    }
  }

  async function uploadCover(project: Project, file: File | undefined) {
    if (!file) return
    setError('')
    try {
      const result = await uploadPublicFile('project-media', `${project.slug}/${Date.now()}-${safeFilename(file.name)}`, file)
      const saved = await updateProject(project.id, { cover_url: result.data.url })
      setNotice(saved.source === 'local' ? t('savedLocally') : t('updatedCover'))
      setRefresh((value) => value + 1)
    } catch (uploadError) {
      console.error('Project cover upload failed.', uploadError)
      setError(uploadError instanceof Error ? uploadError.message : t('coverUploadFailed'))
    }
  }

  return (
    <section>
      <div className="admin-section-heading">
        <h2>{t('projectsCms')}</h2>
        <button className="button-link" onClick={() => { setSelected(null); setEditing(true) }} type="button"><Plus size={15} />{t('createProject')}</button>
      </div>
      <LocalSource source={source} />
      {notice && <p className="form-feedback success">{notice}</p>}
      {error && <p className="form-feedback error">{error}</p>}
      <div className="project-admin-list">
        {projects.map((project) => (
          <article className="project-admin-row" key={project.id}>
            <div className="project-admin-info">
              <strong>{project.title_en}</strong><span className="mono-meta">/{project.slug} · {project.category}</span>
            </div>
            <label className="compact-check"><input checked={project.is_featured} onChange={() => void toggleProject(project, 'is_featured')} type="checkbox" />{t('featuredFlag')}</label>
            <label className="compact-check"><input checked={project.is_published} onChange={() => void toggleProject(project, 'is_published')} type="checkbox" />{t('published')}</label>
            <div className="admin-record-actions">
              <label className="upload-control upload-compact"><span>{t('uploadCover')}</span><input accept="image/*" onChange={(event) => void uploadCover(project, event.target.files?.[0])} type="file" /></label>
              <button aria-label={`${t('edit')} ${project.title_en}`} className="small-action" onClick={() => { setSelected(project); setEditing(true) }} type="button"><Pencil size={14} />{t('edit')}</button>
              <button aria-label={`${t('delete')} ${project.title_en}`} className="small-action danger-action" onClick={() => void remove(project)} type="button"><Trash2 size={14} />{t('delete')}</button>
            </div>
          </article>
        ))}
      </div>
      {editing && (
        <ProjectEditor
          key={selected?.id ?? 'new-project'}
          onCancel={() => setEditing(false)}
          onSaved={(message) => {
            setEditing(false)
            setNotice(message)
            setRefresh((value) => value + 1)
          }}
          project={selected}
        />
      )}
    </section>
  )
}

function ProjectEditor({
  project,
  onCancel,
  onSaved,
}: {
  project: Project | null
  onCancel: () => void
  onSaved: (message: string) => void
}) {
  const { t } = useSite()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [cover, setCover] = useState<File | undefined>()
  const [attachments, setAttachments] = useState<ProjectAttachment[]>(project?.attachments ?? [])
  const [draftSlug, setDraftSlug] = useState(project?.slug ?? '')
  const [uploadingAttachments, setUploadingAttachments] = useState(false)

  function draftValue(key: keyof ProjectDraft): string | boolean {
    if (!project) return key === 'category' ? 'data-bi' : key === 'is_featured' || key === 'is_published' ? false : ''
    const value = project[key as keyof Project]
    if (key === 'deliverables_en' || key === 'deliverables_id' || key === 'tech_stack') {
      return (value as string[]).join('\n')
    }
    return value as string | boolean
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setBusy(true)
    const form = new FormData(event.currentTarget)
    const split = (value: FormDataEntryValue | null) =>
      String(value ?? '').split(/[,\n]/).map((item) => item.trim()).filter(Boolean)
    const insert: ProjectInsert = {
      slug: String(form.get('slug') ?? '').trim().toLowerCase(),
      title_en: String(form.get('title_en') ?? '').trim(),
      title_id: String(form.get('title_id') ?? '').trim(),
      summary_en: String(form.get('summary_en') ?? '').trim(),
      summary_id: String(form.get('summary_id') ?? '').trim(),
      problem_en: String(form.get('problem_en') ?? '').trim(),
      problem_id: String(form.get('problem_id') ?? '').trim(),
      architecture_en: String(form.get('architecture_en') ?? '').trim(),
      architecture_id: String(form.get('architecture_id') ?? '').trim(),
      deliverables_en: split(form.get('deliverables_en')),
      deliverables_id: split(form.get('deliverables_id')),
      category: String(form.get('category')) as ProjectCategory,
      period: String(form.get('period') ?? '').trim(),
      tech_stack: split(form.get('tech_stack')),
      attachments,
      cover_url: project?.cover_url ?? null,
      repo_url: String(form.get('repo_url') ?? '').trim() || null,
      live_url: String(form.get('live_url') ?? '').trim() || null,
      is_featured: form.get('is_featured') === 'on',
      is_published: form.get('is_published') === 'on',
      sort_order: Number(form.get('sort_order')) || 0,
    }
    try {
      const attachmentIds = new Set(attachments.map((attachment) => attachment.id))
      const removedAttachmentPaths = project?.attachments.flatMap((attachment) =>
        attachment.path && !attachmentIds.has(attachment.id) ? [attachment.path] : [],
      ) ?? []
      const saved = project
        ? await updateProject(project.id, insert)
        : await createProject(insert)
      if (cover && saved.data) {
        const uploaded = await uploadPublicFile(
          'project-media',
          `${insert.slug}/${Date.now()}-${safeFilename(cover.name)}`,
          cover,
        )
        await updateProject(saved.data.id, { cover_url: uploaded.data.url })
      }
      let cleanupFailed = false
      if (saved.source === 'remote') {
        for (const path of removedAttachmentPaths) {
          try {
            await deletePublicFile('project-media', path)
          } catch (cleanupError) {
            console.error('Unable to remove detached project media.', cleanupError)
            cleanupFailed = true
          }
        }
      }
      onSaved(
        saved.source === 'local'
          ? t('savedLocally')
          : cleanupFailed
            ? t('attachmentCleanupFailed')
            : t('savedProject'),
      )
    } catch (saveError) {
      console.error('Unable to save project.', saveError)
      setError(saveError instanceof Error ? saveError.message : t('projectSaveFailed'))
    } finally {
      setBusy(false)
    }
  }

  async function uploadAttachments(files: FileList | null) {
    const selectedFiles = Array.from(files ?? [])
    if (selectedFiles.length === 0) return
    const slug = draftSlug.trim().toLowerCase()
    if (!slug) {
      setError('Enter a project slug before uploading attachments.')
      return
    }
    setError('')
    setUploadingAttachments(true)
    try {
      for (const file of selectedFiles) {
        const extension = file.name.split('.').pop()?.toLowerCase()
        const type = extension === 'pdf' ? 'pdf' : ['png', 'jpg', 'jpeg', 'webp'].includes(extension ?? '') ? 'image' : null
        if (!type) throw new Error(t('imagePdfOnly'))
        const path = `${slug}/attachments/${Date.now()}-${crypto.randomUUID()}-${safeFilename(file.name)}`
        const uploaded = await uploadPublicFile('project-media', path, file)
        setAttachments((current) => [...current, {
          id: crypto.randomUUID(),
          type,
          url: uploaded.data.url,
          path: uploaded.data.path,
          filename: file.name,
          caption: '',
        }])
      }
    } catch (uploadError) {
      console.error('Project attachment upload failed.', uploadError)
      setError(uploadError instanceof Error ? uploadError.message : t('imagePdfOnly'))
    } finally {
      setUploadingAttachments(false)
    }
  }

  function moveAttachment(index: number, direction: -1 | 1) {
    setAttachments((current) => {
      const target = index + direction
      if (target < 0 || target >= current.length) return current
      const reordered = [...current]
      const moved = reordered[index]
      reordered[index] = reordered[target]
      reordered[target] = moved
      return reordered
    })
  }

  return (
    <form className="project-editor dossier-form" onSubmit={(event) => void save(event)}>
      <div className="admin-section-heading"><h3>{project ? `${t('edit')}: ${project.title_en}` : t('createProject')}</h3><button className="small-action" onClick={onCancel} type="button">{t('cancel')}</button></div>
      <div className="form-grid">
        <label className="form-field"><span>Slug</span><input defaultValue={draftValue('slug') as string} name="slug" onChange={(event) => setDraftSlug(event.target.value)} required /></label>
        <Field label="Period" name="period" required defaultValue={draftValue('period') as string} />
        <label className="form-field"><span>Category</span><select defaultValue={draftValue('category') as string} name="category"><option value="data-bi">Data & BI</option><option value="full-stack">Full-Stack</option><option value="automation-m365">Automation & M365</option></select></label>
        <Field label={t('sortOrder')} name="sort_order" type="number" defaultValue={draftValue('sort_order') as string} />
        <Field label="Title (EN)" name="title_en" required defaultValue={draftValue('title_en') as string} />
        <Field label="Title (ID)" name="title_id" required defaultValue={draftValue('title_id') as string} />
        <TextField label="Summary (EN)" name="summary_en" defaultValue={draftValue('summary_en') as string} />
        <TextField label="Summary (ID)" name="summary_id" defaultValue={draftValue('summary_id') as string} />
        <TextField label="Problem (EN)" name="problem_en" defaultValue={draftValue('problem_en') as string} />
        <TextField label="Problem (ID)" name="problem_id" defaultValue={draftValue('problem_id') as string} />
        <TextField label="Architecture (EN)" name="architecture_en" defaultValue={draftValue('architecture_en') as string} />
        <TextField label="Architecture (ID)" name="architecture_id" defaultValue={draftValue('architecture_id') as string} />
        <TextField label="Deliverables (EN)" name="deliverables_en" defaultValue={draftValue('deliverables_en') as string} />
        <TextField label="Deliverables (ID)" name="deliverables_id" defaultValue={draftValue('deliverables_id') as string} />
        <TextField label="Tech stack" name="tech_stack" defaultValue={draftValue('tech_stack') as string} />
        <Field label="Repository URL" name="repo_url" type="url" defaultValue={draftValue('repo_url') as string} />
        <Field label="Live URL" name="live_url" type="url" defaultValue={draftValue('live_url') as string} />
        <label className="upload-control form-field-wide"><span>{t('uploadCover')}</span><input accept="image/*" onChange={(event) => setCover(event.target.files?.[0])} type="file" /></label>
        <label className="compact-check"><input defaultChecked={draftValue('is_featured') as boolean} name="is_featured" type="checkbox" />{t('featuredFlag')}</label>
        <label className="compact-check"><input defaultChecked={draftValue('is_published') as boolean} name="is_published" type="checkbox" />{t('published')}</label>
      </div>
      <section aria-label={t('attachments')} className="attachment-manager">
        <div className="admin-section-heading">
          <h4>{t('attachments')}</h4>
          <label className="upload-control">
            <span>{uploadingAttachments ? '…' : t('uploadAttachments')}</span>
            <input
              accept=".png,.jpg,.jpeg,.webp,.pdf,image/png,image/jpeg,image/webp,application/pdf"
              disabled={uploadingAttachments}
              multiple
              onChange={(event) => {
                void uploadAttachments(event.target.files)
                event.target.value = ''
              }}
              type="file"
            />
          </label>
        </div>
        <div className="attachment-admin-list">
          {attachments.map((attachment, index) => (
            <article className="attachment-admin-row" key={attachment.id}>
              {attachment.type === 'image'
                ? <img alt={attachment.caption || attachment.filename || ''} src={attachment.url} />
                : <FileText aria-hidden="true" size={22} />}
              <div className="attachment-admin-info">
                <strong>{attachment.filename || attachment.type.toUpperCase()}</strong>
                <label className="form-field">
                  <span>{t('caption')}</span>
                  <input
                    onChange={(event) => setAttachments((current) => current.map((item) =>
                      item.id === attachment.id ? { ...item, caption: event.target.value } : item))}
                    value={attachment.caption ?? ''}
                  />
                </label>
              </div>
              <div className="attachment-admin-actions">
                <button aria-label={t('moveUp')} className="small-action" disabled={index === 0} onClick={() => moveAttachment(index, -1)} type="button"><ArrowUp size={14} /></button>
                <button aria-label={t('moveDown')} className="small-action" disabled={index === attachments.length - 1} onClick={() => moveAttachment(index, 1)} type="button"><ArrowDown size={14} /></button>
                <button
                  aria-label={`${t('delete')} ${attachment.filename ?? attachment.type}`}
                  className="small-action danger-action"
                  onClick={() => setAttachments((current) => current.filter((item) => item.id !== attachment.id))}
                  type="button"
                ><Trash2 size={14} /></button>
              </div>
            </article>
          ))}
          {attachments.length === 0 && <p className="empty-state">No attachments added.</p>}
        </div>
      </section>
      {error && <p className="form-feedback error" role="alert">{error}</p>}
      <div className="form-actions"><button className="button-link" disabled={busy} type="submit">{busy ? '…' : t('save')}</button><button className="button-link secondary" onClick={onCancel} type="button">{t('cancel')}</button></div>
    </form>
  )
}

function Field({
  label,
  name,
  type = 'text',
  required = false,
  defaultValue,
}: {
  label: string
  name: string
  type?: string
  required?: boolean
  defaultValue?: string
}) {
  return <label className="form-field"><span>{label}</span><input defaultValue={defaultValue} name={name} required={required} type={type} /></label>
}

function TextField({ label, name, defaultValue }: { label: string; name: string; defaultValue: string }) {
  return <label className="form-field"><span>{label}</span><textarea defaultValue={defaultValue} name={name} rows={4} /></label>
}

function LocalSource({ source }: { source: 'remote' | 'local' | null }) {
  return source === 'local' ? <p className="data-notice">Using local fallback data.</p> : null
}

function safeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, '-')
}

function formatAdminDate(value: string): string {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Date not provided' : date.toLocaleString()
}
