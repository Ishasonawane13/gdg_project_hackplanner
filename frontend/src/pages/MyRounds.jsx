import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getUserRounds, removeFromUserRounds } from '../services/firestoreService';
import HackathonCard from '../components/HackathonCard';

function MyRounds() {
    const { user, signInWithGoogle } = useAuth();
    const [rounds, setRounds] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) {
            loadRounds();
        } else {
            setLoading(false);
        }
    }, [user]);

    const loadRounds = async () => {
        try {
            setLoading(true);
            const data = await getUserRounds(user.uid);
            setRounds(data);
        } catch (error) {
            console.error('Error loading rounds:', error);
        } finally {
            setLoading(false);
        }
    };

    const removeFromCalendar = async (id) => {
        try {
            await removeFromUserRounds(user.uid, id);
            setRounds((prev) => prev.filter((r) => r._id !== id));
        } catch (error) {
            console.error('Error removing from rounds:', error);
        }
    };

    if (loading) {
        return (
            <div className="p-6 flex justify-center items-center min-h-[50vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    // Show sign-in prompt if not logged in
    if (!user) {
        return (
            <div className="p-6 flex flex-col items-center justify-center min-h-[50vh]">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-800 mb-4">My Rounds</h2>
                    <p className="text-gray-600 mb-6">Sign in to save and track your hackathons!</p>
                    <button
                        onClick={signInWithGoogle}
                        className="flex items-center gap-3 px-6 py-3 bg-white border border-gray-300 rounded-lg shadow-md hover:shadow-lg transition-shadow mx-auto"
                    >
                        <svg className="w-5 h-5" viewBox="0 0 24 24">
                            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                        </svg>
                        <span className="text-gray-700 font-medium">Continue with Google</span>
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">My Rounds</h2>
            {rounds.length === 0 ? (
                <p className="text-gray-500 text-center py-10">
                    No hackathons saved yet. Go to All Sources to add some!
                </p>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {rounds.map((h) => (
                        <HackathonCard 
                            key={h._id} 
                            data={h} 
                            onRemove={removeFromCalendar} 
                            onAdd={() => {}} 
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

export default MyRounds;
