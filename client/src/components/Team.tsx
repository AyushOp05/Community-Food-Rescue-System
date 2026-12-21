import { BookOpen, Building2, GraduationCap, UserCheck } from 'lucide-react'
import { ACADEMIC, TEAM } from '../config'
import { Section } from './ui'

function GithubIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.7 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.43-2.7 5.4-5.27 5.69.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  )
}

function LinkedinIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  )
}

const initials = (name: string) =>
  name
    .replace(/[[\]]/g, '')
    .split(/\s+/)
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()

export default function Team() {
  const meta = [
    { icon: Building2, label: 'College', value: `${ACADEMIC.college} (${ACADEMIC.collegeNote})` },
    { icon: GraduationCap, label: 'Department', value: ACADEMIC.department },
    { icon: BookOpen, label: 'Course / Subject', value: ACADEMIC.course },
    { icon: UserCheck, label: 'Mentor / Guide', value: `${ACADEMIC.mentor}, ${ACADEMIC.mentorTitle}` },
  ]

  return (
    <Section
      id="team"
      eyebrow="Academic & team details"
      title="The people behind the project"
      intro={`${ACADEMIC.group}, Section ${ACADEMIC.section}`}
      tone="white"
    >
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {TEAM.map((m) => (
          <li key={m.name + m.role} className="rounded-3xl border border-slate-200 bg-slate-50/70 p-5 transition hover:border-indigo-200 hover:shadow-md">
            <div
              className="grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-indigo-600 to-fuchsia-600 text-lg font-bold text-white shadow-sm"
              aria-hidden
            >
              {initials(m.name)}
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">{m.name}</h3>
            <p className="text-sm font-semibold text-indigo-700">{m.role}</p>
            <dl className="mt-3 space-y-1 text-sm text-stone-700">
              <div className="flex gap-1.5">
                <dt className="font-medium">USN:</dt>
                <dd>{m.usn}</dd>
              </div>
              <div className="flex gap-1.5">
                <dt className="font-medium">Section:</dt>
                <dd>{m.section}</dd>
              </div>
            </dl>
            {(m.github || m.linkedin) && (
              <div className="mt-4 flex gap-2">
                {m.github && (
                  <a
                    href={m.github}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${m.name} on GitHub`}
                    className="rounded-lg border border-stone-300 bg-white p-2 text-stone-800 hover:bg-stone-100"
                  >
                    <GithubIcon />
                  </a>
                )}
                {m.linkedin && (
                  <a
                    href={m.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${m.name} on LinkedIn`}
                    className="rounded-lg border border-stone-300 bg-white p-2 text-stone-800 hover:bg-stone-100"
                  >
                    <LinkedinIcon />
                  </a>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>

      <div className="mt-8 rounded-3xl border border-indigo-200 bg-indigo-50/60 p-6">
        <h3 className="text-lg font-bold text-slate-900">Academic details</h3>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          {meta.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex gap-3">
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-emerald-800" aria-hidden />
              <div>
                <dt className="text-sm font-medium text-stone-600">{label}</dt>
                <dd className="font-semibold text-stone-900">{value}</dd>
              </div>
            </div>
          ))}
        </dl>
      </div>
    </Section>
  )
}
