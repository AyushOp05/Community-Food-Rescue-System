// ----------------------------------------------------------------------------
//  Team, college and course details live here so you only change them in one place.
//  Roles, GitHub and LinkedIn links are optional: leave them as '' to hide them.
// ----------------------------------------------------------------------------

export const PROJECT = {
  name: 'Community Food Rescue System',
  shortName: 'FoodRescue',
  tagline: 'Connecting surplus food with the people who need it.',
  // Paste your GitHub repository URL here. The footer link is hidden while this is empty.
  repoUrl: '',
}

export const ACADEMIC = {
  college: 'BMS Institute of Technology & Management',
  collegeNote: 'Autonomous Institution under VTU, Yelahanka, Bengaluru - 560119',
  department: 'Department of Artificial Intelligence and Machine Learning',
  course: '1BSOP308: Societal Project',
  mentor: 'Kantharaju V',
  mentorTitle: 'Associate Professor, Dept. of AI & ML',
  group: 'Group 2',
  section: 'AIML-05',
}

export interface TeamMember {
  name: string
  usn: string
  section: string
  role: string
  github: string
  linkedin: string
}

export const TEAM: TeamMember[] = [
  {
    name: 'Tarun',
    usn: '1TD25AI092',
    section: 'AIML-05',
    role: 'Team Member',
    github: '',
    linkedin: '',
  },
  {
    name: 'Rohan',
    usn: '1BY25AI196',
    section: 'AIML-05',
    role: 'Team Member',
    github: '',
    linkedin: '',
  },
  {
    name: 'Ayush Gupta',
    usn: '1BY25AI042',
    section: 'AIML-05',
    role: 'Team Member',
    github: '',
    linkedin: '',
  },
  {
    name: 'Varad',
    usn: '1BY25AI266',
    section: 'AIML-05',
    role: 'Team Member',
    github: '',
    linkedin: '',
  },
]

export const NAV_LINKS = [
  { href: '#problem', label: 'Problem' },
  { href: '#report', label: 'Live Tool' },
  { href: '#map', label: 'Live Map' },
  { href: '#dashboard', label: 'Dashboard' },
  { href: '#impact', label: 'Impact' },
  { href: '#team', label: 'Team' },
]
