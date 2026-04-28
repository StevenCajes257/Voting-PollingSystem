import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const Navbar = () => {
    const { user, logout } = useAuth();

    if (!user) return null;

    return (
        <nav className="bg-white shadow-lg">
            <div className="max-w-7xl mx-auto px-4">
                <div className="flex justify-between items-center h-16">
                    <Link to="/" className="flex items-center space-x-2">
                        <span className="text-2xl">🗳️</span>
                        <span className="font-bold text-xl text-gray-800">PollMaster</span>
                    </Link>
                    
                    <div className="flex items-center space-x-4">
                        <Link to="/" className="text-gray-700 hover:text-gray-900">Polls</Link>
                        {user?.is_admin === 1 && (
                            <>
                                <Link to="/admin/create" className="text-gray-700 hover:text-gray-900">Create Poll</Link>
                                <Link to="/analytics" className="text-gray-700 hover:text-gray-900">Analytics</Link>
                            </>
                        )}
                        <div className="flex items-center space-x-3">
                            <span className="text-sm text-gray-600">👤 {user.username}</span>
                            <button
                                onClick={logout}
                                className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;