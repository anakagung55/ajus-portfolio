import { fallbackCertificates, fallbackExperiences, fallbackProjects, fallbackResumes } from '../data/fallbackData'
import { supabase } from './supabase'
import type {
  Certificate,
  CertificateInsert,
  CertificateUpdate,
  Endorsement,
  EndorsementInsert,
  EndorsementStatus,
  Experience,
  ExperienceInsert,
  ExperienceUpdate,
  Message,
  MessageInsert,
  MessageStatus,
  Project,
  ProjectInsert,
  ProjectUpdate,
  Resume,
  ResumeSlug,
  ResumeUpdate,
} from './types'

export type ApiResult<T> = { data: T; source: 'remote' | 'local' }
export type UploadedFile = { path: string; url: string }

type LocalTable = 'projects' | 'resumes' | 'endorsements' | 'messages' | 'experiences' | 'certificates'

const localDefaults: Record<LocalTable, unknown[]> = {
  projects: fallbackProjects,
  resumes: fallbackResumes,
  endorsements: [],
  messages: [],
  experiences: fallbackExperiences,
  certificates: fallbackCertificates,
}

function warnFallback(message: string, error: unknown): void {
  if (import.meta.env.DEV) console.warn(message, error)
}

function readLocal<T>(table: LocalTable): T[] {
  const key = `operational-dossier-${table}`
  const stored = localStorage.getItem(key)
  if (!stored) return localDefaults[table] as T[]

  try {
    return JSON.parse(stored) as T[]
  } catch (error) {
    warnFallback(`Could not read local ${table} fallback.`, error)
    return localDefaults[table] as T[]
  }
}

function writeLocal<T>(table: LocalTable, records: T[]): void {
  localStorage.setItem(`operational-dossier-${table}`, JSON.stringify(records))
}

function newId(): string {
  return crypto.randomUUID()
}

function isNetworkFailure(error: unknown): boolean {
  return error instanceof TypeError
}

function isReadUnavailable(error: unknown): boolean {
  return (
    isNetworkFailure(error) ||
    (typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === '42501')
  )
}

async function readRemote<T>(
  label: string,
  query: () => PromiseLike<{ data: T | null; error: unknown }>,
  fallback: () => T,
): Promise<ApiResult<T>> {
  if (!supabase) return { data: fallback(), source: 'local' }
  try {
    const { data, error } = await query()
    if (error) throw error
    if (data === null) throw new Error(`${label} returned no data.`)
    return { data, source: 'remote' }
  } catch (error) {
    if (!isReadUnavailable(error)) throw error
    warnFallback(`Unable to load ${label} from Supabase; using local fallback.`, error)
    return { data: fallback(), source: 'local' }
  }
}

async function writeRemote(
  label: string,
  action: () => PromiseLike<{ error: unknown }>,
  fallback: () => void,
): Promise<'remote' | 'local'> {
  if (!supabase) {
    fallback()
    return 'local'
  }
  try {
    const { error } = await action()
    if (error) throw error
    return 'remote'
  } catch (error) {
    if (!isNetworkFailure(error)) throw error
    warnFallback(`Unable to ${label} in Supabase; saving to local fallback.`, error)
    fallback()
    return 'local'
  }
}

export async function getProjects(options: { featured?: boolean; published?: boolean } = {}) {
  const result = await readRemote(
    'projects',
    () => {
      let query = supabase!.from('projects').select('*').order('sort_order', { ascending: true })
      if (options.featured) query = query.eq('is_featured', true)
      if (options.published !== false) query = query.eq('is_published', true)
      return query
    },
    () =>
      readLocal<Project>('projects')
        .filter((project) => options.published === false || project.is_published)
        .filter((project) => !options.featured || project.is_featured)
        .sort((a, b) => a.sort_order - b.sort_order),
  )
  return result
}

export async function getResumes() {
  return readRemote(
    'resumes',
    () => supabase!.from('resumes').select('*').order('slug', { ascending: true }),
    () => readLocal<Resume>('resumes'),
  )
}

