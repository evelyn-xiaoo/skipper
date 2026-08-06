'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';

interface PlayingData {
  id: string;
  name: string;
  images: { url: string }[];
  progress_ms: Int16Array;
  duration: Int16Array;
}

interface StartPageProps {
  params: Promise<{ id?: string }>;
}

export default function StartPage({ params }: StartPageProps) {
  const router = useRouter();
  const [playingData, setPlayingData] = useState<PlayingData | null>(null);

  // ✅ Unwrap the promise using React.use()
  const { id } = use(params);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const playerRes = await fetch(`/api/me/player`);
        if (!playerRes.ok) throw new Error('Failed to fetch playlists');
        const playerData = await playerRes.json();
        console.log('Player:', playerData);
        setPlayingData(playerData);
      } catch (err) {
        console.error(err);
      }
    };

    fetchData();
  }, [router]);

  return (
    <div>
      <h1>Cleaning Playlist</h1>
      <p>Playlist ID: {id}</p>
    </div>
  );
}
