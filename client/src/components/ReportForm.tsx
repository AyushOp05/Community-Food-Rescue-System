import { useEffect, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { CalendarClock, CheckCircle2, LocateFixed, MapPin, Send, ShieldCheck, Timer, Users } from 'lucide-react'
import { createRecord, createRecurring, getPlaces, getRecurring, parseError } from '../api'
import { useAuth } from '../hooks/useAuth'
import { CATEGORIES } from '../types'
import type { EatingPlace, FoodRecord, NewRecordInput, RecurringSchedule } from '../types'
import { Section, Spinner } from './ui'
import { useToast } from './Toast'
import { cx } from '../utils'

const SAFETY_TAG_OPTIONS = ['Packed', 'Unpacked', 'Needs Refrigeration', 'Nut-Free', 'Dairy-Free']

type FormState = {
  title: string
  category: string
  location: string
  description: string
  citizenName: string
  servings: string
  lat: string
  lng: string
  destinationPlaceId: string
  bestBeforeHours: string
  dietaryType: 'Veg' | 'Non-Veg'
  safetyTags: string[]
  photoUrl: string
}
type Errors = Partial<Record<keyof FormState, string>>

const EMPTY: FormState = {
  title: '',
  category: '',
  location: '',
  description: '',
  citizenName: '',
  servings: '',
  lat: '',
  lng: '',
  destinationPlaceId: '',
  bestBeforeHours: '4',
  dietaryType: 'Veg',
  safetyTags: ['Packed'],
  photoUrl: '',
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

export default function ReportForm({
  onCreated,
  onTrack,
}: {
  onCreated: () => void
  onTrack?: (id: number) => void
}) {
  const toast = useToast()
  const { user } = useAuth()
  const [form, setForm] = useState<FormState>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [submitting, setSubmitting] = useState(false)
  const [places, setPlaces] = useState<EatingPlace[]>([])
  const [schedules, setSchedules] = useState<RecurringSchedule[]>([])
  const [recDonor, setRecDonor] = useState('')
  const [recTime, setRecTime] = useState('9:00 PM')
  const [recLocation, setRecLocation] = useState('')
  const [recFreq, setRecFreq] = useState('Daily')
  const [locating, setLocating] = useState(false)
  const [lastCreated, setLastCreated] = useState<FoodRecord | null>(null)

  useEffect(() => {
    getPlaces().then(setPlaces).catch(() => {})
    getRecurring().then(setSchedules).catch(() => {})
  }, [])

  function toggleTag(tag: string) {
    setForm((f) => ({
      ...f,
      safetyTags: f.safetyTags.includes(tag)
        ? f.safetyTags.filter((t) => t !== tag)
        : [...f.safetyTags, tag],
    }))
  }

  function onPhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 200_000) {
      toast.error('Please choose an image under 200 KB.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((f) => ({ ...f, photoUrl: reader.result as string }))
      }
    }
    reader.readAsDataURL(file)
  }

  async function addRecurring(e: FormEvent) {
    e.preventDefault()
    if (!recDonor.trim() || !recTime.trim() || !recLocation.trim()) {
      toast.error('Enter donor, time window, and location for recurring schedule.')
      return
    }
    try {
      const created = await createRecurring({
        donorName: recDonor.trim(),
        category: 'Cooked Meals',
        frequency: recFreq,
        windowTime: recTime.trim(),
        servings: 35,
        location: recLocation.trim(),
      })
      setSchedules((s) => [created, ...s])
      setRecDonor('')
      setRecLocation('')
      toast.success('Recurring surplus window scheduled!')
    } catch (err) {
      toast.error(parseError(err).message)
    }
  }

  useEffect(() => {
    if (user?.name && !form.citizenName) {
      setForm((f) => ({ ...f, citizenName: user.name }))
    }
  }, [user, form.citizenName])

  function useMyLocation() {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported in this browser.')
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((f) => ({
          ...f,
          lat: pos.coords.latitude.toFixed(5),
          lng: pos.coords.longitude.toFixed(5),
        }))
        setLocating(false)
        toast.success('GPS coordinates attached for the live map!')
      },
      () => {
        setLocating(false)
        toast.error('Could not access GPS location. You can still submit with address text.')
      },
      { timeout: 6000 },
    )
  }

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

    // Ensure every listing gets map coordinates so it can be tracked on the Live Map.
    const destPlace = form.destinationPlaceId
      ? places.find((p) => p.id === Number(form.destinationPlaceId))
      : undefined
    const lat = form.lat.trim()
      ? Number(form.lat)
      : destPlace
        ? Number((destPlace.lat + 0.008).toFixed(5))
        : 13.035
    const lng = form.lng.trim()
      ? Number(form.lng)
      : destPlace
        ? Number((destPlace.lng + 0.008).toFixed(5))
        : 77.595

    const payload: NewRecordInput = {
      title: form.title.trim(),
      category: form.category as NewRecordInput['category'],
      location: form.location.trim(),
      description: form.description.trim(),
      citizenName: form.citizenName.trim(),
      lat,
      lng,
      bestBeforeHours: Number(form.bestBeforeHours) || 4,
      dietaryType: form.dietaryType,
      safetyTags: form.safetyTags,
      ...(form.photoUrl ? { photoUrl: form.photoUrl } : {}),
      ...(form.servings.trim() ? { servings: Number(form.servings) } : {}),
      ...(form.destinationPlaceId ? { destinationPlaceId: Number(form.destinationPlaceId) } : {}),
    }

    setSubmitting(true)
    try {
      const created = await createRecord(payload)
      toast.success(`Listing #${created.id} is live. Thank you for rescuing food!`)
      setLastCreated(created)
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
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="location"
                value={form.location}
                onChange={set('location')}
                maxLength={160}
                placeholder="Address or landmark"
                className={inputCls(!!errors.location)}
                {...aria('location')}
              />
              <button
                type="button"
                onClick={useMyLocation}
                disabled={locating}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-100 disabled:opacity-60"
              >
                <LocateFixed className="h-4 w-4 text-emerald-700" aria-hidden />
                {locating ? 'Locating...' : form.lat ? 'GPS Pin Ready' : 'Pin My GPS'}
              </button>
            </div>
            {form.lat && form.lng && (
              <p className="mt-1 text-xs font-medium text-emerald-800">
                Map pin attached: {form.lat}, {form.lng}
              </p>
            )}
          </Field>

          {places.length > 0 && (
            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                id="bestBeforeHours"
                label="Best before (safe window)"
                hint="Prioritizes perishable cooked food on the board."
              >
                <select
                  id="bestBeforeHours"
                  value={form.bestBeforeHours}
                  onChange={set('bestBeforeHours')}
                  className={inputCls(false)}
                >
                  <option value="2">2 hours (urgent cooked meal)</option>
                  <option value="4">4 hours (freshly cooked)</option>
                  <option value="6">6 hours</option>
                  <option value="12">12 hours (bakery / dry)</option>
                  <option value="24">24 hours (packaged / produce)</option>
                </select>
              </Field>
              <Field
                id="destinationPlaceId"
                label="Suggested eating place (optional)"
                hint="Draws a pickup-to-drop-off route on the map."
              >
                <select
                  id="destinationPlaceId"
                  value={form.destinationPlaceId}
                  onChange={set('destinationPlaceId')}
                  className={inputCls(false)}
                >
                  <option value="">Any nearby shelter / eating place</option>
                  {places.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.openHours})
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          )}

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

          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-slate-800">Dietary &amp; Food Safety Tags</span>
              <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5 text-xs font-semibold">
                {(['Veg', 'Non-Veg'] as const).map((dt) => (
                  <button
                    key={dt}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, dietaryType: dt }))}
                    className={cx(
                      'rounded-md px-3 py-1 transition',
                      form.dietaryType === dt
                        ? dt === 'Veg'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-rose-600 text-white'
                        : 'text-slate-600',
                    )}
                  >
                    {dt}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {SAFETY_TAG_OPTIONS.map((tag) => {
                const active = form.safetyTags.includes(tag)
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={cx(
                      'rounded-full border px-3 py-1 text-xs font-semibold transition',
                      active
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
                        : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-100',
                    )}
                  >
                    {tag}
                  </button>
                )
              })}
            </div>
            <div>
              <label htmlFor="food-photo" className="mb-1 block text-xs font-semibold text-slate-700">
                Optional food photo (max 200 KB)
              </label>
              <input
                id="food-photo"
                type="file"
                accept="image/*"
                onChange={onPhotoChange}
                className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3 font-semibold text-white shadow-[0_8px_20px_rgba(79,70,229,0.3)] transition hover:from-blue-700 hover:to-indigo-700 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
          >
            {submitting ? <Spinner /> : <Send className="h-4 w-4" aria-hidden />}
            {submitting ? 'Submitting...' : 'Submit report'}
          </button>

          {lastCreated && (
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 text-sm text-slate-800">
              <p className="flex items-center gap-2 font-bold text-indigo-900">
                <CheckCircle2 className="h-4 w-4 text-indigo-600" aria-hidden />
                Listing #{lastCreated.id} is live: &ldquo;{lastCreated.title}&rdquo;
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {onTrack && (
                  <button
                    type="button"
                    onClick={() => onTrack(lastCreated.id)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    <MapPin className="h-3.5 w-3.5" aria-hidden />
                    Track on Live Map
                  </button>
                )}
                <a
                  href="#dashboard"
                  className="inline-flex items-center gap-1.5 rounded-full border border-indigo-300 bg-white px-4 py-1.5 text-xs font-semibold text-indigo-900 hover:bg-indigo-50"
                >
                  View in Dashboard
                </a>
              </div>
            </div>
          )}
        </form>

        <aside className="space-y-4">
          <h3 className="text-lg font-bold text-stone-900">How it works</h3>
          {[
            { icon: Send, t: '1. You post', d: 'Share what is available and where.' },
            { icon: Users, t: '2. Volunteers claim', d: 'Anyone nearby can claim the pickup on the dashboard.' },
            { icon: Timer, t: '3. Delivered fast', d: 'The status updates live until it is marked Delivered.' },
          ].map(({ icon: Icon, t, d }) => (
            <div key={t} className="flex gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" aria-hidden />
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

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <h4 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
              <CalendarClock className="h-4 w-4 text-indigo-600" aria-hidden />
              Recurring Surplus Windows
            </h4>
            <ul className="mt-2.5 space-y-2 text-xs">
              {schedules.slice(0, 3).map((s) => (
                <li key={s.id} className="rounded-lg bg-slate-50 p-2.5 text-slate-700">
                  <div className="font-semibold text-slate-900">{s.donorName}</div>
                  <div>{s.frequency} at {s.windowTime} · ~{s.servings} servings</div>
                </li>
              ))}
            </ul>
            <form onSubmit={addRecurring} className="mt-3 space-y-2 border-t border-slate-200 pt-3">
              <input
                type="text"
                value={recDonor}
                onChange={(e) => setRecDonor(e.target.value)}
                placeholder="Hostel / Bakery name"
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={recFreq}
                  onChange={(e) => setRecFreq(e.target.value)}
                  className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
                >
                  <option value="Daily">Daily</option>
                  <option value="Weekdays">Weekdays</option>
                  <option value="Weekends">Weekends</option>
                </select>
                <input
                  type="text"
                  value={recTime}
                  onChange={(e) => setRecTime(e.target.value)}
                  placeholder="9:00 PM"
                  className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                />
              </div>
              <input
                type="text"
                value={recLocation}
                onChange={(e) => setRecLocation(e.target.value)}
                placeholder="Pickup address"
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
              />
              <button
                type="submit"
                className="w-full rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Schedule Recurring Window
              </button>
            </form>
          </div>
        </aside>
      </div>
    </Section>
  )
}
