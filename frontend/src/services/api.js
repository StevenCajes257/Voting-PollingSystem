import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add token to requests
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Handle response errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth endpoints
export const register = (userData) => api.post('/auth/register', userData);
export const login = (userData) => api.post('/auth/login', userData);

// Poll endpoints
export const getPolls = () => api.get('/polls');
export const getPoll = (id) => api.get(`/polls/${id}`);
export const createPoll = (pollData) => api.post('/polls/admin/polls', pollData);
export const vote = (pollId, optionId) => api.post(`/votes/${pollId}/vote`, { optionId });
export const getResults = (pollId) => api.get(`/votes/${pollId}/results`);

export default api;