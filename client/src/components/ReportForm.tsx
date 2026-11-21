import { useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { Send, ShieldCheck, Timer, Users } from 'lucide-react'
import { createRecord, parseError } from '../api'
import { CATEGORIES } from '../types'
import type { NewRecordInput } from '../types'
import { Section, Spinner } from './ui'
import { useToast } from './Toast'
import { cx } from '../utils'

type FormState = {
  title: string
  category: string
  location: string
  description: string
  citizenName: string
  servings: string
}
type Errors = Partial<Record<keyof FormState, string>>

const EMPTY: FormState = {
  title: '',
  category: '',
  location: '',
  description: '',
  citizenName: '',
  servings: '',
}

// Mirrors the server rules (server/src/validators.js) for instant feedback.
// The server still validates everything, since the client can be bypassed.
function validate(f: FormState): Errors {
  const e: Errors = {}
  const title = f.title.trim()
  const description = f.description.trim()
  if (!title) e.title = 'Give your listing a short title.'
  else if (title.length < 5) e.title = 'Title must be at least 5 characters.'
  else if (title.length > 120) e.title = 'Title must be 120 characters or fewer.'
  if (!f.category) e.category = 'Choose a food category.'
  if (!f.location.trim()) e.location = 'Where can it be picked up?'
  if (!description) e.description = 'Describe what is available and any time limit.'
  else if (description.length < 10) e.description = 'Description must be at least 10 characters.'
  else if (description.length > 1000) e.description = 'Description must be 1000 characters or fewer.'
  if (!f.citizenName.trim()) e.citizenName = 'Tell us who is posting this.'
  if (f.servings.trim()) {
    const n = Number(f.servings)
    if (!Number.isInteger(n) || n < 1 || n > 10000) e.servings = 'Enter a whole number from 1 to 10000.'
  }
  return e
}

function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string
  label: string
  error?: string
  hint?: string
  children: ReactNode
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold text-stone-800">
        {label}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-stone-600">{hint}</p>}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}

const inputCls = (invalid: boolean) =>
  cx(
    'w-full rounded-lg border bg-white px-3 py-2.5 text-stone-900 placeholder:text-stone-500 shadow-sm',
    invalid ? 'border-red-500' : 'border-stone-300 hover:border-stone-400',
  )

export default function ReportForm({ onCreated }: { onCreated: () => void }) {
  const toast = useToast()
  const [form, setForm] = useState<FormState>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [submitting, setSubmitting] = useState(false)

  const set = (key: keyof FormState) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    setForm((f) => ({ ...f, [key]: e.target.value }))
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }))
  }

  const aria = (key: keyof FormState) => ({
    'aria-invalid': errors[key] ? true : undefined,
    'aria-describedby': errors[key] ? `${key}-error` : undefined,
  })

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const found = validate(form)
    setErrors(found)
    if (Object.keys(found).length) {
      toast.error('Please fix the highlighted fields.')
      document.getElementById(Object.keys(found)[0])?.focus()
      return
    }

    const payload: NewRecordInput = {
      title: form.title.trim(),
      category: form.category as NewRecordInput['category'],
      location: form.location.trim(),
      description: form.description.trim(),
      citizenName: form.citizenName.trim(),
      ...(form.servings.trim() ? { servings: Number(form.servings) } : {}),
    }

    setSubmitting(true)
    try {
      const created = await createRecord(payload)
      toast.success(`Listing #${created.id} is live. Thank you for rescuing food!`)
      setForm(EMPTY)
      onCreated()
    } catch (err) {
      const info = parseError(err)
      if (Object.keys(info.fieldErrors).length) setErrors(info.fieldErrors as Errors)
      toast.error(info.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Section
      id="report"
      eyebrow="Live tool"
      title="Report surplus food"
      intro="Post what you have. It appears on the community dashboard immediately so volunteers can claim it."
    >
      <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
        <form
          onSubmit={onSubmit}
          noValidate
          className="space-y-5 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-8"
        >
          <Field id="title" label="Listing title" error={errors.title}>
            <input
              id="title"
              value={form.title}
              onChange={set('title')}
              maxLength={120}
              placeholder="e.g. 40 plates of dal rice from hostel mess"
              className={inputCls(!!errors.title)}
              {...aria('title')}
            />
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="category" label="Food category" error={errors.category}>
              <select
                id="category"
                value={form.category}
                onChange={set('category')}
                className={inputCls(!!errors.category)}
                {...aria('category')}
              >
                <option value="">Select a category</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </Field>
            <Field
              id="servings"
              label="Approx. servings (optional)"
              error={errors.servings}
              hint="Helps us count the meals rescued."
            >
              <input
                id="servings"
                type="number"
                inputMode="numeric"
                min={1}
                max={10000}
                value={form.servings}
                onChange={set('servings')}
                placeholder="e.g. 40"
                className={inputCls(!!errors.servings)}
                {...aria('servings')}
              />
            </Field>
          </div>

          <Field id="location" label="Pickup location" error={errors.location}>
            <input
              id="location"
              value={form.location}
              onChange={set('location')}
              maxLength={160}
              placeholder="Address or landmark"
              className={inputCls(!!errors.location)}
              {...aria('location')}
            />
          </Field>

          <Field id="description" label="Description" error={errors.description}>
            <textarea
              id="description"
              rows={4}
              value={form.description}
              onChange={set('description')}
              maxLength={1000}
              placeholder="What is available, how it is packed, and until what time it should be collected."
              className={inputCls(!!errors.description)}
              {...aria('description')}
            />
            <p className="mt-1 text-right text-xs text-stone-600">
              {form.description.length}/1000
            </p>
          </Field>

          <Field id="citizenName" label="Your name" error={errors.citizenName}>
            <input
              id="citizenName"
              value={form.citizenName}
              onChange={set('citizenName')}
              maxLength={80}
              autoComplete="name"
              placeholder="Name shown on the listing"
              className={inputCls(!!errors.citizenName)}
              {...aria('citizenName')}
            />
          </Field>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white shadow hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
          >
            {submitting ? <Spinner /> : <Send className="h-4 w-4" aria-hidden />}
            {submitting ? 'Submitting...' : 'Submit report'}
          </button>
        </form>

        <aside className="space-y-4">
          <h3 className="text-lg font-bold text-stone-900">How it works</h3>
          {[
            { icon: Send, t: '1. You post', d: 'Share what is available and where.' },
            { icon: Users, t: '2. Volunteers claim', d: 'Anyone nearby can claim the pickup on the dashboard.' },
            { icon: Timer, t: '3. Delivered fast', d: 'The status updates live until it is marked Delivered.' },
          ].map(({ icon: Icon, t, d }) => (
            <div key={t} className="flex gap-3 rounded-xl border border-stone-200 bg-white p-4">
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden />
              <div>
                <p className="font-semibold text-stone-900">{t}</p>
                <p className="text-sm text-stone-700">{d}</p>
              </div>
            </div>
          ))}
          <p className="flex gap-2 rounded-xl bg-amber-50 p-4 text-sm text-amber-950 ring-1 ring-amber-200">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
            Food safety first: only share food that is fresh, covered and safe to eat.
          </p>
        </aside>
      </div>
    </Section>
  )
}
