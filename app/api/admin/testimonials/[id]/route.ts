export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { testimonials } from '@/drizzle/schema'
import { requireAuth } from '@/lib/session'
import { eq } from 'drizzle-orm'
import { pickTestimonialFields } from '../validate'

export const runtime = 'nodejs'

type Params = { params: { id: string } }

export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    await requireAuth()
  } catch (res) {
    return res as NextResponse
  }

  const id = Number(params.id)
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: 'Invalid id' }, { status: 400 })
  }

  const body = await req.json().catch(() => null)
  if (!body) return NextResponse.json({ error: 'Bad request' }, { status: 400 })

  // Whitelist + type-check; id, created_at and unknown keys are dropped.
  const picked = pickTestimonialFields(body, false)
  if ('error' in picked) return NextResponse.json({ error: picked.error }, { status: 400 })
  if (Object.keys(picked.fields).length === 0) {
    return NextResponse.json({ error: 'Nothing to update' }, { status: 400 })
  }

  const [row] = await db
    .update(testimonials)
    .set(picked.fields)
    .where(eq(testimonials.id, id))
    .returning()

  if (!row) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(row)
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    await requireAuth()
  } catch (res) {
    return res as NextResponse
  }

  const id = Number(params.id)
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: 'Invalid id' }, { status: 400 })
  }

  await db.delete(testimonials).where(eq(testimonials.id, id))
  return NextResponse.json({ ok: true })
}
