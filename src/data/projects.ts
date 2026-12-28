export type ProjectCategory = 'Data & BI' | 'Full-Stack' | 'Automation & M365'

export type PortfolioProject = {
  id: string
  title: string
  period: string
  categories: ProjectCategory[]
  summary: Record<'en' | 'id', string>
  problem: Record<'en' | 'id', string>
  implementation: Record<'en' | 'id', string>
  deliverables: Record<'en' | 'id', string[]>
  stack: string[]
  image: string
  imageName: string
  links: { label: string; url: string }[]
}

export const projects: PortfolioProject[] = [
  {
    id: 'sivera',
    title: 'SIVERA',
    period: 'Nov–Dec 2026',
    categories: ['Full-Stack'],
    summary: {
      en: 'Three-module arrival verification and analytics web portal for PPLN monitoring.',
      id: 'Portal web tiga modul untuk verifikasi kedatangan dan analitik pemantauan PPLN.',
    },
    problem: {
      en: 'Provide a web portal for arrival verification and analytics in support of PPLN monitoring.',
      id: 'Menyediakan portal web untuk verifikasi kedatangan dan analitik guna mendukung pemantauan PPLN.',
    },
    implementation: {
      en: 'A three-module web portal focused on arrival verification and analytics.',
      id: 'Portal web tiga modul yang berfokus pada verifikasi kedatangan dan analitik.',
    },
    deliverables: {
      en: ['Three-module portal', 'Arrival verification', 'Analytics for PPLN monitoring'],
      id: ['Portal tiga modul', 'Verifikasi kedatangan', 'Analitik pemantauan PPLN'],
    },
    stack: [],
    image: '/images/sivera.jpg',
    imageName: 'sivera.jpg',
    links: [],
  },
  {
    id: 'bluerock',
    title: 'Enterprise Operations Showcase — BlueRock Digital',
    period: 'Feb–Aug 2026 · Anonymized',
    categories: ['Data & BI', 'Full-Stack', 'Automation & M365'],
    summary: {
      en: 'BI reporting, workflow integrations, internal tools, web platform maintenance, and Microsoft 365 tenant operations.',
      id: 'Pelaporan BI, integrasi alur kerja, tool internal, pemeliharaan platform web, dan operasional tenant Microsoft 365.',
    },
    problem: {
      en: 'Support reporting and day-to-day operations across CRM, finance, project management, web, and Microsoft 365 systems.',
      id: 'Mendukung pelaporan dan operasional harian pada sistem CRM, keuangan, manajemen proyek, web, dan Microsoft 365.',
    },
    implementation: {
      en: 'Power BI and DAX reporting; n8n and Zapier CRM sync for HubSpot, Xero, and Scoro; Python and Streamlit tooling; WordPress and Shopify maintenance; and Microsoft 365 / Entra ID tenant operations.',
      id: 'Pelaporan Power BI dan DAX; sinkronisasi CRM n8n dan Zapier untuk HubSpot, Xero, dan Scoro; tool Python dan Streamlit; pemeliharaan WordPress dan Shopify; serta operasional tenant Microsoft 365 / Entra ID.',
    },
    deliverables: {
      en: [
        'Power BI / DAX reporting',
        'n8n / Zapier CRM sync',
        'Python / Streamlit internal tools',
        'WordPress / Shopify maintenance',
        'Microsoft 365 / Entra ID tenant operations',
      ],
      id: [
        'Pelaporan Power BI / DAX',
        'Sinkronisasi CRM n8n / Zapier',
        'Tool internal Python / Streamlit',
        'Pemeliharaan WordPress / Shopify',
        'Operasional tenant Microsoft 365 / Entra ID',
      ],
    },
    stack: [
      'Power BI',
      'DAX',
      'n8n',
      'Zapier',
      'HubSpot',
      'Xero',
      'Scoro',
      'Python',
      'Streamlit',
      'WordPress',
      'Shopify',
      'Microsoft 365',
      'Entra ID',
    ],
    image: '/images/bluerock-operations.jpg',
    imageName: 'bluerock-operations.jpg',
    links: [],
  },
  {
    id: 'skillselect',
    title: 'SkillSelect Australian Visa Forecaster',
    period: 'Dec 2025–Feb 2026',
    categories: ['Data & BI'],
    summary: {
      en: 'Automated scraping and data pipeline, forecasting, and an interactive analytics dashboard.',
      id: 'Scraping dan pipeline data otomatis, forecasting, serta dashboard analitik interaktif.',
    },
    problem: {
      en: 'Bring collected Australian SkillSelect data together for forecasting and interactive analysis.',
      id: 'Mengolah data Australian SkillSelect yang dikumpulkan untuk forecasting dan analisis interaktif.',
    },
    implementation: {
      en: 'An automated scraping and data pipeline connected to forecasting and an interactive analytics dashboard.',
      id: 'Pipeline scraping dan data otomatis yang terhubung dengan forecasting dan dashboard analitik interaktif.',
    },
    deliverables: {
      en: ['Automated scraping / data pipeline', 'Forecasting', 'Interactive analytics dashboard'],
      id: ['Pipeline scraping / data otomatis', 'Forecasting', 'Dashboard analitik interaktif'],
    },
    stack: [],
    image: '/images/skillselect-forecaster.jpg',
    imageName: 'skillselect-forecaster.jpg',
    links: [],
  },
  {
    id: 'google-reviews',
    title: 'Automated Google Review Analytics',
    period: 'Dec 2025',
    categories: ['Data & BI', 'Automation & M365'],
    summary: {
      en: 'Automated review extraction and insight reporting pipeline for Google Business profiles.',
      id: 'Pipeline ekstraksi ulasan otomatis dan pelaporan insight untuk profil Google Business.',
    },
    problem: {
      en: 'Automate review extraction and turn Google Business profile reviews into insight reporting.',
      id: 'Mengotomatiskan ekstraksi ulasan dan mengolah ulasan profil Google Business menjadi laporan insight.',
    },
    implementation: {
      en: 'An automated pipeline for extracting Google Business profile reviews and reporting insights.',
      id: 'Pipeline otomatis untuk mengekstrak ulasan profil Google Business dan melaporkan insight.',
    },
    deliverables: {
      en: ['Automated review extraction', 'Insight reporting pipeline'],
      id: ['Ekstraksi ulasan otomatis', 'Pipeline pelaporan insight'],
    },
    stack: [],
    image: '/images/google-review-analytics.jpg',
    imageName: 'google-review-analytics.jpg',
    links: [],
  },
]
