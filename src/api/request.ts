import axios from 'axios';

interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

const BASE_URL = '/rpa';

const instance = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

instance.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

export async function get<T>(url: string, config?: object): Promise<ApiResponse<T>> {
  const response = await instance.get<ApiResponse<T>>(url, config);
  return response.data;
}

export async function post<T>(url: string, data?: unknown, config?: object): Promise<ApiResponse<T>> {
  const response = await instance.post<ApiResponse<T>>(url, data, config);
  return response.data;
}

export async function del<T>(url: string, config?: object): Promise<ApiResponse<T>> {
  const response = await instance.delete<ApiResponse<T>>(url, config);
  return response.data;
}

export default instance;
