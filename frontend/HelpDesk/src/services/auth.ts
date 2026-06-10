import { ENDPOINTS } from "../constants/endpoints";
import { QUERY_KEYS } from "../constants/queryKeys";
import { queryClient } from "../lib/queryClient";
import { clearAccessToken, getAccessToken } from "../utils/acessToken";
import { clearStoredUser } from "../utils/userSession";
import { api } from "./apiClient";

export const authService = {
  getToken: getAccessToken,
  async logout() {
    try {
      await api.post(ENDPOINTS.AUTH.LOGOUT);
    } catch (error) {
      console.error("Erro ao fazer logout:", error);
    } finally {
      clearAccessToken();
      clearStoredUser();
      queryClient.removeQueries({ queryKey: QUERY_KEYS.ME });
    }
  },
  isAuthenticated() {
    return Boolean(getAccessToken());
  },
};
