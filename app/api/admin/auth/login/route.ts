export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { timingSafeEqual } from 'node:crypto'
import { getSession } from '@/lib/session'
import { checkRateLimit, getIp } from '@/lib/rate-limiter'

export const runtime = 'nodejs'

const BCRYPT_HASH = /^\$2[aby]\$\d{2}\$/

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a)
  const bb = Buffer.from(b)
  return ab.length === bb.length && timingSafeEqual(ab, bb)
}

export async function POST(req: NextRequest) {
  const ip = getIp(req)
  const { ok, retryAfter } = checkRateLimit(ip, 5, 60_000)
  if (!ok) {
    return NextResponse.json(
      { error: 'Too many requests' },
      { status: 429, headers: { 'Retry-After': String(retryAfter) } },
    )
  }

  const body = await req.json().catch(() => null)
  if (!body || typeof body.password !== 'string') {
    return NextResponse.json({ error: 'Bad request' }, { status: 400 })
  }

  const adminPassword = process.env.ADMIN_PASSWORD
  if (!adminPassword) {
    return NextResponse.json({ error: 'Server misconfigured' }, { status: 500 })
  }

  // One mode per configured value: a bcrypt hash is only ever compared as a
  // hash, so submitting the hash string itself can never log in.
  const isValid = BCRYPT_HASH.test(adminPassword)
    ? await bcrypt.compare(body.password, adminPassword).catch(() => false)
    : safeEqual(body.password, adminPassword)

  if (!isValid) {
    return NextResponse.json({ error: 'Invalid password' }, { status: 401 })
  }

  const session = await getSession()
  session.isLoggedIn = true
  await session.save()

  return NextResponse.json({ ok: true })
}
