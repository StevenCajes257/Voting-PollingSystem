import { useState, useEffect } from 'react';
import { getPolls } from '../services/api';
import { motion } from 'framer-motion';

const Analytics = () => {
    const [polls, setPolls] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPolls();
    }, []);

    const fetchPolls = async () => {
        try {
            const response = await getPolls();
            setPolls(response.data);
        } catch (error) {
            console.error('Failed to load polls', error);
        } finally {
            setLoading(false);
        }
    };

    const totalVotes = polls.reduce((sum, poll) => sum + (poll.vote_count || 0), 0);
    const activePolls = polls.filter(p => p.is_active).length;

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="text-gray-500">Loading analytics...</div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-8"
            >
                <div className="bg-white rounded-lg shadow-md p-6">
                    <h1 className="text-3xl font-bold text-gray-800 mb-2">Analytics Dashboard</h1>
                    <p className="text-gray-600">Track your poll performance</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white rounded-lg shadow-md p-6 text-center">
                        <div className="text-4xl mb-2">📊</div>
                        <div className="text-2xl font-bold text-gray-800">{polls.length}</div>
                        <div className="text-gray-600">Total Polls</div>
                    </div>
                    <div className="bg-white rounded-lg shadow-md p-6 text-center">
                        <div className="text-4xl mb-2">🗳️</div>
                        <div className="text-2xl font-bold text-gray-800">{totalVotes}</div>
                        <div className="text-gray-600">Total Votes Cast</div>
                    </div>
                    <div className="bg-white rounded-lg shadow-md p-6 text-center">
                        <div className="text-4xl mb-2">✅</div>
                        <div className="text-2xl font-bold text-gray-800">{activePolls}</div>
                        <div className="text-gray-600">Active Polls</div>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow-md p-6">
                    <h2 className="text-xl font-semibold text-gray-800 mb-4">Recent Polls</h2>
                    <div className="space-y-3">
                        {polls.slice(0, 5).map((poll) => (
                            <div key={poll.id} className="border-b pb-3">
                                <p className="font-medium text-gray-800">{poll.title}</p>
                                <p className="text-sm text-gray-500">Created: {new Date(poll.created_at).toLocaleDateString()}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default Analytics;