export async function getExperiences(options: { published?: boolean } = {}) {
  return readRemote(
    'experiences',
    () => {
      let query = supabase!.from('experiences').select('*').order('sort_order', { ascending: true })
      if (options.published !== false) query = query.eq('is_published', true)
      return query
    },
    () =>
      readLocal<Experience>('experiences')
        .filter((experience) => options.published === false || experience.is_published)
        .sort((a, b) => a.sort_order - b.sort_order),
  )
}

export async function getCertificates(options: { published?: boolean } = {}) {
  return readRemote(
    'certificates',
    () => {
      let query = supabase!.from('certificates').select('*').order('sort_order', { ascending: true })
      if (options.published !== false) query = query.eq('is_published', true)
      return query
    },
    () =>
      readLocal<Certificate>('certificates')
        .filter((certificate) => options.published === false || certificate.is_published)
        .sort((a, b) => a.sort_order - b.sort_order),
  )
}

export async function getEndorsements(status?: EndorsementStatus) {
  return readRemote(
    'endorsements',
    () => {
      let query = supabase!.from('endorsements').select('*').order('created_at', { ascending: false })
      if (status) query = query.eq('status', status)
      return query
    },
    () =>
      readLocal<Endorsement>('endorsements')
        .filter((endorsement) => !status || endorsement.status === status)
        .sort((a, b) => b.created_at.localeCompare(a.created_at)),
  )
}

export async function getMessages(status?: MessageStatus | 'all') {
  return readRemote(
    'messages',
    () => {
      let query = supabase!.from('messages').select('*').order('created_at', { ascending: false })
      if (status && status !== 'all') query = query.eq('status', status)
      return query
    },
    () =>
      readLocal<Message>('messages')
        .filter((message) => !status || status === 'all' || message.status === status)
        .sort((a, b) => b.created_at.localeCompare(a.created_at)),
  )
}

export async function submitEndorsement(payload: EndorsementInsert) {
  return writeRemote(
    'submit endorsement',
    () => supabase!.from('endorsements').insert([payload]),
    () => {
      const records = readLocal<Endorsement>('endorsements')
      records.unshift({ ...payload, id: newId(), created_at: new Date().toISOString() })
      writeLocal('endorsements', records)
    },
  )
}

export async function submitMessage(payload: MessageInsert) {
  return writeRemote(
    'submit message',
    () => supabase!.from('messages').insert([payload]),
    () => {
      const records = readLocal<Message>('messages')
      records.unshift({ ...payload, id: newId(), created_at: new Date().toISOString() })
      writeLocal('messages', records)
    },
  )
}

export async function updateMessage(id: string, status: MessageStatus) {
  return writeRemote(
    'update message',
    () => supabase!.from('messages').update({ status }).eq('id', id),
    () => {
      writeLocal(
        'messages',
        readLocal<Message>('messages').map((message) =>
          message.id === id ? { ...message, status } : message,
        ),
      )
    },
  )
}

export async function deleteMessage(id: string) {
  return writeRemote(
    'delete message',
    () => supabase!.from('messages').delete().eq('id', id),
    () => writeLocal('messages', readLocal<Message>('messages').filter((message) => message.id !== id)),
  )
}

export async function updateEndorsement(id: string, status: EndorsementStatus) {
  return writeRemote(
    'update endorsement',
    () => supabase!.from('endorsements').update({ status }).eq('id', id),
    () => {
      writeLocal(
        'endorsements',
        readLocal<Endorsement>('endorsements').map((endorsement) =>
          endorsement.id === id ? { ...endorsement, status } : endorsement,
        ),
      )
    },
  )
}

export async function deleteEndorsement(id: string) {
  return writeRemote(
    'delete endorsement',
    () => supabase!.from('endorsements').delete().eq('id', id),
    () =>
      writeLocal(
        'endorsements',
        readLocal<Endorsement>('endorsements').filter((endorsement) => endorsement.id !== id),
      ),
  )
}

