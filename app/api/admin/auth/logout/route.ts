export const dynamic = 'force-dynamic'

import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/session'

export const runtime = 'nodejs'

// Called by a native <form> in the admin layout, so answer with a redirect
// (303 turns the POST into a GET) rather than JSON the browser would display.
export async function POST(req: NextRequest) {
  const session = await getSession()
  session.destroy()
  return NextResponse.redirect(new URL('/admin/login', req.url), 303)
}
