import { ExternalLink, HeartHandshake } from 'lucide-react'
import { ACADEMIC, PROJECT } from '../config'

const YEAR = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="bg-stone-900 text-stone-300">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <p className="flex items-center gap-2 text-lg font-bold text-white">
            <HeartHandshake className="h-5 w-5 text-emerald-400" aria-hidden />
            {PROJECT.name}
          </p>
          <p className="mt-2 text-sm">{PROJECT.tagline}</p>
        </div>

        <div className="text-sm">
          <p className="font-semibold text-white">{ACADEMIC.college}</p>
          <p className="mt-1">{ACADEMIC.department}</p>
          <p className="mt-1">{ACADEMIC.course}</p>
          <p className="mt-1">
            Guide: {ACADEMIC.mentor}, {ACADEMIC.mentorTitle}
          </p>
        </div>

        <div className="text-sm">
          {PROJECT.repoUrl && (
            <>
              <p className="font-semibold text-white">Source code</p>
              <a
                href={PROJECT.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-flex items-center gap-1.5 text-emerald-300 underline underline-offset-2 hover:text-emerald-200"
              >
                GitHub repository
                <ExternalLink className="h-3.5 w-3.5" aria-hidden />
              </a>
            </>
          )}
          <p className={PROJECT.repoUrl ? 'mt-3' : ''}>
            {ACADEMIC.group}, {ACADEMIC.section}. Built for UN SDG 2, 11, 12, 13 and 17.
          </p>
        </div>
      </div>
      <div className="border-t border-stone-800 py-4 text-center text-xs text-stone-400">
        &copy; {YEAR} {PROJECT.name}. Academic project, all rights reserved by the team.
      </div>
    </footer>
  )
}
