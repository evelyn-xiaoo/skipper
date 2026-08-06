import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET() {
  const cookieStore = await cookies();
  const refresh_token = cookieStore.get('spotify_refresh_token')?.value;

  if (!refresh_token) {
    return NextResponse.json({ error: 'missing_refresh_token' }, { status: 400 });
  }

  const tokenResponse = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      'content-type': 'application/x-www-form-urlencoded',
      Authorization:
        'Basic ' +
        Buffer.from(
          `${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`
        ).toString('base64'),
    },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token,
    }),
  });

  if (!tokenResponse.ok) {
    console.error('Refresh token request failed:', await tokenResponse.text());
    return NextResponse.json({ error: 'refresh_failed' }, { status: 500 });
  }

  const data = await tokenResponse.json();

  // Update cookie
  cookieStore.set('spotify_access_token', data.access_token, {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 3600,
  });

  return NextResponse.json({ access_token: data.access_token });
}
