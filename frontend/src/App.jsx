import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuth } from './hooks/useAuth';
import Login from './pages/Login';
import Register from './pages/Register';
import PollList from './pages/PollList';
import VotePage from './pages/VotePage';
import ResultsPage from './pages/ResultsPage';
import AdminCreatePoll from './pages/AdminCreatePoll';
import Analytics from './pages/Analytics';
import Navbar from './components/Navbar';

const ProtectedRoute = ({ children, adminOnly = false }) => {
    const { user, loading } = useAuth();
    
    if (loading) {
        return <div className="flex justify-center items-center h-screen">Loading...</div>;
    }
    
    if (!user) {
        return <Navigate to="/login" />;
    }
    
    if (adminOnly && !user.is_admin) {
        return <Navigate to="/" />;
    }
    
    return children;
};

function App() {
    return (
        <Router>
            <div className="min-h-screen bg-gray-100">
                <Navbar />
                <Toaster position="top-right" />
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/" element={
                        <ProtectedRoute>
                            <PollList />
                        </ProtectedRoute>
                    } />
                    <Route path="/vote/:pollId" element={
                        <ProtectedRoute>
                            <VotePage />
                        </ProtectedRoute>
                    } />
                    <Route path="/results/:pollId" element={
                        <ProtectedRoute>
                            <ResultsPage />
                        </ProtectedRoute>
                    } />
                    <Route path="/admin/create" element={
                        <ProtectedRoute adminOnly={true}>
                            <AdminCreatePoll />
                        </ProtectedRoute>
                    } />
                    <Route path="/analytics" element={
                        <ProtectedRoute adminOnly={true}>
                            <Analytics />
                        </ProtectedRoute>
                    } />
                </Routes>
            </div>
        </Router>
    );
}

export default App;