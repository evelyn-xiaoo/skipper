import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET() {
  const access_token = (await cookies()).get('spotify_access_token')?.value;

  if (!access_token) {
    return NextResponse.json({ error: 'missing_access_token' }, { status: 401 });
  }

  const res = await fetch('https://api.spotify.com/v1/me/player', {
    headers: {
      Authorization: `Bearer ${access_token}`,
    },
  });

  if (res.status === 204) {
    return NextResponse.json(
    { isPlaying: false, item: null, message: "No content (no active playback)" },
    { status: 204 }
    );
  }

  if (!res.ok) {
    console.error('Spotify playlists request failed:', await res.text());
    return NextResponse.json({ error: 'spotify_request_failed' }, { status: 500 });
  }

  const data = await res.json();
  return NextResponse.json(data);
}
