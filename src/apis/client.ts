import axios from 'axios';

// API Base URL - update this when deploying to production
const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://sheffieldexpensetracker-on7ovwveza-uc.a.run.app';

// Create axios instance with default config
const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response.data,
    (error) => {
        console.error('API Error:', error.response?.data || error.message);
        return Promise.reject(error.response?.data || error);
    }
);

export default api;
