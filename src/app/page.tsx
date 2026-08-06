'use client';

import Image from "next/image";
import { useEffect } from "react";
import { useRouter } from "next/navigation";


export default function Home() {
  const router = useRouter();

  useEffect(() => {
    // Get hash params from URL
    const hashParams = new URLSearchParams(
      window.location.hash.substring(1) // Remove the # symbol
    );
    
    const accessToken = hashParams.get('access_token');
    const refreshToken = hashParams.get('refresh_token');

    if (accessToken) {
      // Store tokens in localStorage or state management solution
      localStorage.setItem('spotify_access_token', accessToken);
      if (refreshToken) {
        localStorage.setItem('spotify_refresh_token', refreshToken);
      }
      
      // Clear the URL hash
      window.location.hash = '';
      
      // Redirect to dashboard or handle logged in state
      router.push('/dashboard');
    }
  }, [router]);

  return (
    <div className="font-sans grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20">
      <main className="flex flex-col gap-[32px] row-start-2 items-center sm:items-start">
        <div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-center sm:text-left leading-[1.1]">
            Welcome to{" "}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#0070f3] to-[#7928ca]">
              Skipper
            </span>
          </h1>
          <p className="mt-3 text-lg text-center sm:text-left text-muted-foreground">
            Track which songs you tend to skip when listening to a playlist on Spotify
          </p>
        </div>

        <div className="flex justify-center w-full">
          <a
            className="rounded-full border border-solid border-transparent transition-colors flex items-center justify-center bg-foreground text-background gap-2 hover:bg-[#383838] dark:hover:bg-[#ccc] font-medium text-sm sm:text-base h-10 sm:h-12 px-4 sm:px-5 sm:w-auto"
            href="/api/auth"
          >
            Login with Spotify
          </a>
        </div>
      </main>
      <footer className="row-start-3 flex gap-[24px] flex-wrap items-center justify-center">
        <a
          className="flex items-center gap-2 hover:underline hover:underline-offset-4"
          href="https://evelynxiao.netlify.app/"
          target="_blank"
          rel="noopener noreferrer"
        >
          <Image
            aria-hidden
            src="/globe.svg"
            alt="Globe icon"
            width={16}
            height={16}
          />
          View Evelyn's other projects!
        </a>
      </footer>

      
    </div>
  );
}