export async function createProject(project: ProjectInsert): Promise<ApiResult<Project | null>> {
  if (!supabase) {
    const record: Project = { ...project, id: newId(), created_at: new Date().toISOString() }
    writeLocal('projects', [...readLocal<Project>('projects'), record])
    return { data: record, source: 'local' }
  }
  try {
    const { data, error } = await supabase.from('projects').insert(project).select().single()
    if (error) throw error
    return { data, source: 'remote' }
  } catch (error) {
    if (!isNetworkFailure(error)) throw error
    warnFallback('Unable to create project in Supabase; saving to local fallback.', error)
    const record: Project = { ...project, id: newId(), created_at: new Date().toISOString() }
    writeLocal('projects', [...readLocal<Project>('projects'), record])
    return { data: record, source: 'local' }
  }
}

export async function updateProject(id: string, patch: ProjectUpdate): Promise<ApiResult<Project | null>> {
  if (!supabase) {
    const records = readLocal<Project>('projects').map((project) =>
      project.id === id ? { ...project, ...patch } : project,
    )
    writeLocal('projects', records)
    return { data: records.find((project) => project.id === id) ?? null, source: 'local' }
  }
  try {
    const { data, error } = await supabase.from('projects').update(patch).eq('id', id).select().single()
    if (error) throw error
    return { data, source: 'remote' }
  } catch (error) {
    if (!isNetworkFailure(error)) throw error
    warnFallback('Unable to update project in Supabase; saving to local fallback.', error)
    const records = readLocal<Project>('projects').map((project) =>
      project.id === id ? { ...project, ...patch } : project,
    )
    writeLocal('projects', records)
    return { data: records.find((project) => project.id === id) ?? null, source: 'local' }
  }
}

export async function deleteProject(id: string) {
  return writeRemote(
    'delete project',
    () => supabase!.from('projects').delete().eq('id', id),
    () => writeLocal('projects', readLocal<Project>('projects').filter((project) => project.id !== id)),
  )
}

export async function createExperience(experience: ExperienceInsert): Promise<ApiResult<Experience>> {
  if (!supabase) {
    const record: Experience = { ...experience, id: newId(), created_at: new Date().toISOString() }
    writeLocal('experiences', [...readLocal<Experience>('experiences'), record])
    return { data: record, source: 'local' }
  }
  try {
    const { data, error } = await supabase.from('experiences').insert(experience).select().single()
    if (error) throw error
    return { data, source: 'remote' }
  } catch (error) {
    if (!isNetworkFailure(error)) throw error
    warnFallback('Unable to create experience in Supabase; saving to local fallback.', error)
    const record: Experience = { ...experience, id: newId(), created_at: new Date().toISOString() }
    writeLocal('experiences', [...readLocal<Experience>('experiences'), record])
    return { data: record, source: 'local' }
  }
}

export async function updateExperience(id: string, patch: ExperienceUpdate): Promise<ApiResult<Experience | null>> {
  if (!supabase) {
    const records = readLocal<Experience>('experiences').map((experience) =>
      experience.id === id ? { ...experience, ...patch } : experience,
    )
    writeLocal('experiences', records)
    return { data: records.find((experience) => experience.id === id) ?? null, source: 'local' }
  }
  try {
    const { data, error } = await supabase.from('experiences').update(patch).eq('id', id).select().single()
    if (error) throw error
    return { data, source: 'remote' }
  } catch (error) {
    if (!isNetworkFailure(error)) throw error
    warnFallback('Unable to update experience in Supabase; saving to local fallback.', error)
    const records = readLocal<Experience>('experiences').map((experience) =>
      experience.id === id ? { ...experience, ...patch } : experience,
    )
    writeLocal('experiences', records)
    return { data: records.find((experience) => experience.id === id) ?? null, source: 'local' }
  }
}

export async function deleteExperience(id: string) {
  return writeRemote(
    'delete experience',
    () => supabase!.from('experiences').delete().eq('id', id),
    () => writeLocal('experiences', readLocal<Experience>('experiences').filter((experience) => experience.id !== id)),
  )
}

