import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getPoll, vote } from '../services/api';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

const VotePage = () => {
    const { pollId } = useParams();
    const navigate = useNavigate();
    const [poll, setPoll] = useState(null);
    const [options, setOptions] = useState([]);
    const [selectedOption, setSelectedOption] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchPoll();
    }, [pollId]);

    const fetchPoll = async () => {
        try {
            const response = await getPoll(pollId);
            setPoll(response.data);
            setOptions(response.data.options || []);
        } catch (error) {
            toast.error('Failed to load poll');
            navigate('/');
        } finally {
            setLoading(false);
        }
    };

    const handleVote = async () => {
        if (!selectedOption) {
            toast.error('Please select an option');
            return;
        }

        setSubmitting(true);
        try {
            await vote(pollId, selectedOption);
            toast.success('Vote submitted successfully!');
            navigate(`/results/${pollId}`);
        } catch (error) {
            if (error.response?.status === 400) {
                toast.error('You have already voted in this poll');
                navigate(`/results/${pollId}`);
            } else {
                toast.error('Failed to submit vote');
            }
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="text-gray-500">Loading poll...</div>
            </div>
        );
    }

    return (
        <div className="max-w-3xl mx-auto px-4 py-8">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-lg shadow-md p-8"
            >
                <h1 className="text-3xl font-bold text-gray-800 mb-4">{poll?.title}</h1>
                <p className="text-gray-600 mb-8">{poll?.description}</p>

                <div className="space-y-4 mb-8">
                    {options.map((option) => (
                        <label
                            key={option.id}
                            className={`block p-4 border-2 rounded-lg cursor-pointer transition-all ${
                                selectedOption === option.id
                                    ? 'border-blue-500 bg-blue-50'
                                    : 'border-gray-200 hover:border-gray-300'
                            }`}
                        >
                            <div className="flex items-center">
                                <input
                                    type="radio"
                                    name="option"
                                    value={option.id}
                                    checked={selectedOption === option.id}
                                    onChange={() => setSelectedOption(option.id)}
                                    className="w-4 h-4 text-blue-500 mr-3"
                                />
                                <span className="text-lg text-gray-800">{option.option_text}</span>
                            </div>
                        </label>
                    ))}
                </div>

                <div className="flex gap-4">
                    <button
                        onClick={handleVote}
                        disabled={submitting}
                        className="flex-1 bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 disabled:opacity-50"
                    >
                        {submitting ? 'Submitting...' : 'Submit Vote'}
                    </button>
                    <button
                        onClick={() => navigate(`/results/${pollId}`)}
                        className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600"
                    >
                        View Results
                    </button>
                </div>
            </motion.div>
        </div>
    );
};

export default VotePage;