import axios, {
  AxiosError,
  type AxiosRequestConfig,
  type AxiosResponse,
} from "axios";
import {
  clearAccessToken,
  getAccessToken,
} from "../utils/acessToken";

export const API_URL =
  import.meta.env.VITE_API_URL ?? "http://localhost:5789";

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    Accept: "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = getAccessToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401 && getAccessToken()) {
      clearAccessToken();
    }

    return Promise.reject(error);
  },
);

export async function apiClient<T>(
  endpoint: string,
  config?: AxiosRequestConfig,
): Promise<T> {
  const response: AxiosResponse<T> = await api.request({
    url: endpoint,
    ...config,
  });

  return response.data;
}

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const responseData = error.response?.data as
      | { message?: string; error?: string }
      | undefined;

    return (
      responseData?.message ??
      responseData?.error ??
      (error.code === "ERR_NETWORK"
        ? "Não foi possível conectar ao servidor."
        : "Não foi possível concluir a requisição.")
    );
  }

  return error instanceof Error
    ? error.message
    : "Não foi possível concluir a requisição.";
}
