import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { MessageSquareHeart, Send, Star } from 'lucide-react'
import { createFeedback, getFeedback, isCancel, parseError } from '../api'
import type { FeedbackEntry } from '../types'
import { Section, Spinner } from './ui'
import { useToast } from './Toast'
import { cx, timeAgo } from '../utils'

const RATING_LABELS = ['Poor', 'Fair', 'Good', 'Very good', 'Excellent']

function Stars({ value, size = 'h-4 w-4' }: { value: number; size?: string }) {
  return (
    <span className="inline-flex" role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={cx(size, n <= value ? 'fill-amber-400 text-amber-500' : 'text-stone-300')}
          aria-hidden
        />
      ))}
    </span>
  )
}

export default function Feedback({ onSubmitted }: { onSubmitted: () => void }) {
  const toast = useToast()
  const [name, setName] = useState('')
  const [rating, setRating] = useState(0)
  const [hover, setHover] = useState(0)
  const [comment, setComment] = useState('')
  const [errors, setErrors] = useState<{ rating?: string; comment?: string }>({})
  const [submitting, setSubmitting] = useState(false)
  const [items, setItems] = useState<FeedbackEntry[]>([])
  const [version, setVersion] = useState(0)

  useEffect(() => {
    const ctrl = new AbortController()
    getFeedback(ctrl.signal)
      .then(setItems)
      .catch((e) => {
        if (!isCancel(e)) setItems([]) // testimonials are optional, so fail quietly
      })
    return () => ctrl.abort()
  }, [version])

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const found: typeof errors = {}
    if (rating < 1) found.rating = 'Please choose a star rating.'
    if (comment.trim().length < 3) found.comment = 'Please write a short comment.'
    setErrors(found)
    if (Object.keys(found).length) return

    setSubmitting(true)
    try {
      await createFeedback({ name: name.trim(), rating, comment: comment.trim() })
      toast.success('Thank you for your feedback!')
      setName('')
      setRating(0)
      setComment('')
      setVersion((v) => v + 1)
      onSubmitted()
    } catch (err) {
      const info = parseError(err)
      setErrors({
        rating: info.fieldErrors.rating,
        comment: info.fieldErrors.comment,
      })
      toast.error(info.message)
    } finally {
      setSubmitting(false)
    }
  }

  const shown = hover || rating

  return (
    <Section
      id="feedback"
      eyebrow="Feedback"
      title="Help us improve"
      intro="Tell us what worked and what did not. Your feedback shapes the next version."
    >
      <div className="grid gap-8 lg:grid-cols-2">
        <form
          onSubmit={onSubmit}
          noValidate
          className="space-y-5 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-8"
        >
          <fieldset>
            <legend className="mb-2 text-sm font-semibold text-stone-800">Your rating</legend>
            <div
              role="radiogroup"
              aria-label="Star rating"
              className="flex items-center gap-1"
              onMouseLeave={() => setHover(0)}
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={rating === n}
                  aria-label={`${n} star${n === 1 ? '' : 's'}, ${RATING_LABELS[n - 1]}`}
                  onClick={() => {
                    setRating(n)
                    setErrors((er) => ({ ...er, rating: undefined }))
                  }}
                  onMouseEnter={() => setHover(n)}
                  className="rounded p-1"
                >
                  <Star
                    className={cx(
                      'h-8 w-8 transition-colors',
                      n <= shown ? 'fill-amber-400 text-amber-500' : 'text-stone-400',
                    )}
                    aria-hidden
                  />
                </button>
              ))}
              <span className="ml-2 text-sm font-medium text-stone-700" aria-live="polite">
                {shown ? RATING_LABELS[shown - 1] : ''}
              </span>
            </div>
            {errors.rating && <p className="mt-1 text-sm font-medium text-red-700">{errors.rating}</p>}
          </fieldset>

          <div>
            <label htmlFor="fb-name" className="mb-1 block text-sm font-semibold text-stone-800">
              Name (optional)
            </label>
            <input
              id="fb-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={80}
              autoComplete="name"
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-stone-900"
            />
          </div>

          <div>
            <label htmlFor="fb-comment" className="mb-1 block text-sm font-semibold text-stone-800">
              Comment
            </label>
            <textarea
              id="fb-comment"
              rows={4}
              value={comment}
              onChange={(e) => {
                setComment(e.target.value)
                if (errors.comment) setErrors((er) => ({ ...er, comment: undefined }))
              }}
              maxLength={600}
              aria-invalid={errors.comment ? true : undefined}
              placeholder="What did you like? What should we improve?"
              className={cx(
                'w-full rounded-lg border bg-white px-3 py-2.5 text-stone-900 placeholder:text-stone-500',
                errors.comment ? 'border-red-500' : 'border-stone-300',
              )}
            />
            {errors.comment && <p className="mt-1 text-sm font-medium text-red-700">{errors.comment}</p>}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3 font-semibold text-white shadow-[0_8px_20px_rgba(79,70,229,0.28)] transition hover:from-blue-700 hover:to-indigo-700 disabled:opacity-70"
          >
            {submitting ? <Spinner /> : <Send className="h-4 w-4" aria-hidden />}
            {submitting ? 'Sending...' : 'Send feedback'}
          </button>
        </form>

        <div>
          <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <MessageSquareHeart className="h-5 w-5 text-indigo-600" aria-hidden />
            What people are saying
          </h3>
          {items.length === 0 ? (
            <p className="mt-4 text-stone-700">No feedback yet. Be the first to share your thoughts.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {items.slice(0, 4).map((f) => (
                <li key={f.id} className="rounded-xl border border-stone-200 bg-white p-4">
                  <div className="flex items-center justify-between gap-2">
                    <Stars value={f.rating} />
                    <span className="text-xs text-stone-600">{timeAgo(f.createdAt)}</span>
                  </div>
                  <p className="mt-2 text-stone-800">{f.comment}</p>
                  <p className="mt-1 text-sm font-semibold text-stone-700">{f.name}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Section>
  )
}
