// js/api.js
const API_BASE_URL = 'https://clipdrop-backend.dujing0814.workers.dev'; // <== IMPORTANT: We will replace this later.

const api = {
    getToken: () => localStorage.getItem('clipdrop_token'),
    request: async (endpoint, method = 'GET', body = null) => {
        const headers = { 'Content-Type': 'application/json' };
        const token = api.getToken();
        if (token) headers['Authorization'] = `Bearer ${token}`;
        const config = { method, headers };
        if (body) config.body = JSON.stringify(body);
        const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ error: 'An unknown API error occurred' }));
            throw new Error(errorData.error);
        }
        const contentType = response.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) return response.json();
        return response.text();
    },
};