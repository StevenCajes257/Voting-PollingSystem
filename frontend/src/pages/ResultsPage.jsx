import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getResults } from '../services/api';
import { motion } from 'framer-motion';
import socketService from '../services/socket';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

const ResultsPage = () => {
    const { pollId } = useParams();
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchResults();
        
        socketService.connect();
        socketService.joinPoll(pollId);
        socketService.onVoteUpdate((newResults) => {
            setResults(newResults);
        });

        return () => {
            socketService.leavePoll(pollId);
            socketService.offVoteUpdate();
        };
    }, [pollId]);

    const fetchResults = async () => {
        try {
            const response = await getResults(pollId);
            setResults(response.data);
        } catch (error) {
            console.error('Failed to load results', error);
        } finally {
            setLoading(false);
        }
    };

    const totalVotes = results.reduce((sum, option) => sum + (option.vote_count || 0), 0);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="text-gray-500">Loading results...</div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto px-4 py-8">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-8"
            >
                <div className="bg-white rounded-lg shadow-md p-6">
                    <h1 className="text-3xl font-bold text-gray-800 mb-2">Poll Results</h1>
                    <p className="text-gray-600">Total Votes: {totalVotes}</p>
                </div>

                <div className="bg-white rounded-lg shadow-md p-6">
                    <h2 className="text-xl font-semibold text-gray-800 mb-4">Detailed Breakdown</h2>
                    <div className="space-y-4">
                        {results.map((option, index) => (
                            <div key={option.id}>
                                <div className="flex justify-between mb-2">
                                    <span className="font-medium text-gray-700">{option.option_text}</span>
                                    <span className="text-gray-600">
                                        {option.vote_count} votes ({option.percentage || 0}%)
                                    </span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${option.percentage || 0}%` }}
                                        transition={{ duration: 0.5, delay: index * 0.1 }}
                                        className="h-full rounded-full"
                                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default ResultsPage;