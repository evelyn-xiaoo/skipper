import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

// Add environment variables validation
const validateEnvVariables = () => {
  const required = ['SPOTIFY_CLIENT_ID', 'SPOTIFY_CLIENT_SECRET', 'REDIRECT_URI'];
  for (const variable of required) {
    if (!process.env[variable]) {
      throw new Error(`Missing required environment variable: ${variable}`);
    }
  }
};

export async function GET(request: Request) {
  try {
    validateEnvVariables();

    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code');
    const state = searchParams.get('state');
    const storedState = (await cookies()).get('spotify_auth_state')?.value;

    if (!code || !state) {
      console.error('Missing required parameters');
      return NextResponse.redirect('http://127.0.0.1:3000/?error=missing_params');
    }

    if (state !== storedState) {
      console.error('State mismatch');
      return NextResponse.redirect('http://127.0.0.1:3000/?error=state_mismatch');
    }

    const tokenResponse = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        'content-type': 'application/x-www-form-urlencoded',
        Authorization: 'Basic ' + Buffer.from(`${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`).toString('base64')
      },
      body: new URLSearchParams({
        code: code,
        redirect_uri: `${process.env.REDIRECT_URI}`,
        grant_type: 'authorization_code'
      })
    });

    if (!tokenResponse.ok) {
      const errorData = await tokenResponse.json();
      console.error('Token request failed:', errorData);
      return NextResponse.redirect('http://127.0.0.1:3000/?error=token_error');
    }

    const data = await tokenResponse.json();
    
    const cookieStore = await cookies();
    cookieStore.set('spotify_access_token', data.access_token, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 3600, // expires in 1 hour
    });

    if (data.refresh_token) {
      cookieStore.set('spotify_refresh_token', data.refresh_token, {
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 30, // ~30 days
      });
    }

    return NextResponse.redirect('http://127.0.0.1:3000/dashboard');
  } catch (error) {
    console.error('Auth error:', error);
    return NextResponse.redirect('http://127.0.0.1:3000/?error=server_error');
  }
}