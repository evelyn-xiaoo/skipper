import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import crypto from 'crypto';

export async function GET() {
  const state = crypto.randomBytes(60).toString('hex').slice(0, 16);
  const cookieStore = await cookies();
  cookieStore.set('spotify_auth_state', state);
  
  const scope = 'user-read-private user-read-email user-read-playback-state';
  const CLIENT_ID = `${process.env.SPOTIFY_CLIENT_ID}`;
  // Hardcode the redirect URI for debugging
  const REDIRECT_URI = `${process.env.REDIRECT_URI}` || 'http://127.0.0.1:3000/api/callback';

  if (!CLIENT_ID) {
    throw new Error('Missing required environment variable: SPOTIFY_CLIENT_ID');
  }

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: CLIENT_ID,
    scope: scope,
    redirect_uri: REDIRECT_URI,
    state: state
  });

  console.log('Redirect URI:', REDIRECT_URI); // Debug log

  return NextResponse.redirect(`https://accounts.spotify.com/authorize?${params.toString()}`);
}