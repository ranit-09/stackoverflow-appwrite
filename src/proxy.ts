import { NextResponse, NextRequest } from 'next/server'
import getOrCreateDB from './models/server/dbSetup'
import getOrCreateStorage from './models/server/storageSetup'
 
// This function can be marked `async` if using `await` inside
export function proxy(request: NextRequest) {

    Promise.all([
        getOrCreateDB(),
        getOrCreateStorage()
    ])

  return NextResponse.next()
}
 
export const config = {
  matcher: '/((?!api|_next/static|_next/image|favicon.ico).*)',
}