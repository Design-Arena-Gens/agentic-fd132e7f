import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api';

export const http = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: false,
});

http.interceptors.request.use((config) => {
  const tokens = localStorage.getItem('smartfinance_tokens');
  if (tokens) {
    const { access } = JSON.parse(tokens) as { access: string };
    if (access) {
      config.headers.Authorization = `Bearer ${access}`;
    }
  }
  return config;
});

http.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      const tokens = localStorage.getItem('smartfinance_tokens');
      if (tokens) {
        const parsed = JSON.parse(tokens) as { access: string; refresh?: string };
        if (parsed.refresh) {
          try {
            const refreshResponse = await axios.post(`${API_BASE_URL}/accounts/auth/refresh/`, {
              refresh: parsed.refresh,
            });
            const rotated = {
              access: refreshResponse.data.access,
              refresh: refreshResponse.data.refresh ?? parsed.refresh,
            };
            localStorage.setItem('smartfinance_tokens', JSON.stringify(rotated));
            error.config.headers.Authorization = `Bearer ${rotated.access}`;
            return http.request(error.config);
          } catch {
            localStorage.removeItem('smartfinance_tokens');
            window.location.href = '/login';
          }
        }
      }
    }
    return Promise.reject(error);
  },
);

export default http;