export async function createCertificate(certificate: CertificateInsert): Promise<ApiResult<Certificate>> {
  if (!supabase) {
    const record: Certificate = { ...certificate, id: newId(), created_at: new Date().toISOString() }
    writeLocal('certificates', [...readLocal<Certificate>('certificates'), record])
    return { data: record, source: 'local' }
  }
  try {
    const { data, error } = await supabase.from('certificates').insert(certificate).select().single()
    if (error) throw error
    return { data, source: 'remote' }
  } catch (error) {
    if (!isNetworkFailure(error)) throw error
    warnFallback('Unable to create certificate in Supabase; saving to local fallback.', error)
    const record: Certificate = { ...certificate, id: newId(), created_at: new Date().toISOString() }
    writeLocal('certificates', [...readLocal<Certificate>('certificates'), record])
    return { data: record, source: 'local' }
  }
}

export async function updateCertificate(id: string, patch: CertificateUpdate): Promise<ApiResult<Certificate | null>> {
  if (!supabase) {
    const records = readLocal<Certificate>('certificates').map((certificate) =>
      certificate.id === id ? { ...certificate, ...patch } : certificate,
    )
    writeLocal('certificates', records)
    return { data: records.find((certificate) => certificate.id === id) ?? null, source: 'local' }
  }
  try {
    const { data, error } = await supabase.from('certificates').update(patch).eq('id', id).select().single()
    if (error) throw error
    return { data, source: 'remote' }
  } catch (error) {
    if (!isNetworkFailure(error)) throw error
    warnFallback('Unable to update certificate in Supabase; saving to local fallback.', error)
    const records = readLocal<Certificate>('certificates').map((certificate) =>
      certificate.id === id ? { ...certificate, ...patch } : certificate,
    )
    writeLocal('certificates', records)
    return { data: records.find((certificate) => certificate.id === id) ?? null, source: 'local' }
  }
}

export async function deleteCertificate(id: string) {
  return writeRemote(
    'delete certificate',
    () => supabase!.from('certificates').delete().eq('id', id),
    () => writeLocal('certificates', readLocal<Certificate>('certificates').filter((certificate) => certificate.id !== id)),
  )
}

export async function updateResume(slug: ResumeSlug, patch: ResumeUpdate) {
  return writeRemote(
    'update resume',
    () => supabase!.from('resumes').update(patch).eq('slug', slug),
    () => {
      writeLocal(
        'resumes',
        readLocal<Resume>('resumes').map((resume) =>
          resume.slug === slug ? { ...resume, ...patch } : resume,
        ),
      )
    },
  )
}

export async function incrementResumeDownload(slug: ResumeSlug) {
  if (!supabase) {
    updateLocalResumeCount(slug)
    return 'local' as const
  }
  try {
    const { error } = await supabase.rpc('increment_resume_download', { target_slug: slug })
    if (error) throw error
    return 'remote' as const
  } catch (error) {
    if (!isNetworkFailure(error)) throw error
    warnFallback('Unable to increment resume download count in Supabase; updating local fallback.', error)
    updateLocalResumeCount(slug)
    return 'local' as const
  }
}

function updateLocalResumeCount(slug: ResumeSlug): void {
  writeLocal(
    'resumes',
    readLocal<Resume>('resumes').map((resume) =>
      resume.slug === slug ? { ...resume, download_count: resume.download_count + 1 } : resume,
    ),
  )
}

export async function uploadPublicFile(
  bucket: 'cv-files' | 'project-media' | 'experience-media' | 'certificate-media',
  path: string,
  file: File,
): Promise<ApiResult<UploadedFile>> {
  if (!supabase) throw new Error('Supabase is required to upload files.')
  try {
    const { data, error } = await supabase.storage.from(bucket).upload(path, file, {
      upsert: true,
      contentType: file.type,
    })
    if (error) throw error
    const { data: publicData } = supabase.storage.from(bucket).getPublicUrl(data.path)
    return { data: { path: data.path, url: publicData.publicUrl }, source: 'remote' }
  } catch (error) {
    console.error(`Unable to upload file to ${bucket}.`, error)
    throw error
  }
}

export async function deletePublicFile(
  bucket: 'project-media' | 'experience-media' | 'certificate-media',
  path: string,
): Promise<void> {
  if (!supabase) throw new Error('Supabase is required to remove uploaded files.')
  const { error } = await supabase.storage.from(bucket).remove([path])
  if (error) {
    console.error(`Unable to remove file from ${bucket}.`, error)
    throw error
  }
}
