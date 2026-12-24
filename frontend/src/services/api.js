
import axios from "axios";

const api = axios.create({
    baseURL: "https://military-asset-management-system-c1n2.onrender.com/api/",
    headers: {
        "Content-Type": "application/json",
    },
});

// Attach the access token to protected API requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("access_token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

export default api;
