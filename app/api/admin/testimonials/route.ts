export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { testimonials } from '@/drizzle/schema'
import { requireAuth } from '@/lib/session'
import { desc } from 'drizzle-orm'
import { pickTestimonialFields } from './validate'

export const runtime = 'nodejs'

export async function GET() {
  try {
    await requireAuth()
  } catch (res) {
    return res as NextResponse
  }

  const rows = await db
    .select()
    .from(testimonials)
    .orderBy(desc(testimonials.created_at))

  return NextResponse.json(rows)
}

export async function POST(req: NextRequest) {
  try {
    await requireAuth()
  } catch (res) {
    return res as NextResponse
  }

  const body = await req.json().catch(() => null)
  if (!body) return NextResponse.json({ error: 'Bad request' }, { status: 400 })

  const picked = pickTestimonialFields(body, true)
  if ('error' in picked) return NextResponse.json({ error: picked.error }, { status: 400 })
  const f = picked.fields

  const [row] = await db
    .insert(testimonials)
    .values({
      client_name: f.client_name!,
      company: f.company!,
      role: f.role!,
      body: f.body!,
      rating: f.rating!,
      visible: f.visible ?? true,
    })
    .returning()

  return NextResponse.json(row, { status: 201 })
}
