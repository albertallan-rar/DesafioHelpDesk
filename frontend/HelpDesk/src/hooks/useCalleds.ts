import { useMutation, useQuery } from "@tanstack/react-query";
import { ENDPOINTS } from "../constants/endpoints";
import { QUERY_KEYS } from "../constants/queryKeys";
import { queryClient } from "../lib/queryClient";
import { apiClient } from "../services/apiClient";
import type {
  Called,
  CalledPayload,
  ItemResponse,
  ListResponse,
  Service,
} from "../types/management";

export function useCalleds() {
  return useQuery<ListResponse<Called>, Error, Called[]>({
    queryKey: QUERY_KEYS.CALLEDS,
    queryFn: () => apiClient(ENDPOINTS.CALLEDS),
    select: (response) => response.data,
  });
}

export function useCalled(id?: string, enabled = true) {
  return useQuery<ItemResponse<Called>, Error, Called>({
    queryKey: [...QUERY_KEYS.CALLEDS, id],
    queryFn: () => apiClient(`${ENDPOINTS.CALLEDS}/${id}`),
    select: (response) => response.data,
    enabled: Boolean(id) && enabled,
  });
}

export function useCreateCalled() {
  return useMutation({
    mutationFn: (payload: CalledPayload) =>
      apiClient<ItemResponse<Called>>(ENDPOINTS.CALLEDS, {
        method: "POST",
        data: payload,
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CALLEDS }),
  });
}

export function useAvailableServices() {
  return useQuery<ListResponse<Service>, Error, Service[]>({
    queryKey: QUERY_KEYS.AVAILABLE_SERVICES,
    queryFn: () => apiClient(ENDPOINTS.AVAILABLE_SERVICES),
    select: (response) => response.data,
  });
}

export function useTechnicalCalleds() {
  return useQuery<ListResponse<Called>, Error, Called[]>({
    queryKey: QUERY_KEYS.TECHNICAL_CALLEDS,
    queryFn: () => apiClient(ENDPOINTS.TECHNICAL_CALLEDS),
    select: (response) => response.data,
  });
}

export function useTechnicalCalled(id?: string, enabled = true) {
  return useQuery<ItemResponse<Called>, Error, Called>({
    queryKey: [...QUERY_KEYS.TECHNICAL_CALLEDS, id],
    queryFn: () => apiClient(`${ENDPOINTS.TECHNICAL_CALLEDS}/${id}`),
    select: (response) => response.data,
    enabled: Boolean(id) && enabled,
  });
}

export function useAdminCalleds() {
  return useQuery<ListResponse<Called>, Error, Called[]>({
    queryKey: QUERY_KEYS.ADMIN_CALLEDS,
    queryFn: () => apiClient(ENDPOINTS.ADMIN_CALLEDS),
    select: (response) => response.data,
  });
}

export function useAdminCalled(id?: string, enabled = true) {
  return useQuery<ItemResponse<Called>, Error, Called>({
    queryKey: [...QUERY_KEYS.ADMIN_CALLEDS, id],
    queryFn: () => apiClient(`${ENDPOINTS.ADMIN_CALLEDS}/${id}`),
    select: (response) => response.data,
    enabled: Boolean(id) && enabled,
  });
}

export function useUpdateCalledStatus(id?: string) {
  return useMutation({
    mutationFn: (action: "start" | "close") =>
      apiClient<ItemResponse<Called>>(
        `${ENDPOINTS.TECHNICAL_CALLEDS}/${id}/${action}`,
        { method: "PATCH" },
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.TECHNICAL_CALLEDS,
      });
    },
    onError: () => {
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.TECHNICAL_CALLEDS,
      });
    },
  });
}

export function useAddAdditionalService(id?: string) {
  return useMutation({
    mutationFn: (payload: {
      title: string;
      description?: string;
      price: number;
    }) =>
      apiClient<ItemResponse<Called>>(
        `${ENDPOINTS.TECHNICAL_CALLEDS}/${id}/additional-services`,
        {
          method: "POST",
          data: payload,
        },
      ),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.TECHNICAL_CALLEDS,
      }),
  });
}

export function useDeleteAdditionalService(id?: string) {
  return useMutation({
    mutationFn: (serviceId: string) =>
      apiClient<void>(
        `${ENDPOINTS.TECHNICAL_CALLEDS}/${id}/additional-services/${serviceId}`,
        { method: "DELETE" },
      ),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.TECHNICAL_CALLEDS,
      }),
  });
}
