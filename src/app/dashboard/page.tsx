'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface UserData {
  display_name: string;
  email: string;
  images: { url: string }[];
  id: string;
}

interface Playlist {
  id: string;
  name: string;
  images: { url: string }[];
  tracks: { total: number };
}

interface UserPlaylists {
  items: Playlist[];
}

export default function Dashboard() {
  const router = useRouter();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [userPlaylists, setUserPlaylists] = useState<UserPlaylists | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
        try {
            const res = await fetch('/api/me');
            if (res.status === 401) {
                // no access token, redirect home to sign in again
                router.push('/');
                return;
            }
            if (!res.ok) throw new Error('Failed to fetch user data');

            const data = await res.json();
            console.log('User:', data);
            setUserData(data);

            const playlistsRes = await fetch(`/api/me/playlists`);
            if (!playlistsRes.ok) throw new Error('Failed to fetch playlists');
            const playlistsData = await playlistsRes.json();
            console.log('Playlists:', playlistsData);
            setUserPlaylists(playlistsData);
        } catch(err) {
            console.error(err)
        } finally {
            setLoading(false);
        }
    };

    fetchData();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8">
        <div className="max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold mb-8">
            Welcome, {userData?.display_name}!
            </h1>
        
            <div className="bg-foreground/5 rounded-lg p-6">
            <h2 className="text-xl font-semibold">Your Profile</h2>
            {userData && (
                <div className="space-y-2">
                <p>Email: {userData.email}</p>
                {userData.images?.[0]?.url && (
                    <img 
                    src={userData.images[0].url} 
                    alt="Profile" 
                    className="w-16 h-16 rounded-full"
                    />
                )}
                </div>
            )}
            </div>

            <div className="bg-foreground/5 rounded-lg p-6 mt-4">
                <h2 className="text-xl font-semibold mb-4">Select a playlists to clean!</h2>
                {userPlaylists && userPlaylists.items.length > 0 ? (
                    <ul className="space-y-2">
                        {userPlaylists.items.map((playlist) => (
                            <li
                            key={playlist.id}
                            className="flex items-center space-x-3 rounded hover:border-2 hover:border-blue-500 transition"
                            >
                                <a href={`start/${playlist.id}`} className="flex items-center space-x-3 w-full">
                                    {playlist.images?.[0]?.url && (
                                    <img
                                        src={playlist.images[0].url}
                                        alt={playlist.name}
                                        className="w-12 h-12 rounded"
                                    />
                                    )}
                                    <div>
                                    <p className="font-medium">{playlist.name}</p>
                                    <p className="text-sm text-gray-500">{playlist.tracks.total} tracks</p>
                                    </div>
                                </a>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p>No playlists found.</p>
                )}
                <p className='text-sm text-black-500 mt-4 ml-4'>Not seeing a playlist? Make sure it's public on your Spotify account!</p>

            </div>
        </div>
    </div>
  );
}
