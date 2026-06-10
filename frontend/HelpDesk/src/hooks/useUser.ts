import { useMutation, useQuery } from "@tanstack/react-query";
import { useSyncExternalStore } from "react";
import { ENDPOINTS } from "../constants/endpoints";
import { QUERY_KEYS } from "../constants/queryKeys";
import {
  meResponseSchema,
  type MeData,
  type MeResponse,
} from "../schemas/me";
import { apiClient } from "../services/apiClient";
import { queryClient } from "../lib/queryClient";
import {
  getAccessToken,
  subscribeToAccessTokenChange,
} from "../utils/acessToken";

export function useMe() {
  const accessToken = useSyncExternalStore(
    subscribeToAccessTokenChange,
    getAccessToken,
    () => undefined,
  );

  return useQuery({
    queryKey: QUERY_KEYS.ME,
    queryFn: async () => {
      const response = await apiClient<MeResponse>(ENDPOINTS.AUTH.ME, {
        method: "GET",
      });

      return meResponseSchema.parse(response).data.user;
    },
    enabled: Boolean(accessToken),
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
    retry: false,
  });
}

export function useUpdateMe() {
  return useMutation({
    mutationFn: (payload: Pick<MeData, "name" | "email">) =>
      apiClient<MeResponse>(ENDPOINTS.AUTH.ME, {
        method: "PATCH",
        data: payload,
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ME }),
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (payload: {
      currentPassword: string;
      newPassword: string;
    }) =>
      apiClient<void>(ENDPOINTS.AUTH.CHANGE_PASSWORD, {
        method: "PATCH",
        data: payload,
      }),
  });
}
