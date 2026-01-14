import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getHackathonsWithUserStatus, addToUserRounds, removeFromUserRounds } from '../services/firestoreService';
import HackathonCard from '../components/HackathonCard';

function AllSources() {
    const { user } = useAuth();
    const [hackathons, setHackathons] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadHackathons();
    }, [user]);

    const loadHackathons = async () => {
        try {
            setLoading(true);
            const data = await getHackathonsWithUserStatus(user?.uid);
            setHackathons(data);
        } catch (error) {
            console.error('Error loading hackathons:', error);
        } finally {
            setLoading(false);
        }
    };

    const addToCalendar = async (id) => {
        if (!user) {
            alert('Please sign in to save hackathons to your rounds!');
            return;
        }
        
        try {
            await addToUserRounds(user.uid, id);
            setHackathons((prev) => 
                prev.map((h) => (h._id === id ? { ...h, addedToRounds: true } : h))
            );
        } catch (error) {
            console.error('Error adding to rounds:', error);
        }
    };

    const removeFromCalendar = async (id) => {
        if (!user) return;
        
        try {
            await removeFromUserRounds(user.uid, id);
            setHackathons((prev) => 
                prev.map((h) => (h._id === id ? { ...h, addedToRounds: false } : h))
            );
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

    return (
        <div className="p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">All Sources</h2>
            {hackathons.length === 0 ? (
                <p className="text-gray-500 text-center py-10">No hackathons found. Check back later!</p>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {hackathons.map((h) => (
                        <HackathonCard 
                            key={h._id} 
                            data={h} 
                            onAdd={addToCalendar} 
                            onRemove={removeFromCalendar} 
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

export default AllSources;