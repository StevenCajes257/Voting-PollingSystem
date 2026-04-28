import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getPolls } from '../services/api';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';

const PollList = () => {
    const [polls, setPolls] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();

    useEffect(() => {
        fetchPolls();
    }, []);

    const fetchPolls = async () => {
        try {
            const response = await getPolls();
            setPolls(response.data);
        } catch (error) {
            toast.error('Failed to load polls');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="text-gray-500">Loading polls...</div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800">Active Polls</h1>
                <p className="text-gray-600 mt-2">Cast your vote and see real-time results</p>
            </div>

            {polls.length === 0 ? (
                <div className="bg-white rounded-lg shadow-md p-12 text-center">
                    <p className="text-gray-500">No active polls at the moment.</p>
                    {user?.is_admin === 1 && (
                        <Link to="/admin/create" className="inline-block mt-4 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600">
                            Create First Poll
                        </Link>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {polls.map((poll, index) => (
                        <motion.div
                            key={poll.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
                        >
                            <h3 className="text-xl font-semibold text-gray-800 mb-2">
                                {poll.title}
                            </h3>
                            <p className="text-gray-600 mb-4">
                                {poll.description || 'Cast your vote now!'}
                            </p>
                            <div className="flex gap-3">
                                <Link
                                    to={`/vote/${poll.id}`}
                                    className="flex-1 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 text-center"
                                >
                                    Vote Now
                                </Link>
                                <Link
                                    to={`/results/${poll.id}`}
                                    className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 text-center"
                                >
                                    Results
                                </Link>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default PollList;