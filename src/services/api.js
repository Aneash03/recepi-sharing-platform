import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3002/api';

// Create axios instance with default config
const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    // Add timeout and error handling
    timeout: 10000,
    validateStatus: (status) => {
        return status >= 200 && status < 500; // Handle only server errors automatically
    }
});

// Add request interceptor with error handling
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        console.log('API Request:', {
            method: config.method,
            url: config.url,
            data: config.data
        });
        return config;
    },
    (error) => {
        console.error('Request Error:', error);
        return Promise.reject(error);
    }
);

// Add response interceptor with error handling
api.interceptors.response.use(
    (response) => {
        console.log('API Response:', {
            status: response.status,
            data: response.data
        });
        return response;
    },
    (error) => {
        console.error('Response Error:', {
            message: error.message,
            response: error.response?.data,
            status: error.response?.status
        });
        return Promise.reject(error);
    }
);

export const auth = {
    register: (userData) => api.post('/users/register', userData),
    login: (credentials) => api.post('/users/login', credentials),
    getProfile: () => api.get('/users/profile'),
    updateProfile: (userData) => api.patch('/users/profile', userData),
};

export const recipes = {
    getAll: (params) => api.get('/recipes', { params }),
    getById: (id) => api.get(`/recipes/${id}`),
    create: (recipeData) => api.post('/recipes', recipeData),
    update: (id, recipeData) => api.patch(`/recipes/${id}`, recipeData),
    delete: (id) => api.delete(`/recipes/${id}`),
    toggleLike: (id) => api.post(`/recipes/${id}/like`),
    addComment: (id, comment) => api.post(`/recipes/${id}/comments`, { text: comment }),
};

export default api;