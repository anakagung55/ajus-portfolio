export type Language = 'en' | 'id'
export type Theme = 'dark' | 'light'

export type ProjectCategory = 'data-bi' | 'full-stack' | 'automation-m365'
export type ResumeSlug = 'data-fullstack-en' | 'data-fullstack-id' | 'it-m365-en' | 'it-m365-id'
export type ResumeTrack = 'data-fullstack' | 'it-m365'
export type EndorsementRelationship = 'manager' | 'colleague' | 'client' | 'lecturer' | 'other'
export type EndorsementStatus = 'pending' | 'approved' | 'rejected'
export type MessageStatus = 'unread' | 'read' | 'archived'

export type ProjectAttachment = {
  id: string
  type: 'image' | 'pdf'
  url: string
  path?: string
  caption?: string
  filename?: string
}

export type Project = {
  id: string
  slug: string
  title_en: string
  title_id: string
  summary_en: string
  summary_id: string
  problem_en: string
  problem_id: string
  architecture_en: string
  architecture_id: string
  deliverables_en: string[]
  deliverables_id: string[]
  category: ProjectCategory
  period: string
  tech_stack: string[]
  attachments: ProjectAttachment[]
  cover_url: string | null
  repo_url: string | null
  live_url: string | null
  is_featured: boolean
  is_published: boolean
  sort_order: number
  created_at: string
}

export type ExperienceGalleryItem = {
  url: string
  path?: string
  caption?: string
}

export type Experience = {
  id: string
  slug: string
  company: string
  location: string
  employment_type: string
  role_en: string
  role_id: string
  summary_en: string
  summary_id: string
  highlights_en: string[]
  highlights_id: string[]
  tools: string[]
  period_label: string
  start_year: number
  end_year: number | null
  logo_url: string | null
  gallery: ExperienceGalleryItem[]
  company_url: string | null
  related_project_slug: string | null
  sort_order: number
  is_published: boolean
  created_at: string
}

export type CertificateMediaType = 'image' | 'pdf'

export type Certificate = {
  id: string
  slug: string
  title: string
  issuer: string
  category: string
  issue_date: string
  credential_id: string | null
  credential_url: string | null
  media_url: string | null
  media_type: CertificateMediaType | null
  description_en: string
  description_id: string
  sort_order: number
  is_published: boolean
  created_at: string
}

export type Resume = {
  id: string
  slug: ResumeSlug
  track: ResumeTrack
  lang: Language
  label: string
  file_path: string | null
  file_url: string | null
  download_count: number
  updated_at: string
}

export type Endorsement = {
  id: string
  author_name: string
  author_role: string
  company: string
  relationship: EndorsementRelationship
  linkedin_url: string | null
  rating: number | null
  message: string
  status: EndorsementStatus
  created_at: string
}

export type Message = {
  id: string
  sender_name: string
  sender_email: string
  company: string
  subject: string
  body: string
  status: MessageStatus
  created_at: string
}

export type ProjectInsert = Omit<Project, 'id' | 'created_at'>
export type ProjectUpdate = Partial<ProjectInsert>
export type ExperienceInsert = Omit<Experience, 'id' | 'created_at'>
export type ExperienceUpdate = Partial<ExperienceInsert>
export type CertificateInsert = Omit<Certificate, 'id' | 'created_at'>
export type CertificateUpdate = Partial<CertificateInsert>
export type ResumeUpdate = Partial<Pick<Resume, 'file_path' | 'file_url' | 'updated_at' | 'label'>>
export type EndorsementInsert = Omit<Endorsement, 'id' | 'created_at'>
export type MessageInsert = Omit<Message, 'id' | 'created_at'>

export type Database = {
  public: {
    Tables: {
      projects: {
        Row: Project
        Insert: ProjectInsert
        Update: ProjectUpdate
        Relationships: []
      }
      experiences: {
        Row: Experience
        Insert: Omit<Experience, 'id' | 'created_at'>
        Update: Partial<Omit<Experience, 'id' | 'created_at'>>
        Relationships: []
      }
      certificates: {
        Row: Certificate
        Insert: Omit<Certificate, 'id' | 'created_at'>
        Update: Partial<Omit<Certificate, 'id' | 'created_at'>>
        Relationships: []
      }
      resumes: {
        Row: Resume
        Insert: Omit<Resume, 'id' | 'updated_at' | 'download_count'>
        Update: Partial<Omit<Resume, 'id' | 'slug' | 'track' | 'lang'>>
        Relationships: []
      }
      endorsements: {
        Row: Endorsement
        Insert: EndorsementInsert
        Update: Partial<EndorsementInsert>
        Relationships: []
      }
      messages: {
        Row: Message
        Insert: MessageInsert
        Update: Partial<MessageInsert>
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: {
      increment_resume_download: {
        Args: { target_slug: string }
        Returns: undefined
      }
    }
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
