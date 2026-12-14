// Shared field rules for testimonial create (POST) and update (PATCH).
// Only these fields are ever written; anything else in the body is ignored.

const TEXT_FIELDS = ['client_name', 'company', 'role', 'body'] as const

export type TestimonialFields = {
  client_name?: string
  company?: string
  role?: string
  body?: string
  rating?: number
  visible?: boolean
}

/**
 * Picks and checks the writable fields present in `input`.
 * `requireAll` (create) demands every text field; update accepts any subset.
 * Returns the clean fields, or an error message for a 400.
 */
export function pickTestimonialFields(
  input: Record<string, unknown>,
  requireAll: boolean,
): { fields: TestimonialFields } | { error: string } {
  const fields: TestimonialFields = {}

  for (const key of TEXT_FIELDS) {
    const value = input[key]
    if (value === undefined) {
      if (requireAll) return { error: `${key} is required` }
      continue
    }
    if (typeof value !== 'string' || value.trim() === '') {
      return { error: `${key} must be a non-empty string` }
    }
    fields[key] = value.trim()
  }

  if (input.rating !== undefined) {
    const rating = Number(input.rating)
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return { error: 'rating must be 1–5' }
    }
    fields.rating = rating
  } else if (requireAll) {
    return { error: 'rating must be 1–5' }
  }

  if (input.visible !== undefined) {
    if (typeof input.visible !== 'boolean') return { error: 'visible must be true or false' }
    fields.visible = input.visible
  }

  return { fields }
}
