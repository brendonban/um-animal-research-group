/* CV uploads for job applications, stored in Vercel Blob (free on the Hobby plan within its limits).
   The browser sends the file straight to Vercel Blob; this route only hands out a short-lived upload permission,
   and only to someone signed in with Google through the website's Firebase project. */
import { handleUpload } from '@vercel/blob/client';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { NextResponse } from 'next/server';

const PROJECT = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
const KEYS = createRemoteJWKSet(new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'));

async function signedInUser(token) {
  const { payload } = await jwtVerify(token || '', KEYS, { issuer: `https://securetoken.google.com/${PROJECT}`, audience: PROJECT });
  if (!payload.email || payload.email_verified !== true) throw new Error('Sign in with Google first.');
  return payload;
}

/* The page asks this first, so it only offers uploads once a Blob store is connected. */
export async function GET() {
  return NextResponse.json({ enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN && PROJECT) });
}

export async function POST(request) {
  const body = await request.json();
  try {
    const json = await handleUpload({
      body, request,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const user = await signedInUser(clientPayload);
        if (!/^applications\/[A-Za-z0-9]{10,40}\/(cv|transcript|other)\.pdf$/.test(pathname)) throw new Error('Not allowed.');
        return {
          allowedContentTypes: ['application/pdf'],
          maximumSizeInBytes: 10 * 1024 * 1024,
          addRandomSuffix: true,
          tokenPayload: JSON.stringify({ uid: user.sub, email: user.email })
        };
      },
      onUploadCompleted: async () => {}
    });
    return NextResponse.json(json);
  } catch (e) {
    return NextResponse.json({ error: e.message || 'Upload refused.' }, { status: 400 });
  }
}
