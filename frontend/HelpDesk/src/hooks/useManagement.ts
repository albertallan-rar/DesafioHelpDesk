import { useMutation, useQuery } from "@tanstack/react-query";
import { ENDPOINTS } from "../constants/endpoints";
import { QUERY_KEYS } from "../constants/queryKeys";
import { queryClient } from "../lib/queryClient";
import { apiClient } from "../services/apiClient";
import type {
  CustomerPayload,
  ItemResponse,
  ListResponse,
  ManagedUser,
  Service,
  ServicePayload,
  Technical,
  TechnicalPayload,
} from "../types/management";

export function useTechnicals() {
  return useQuery<ListResponse<Technical>, Error, Technical[]>({
    queryKey: QUERY_KEYS.TECHNICALS,
    queryFn: () => apiClient(ENDPOINTS.TECHNICALS),
    select: (response) => response.data,
  });
}

export function useTechnical(id?: string) {
  return useQuery<ItemResponse<Technical>, Error, Technical>({
    queryKey: [...QUERY_KEYS.TECHNICALS, id],
    queryFn: () => apiClient(`${ENDPOINTS.TECHNICALS}/${id}`),
    select: (response) => response.data,
    enabled: Boolean(id),
  });
}

export function useSaveTechnical(id?: string) {
  return useMutation({
    mutationFn: (payload: TechnicalPayload) =>
      apiClient<ItemResponse<Technical>>(
        id ? `${ENDPOINTS.TECHNICALS}/${id}` : ENDPOINTS.TECHNICALS,
        {
          method: id ? "PUT" : "POST",
          data: payload,
        },
      ),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TECHNICALS }),
  });
}

export function useCustomers() {
  return useQuery<ListResponse<ManagedUser>, Error, ManagedUser[]>({
    queryKey: QUERY_KEYS.CUSTOMERS,
    queryFn: () => apiClient(ENDPOINTS.CUSTOMERS),
    select: (response) => response.data,
  });
}

export function useUpdateCustomer() {
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: CustomerPayload;
    }) =>
      apiClient<ItemResponse<ManagedUser>>(`${ENDPOINTS.CUSTOMERS}/${id}`, {
        method: "PUT",
        data: payload,
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CUSTOMERS }),
  });
}

export function useCreateCustomer() {
  return useMutation({
    mutationFn: (payload: Required<CustomerPayload>) =>
      apiClient<ItemResponse<ManagedUser>>(ENDPOINTS.CUSTOMERS, {
        method: "POST",
        data: payload,
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CUSTOMERS }),
  });
}

export function useDeleteCustomer() {
  return useMutation({
    mutationFn: (id: string) =>
      apiClient<void>(`${ENDPOINTS.CUSTOMERS}/${id}`, { method: "DELETE" }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CUSTOMERS }),
  });
}

export function useServices() {
  return useQuery<ListResponse<Service>, Error, Service[]>({
    queryKey: QUERY_KEYS.SERVICES,
    queryFn: () => apiClient(ENDPOINTS.SERVICES),
    select: (response) => response.data,
  });
}

export function useSaveService(id?: string) {
  return useMutation({
    mutationFn: (payload: ServicePayload) =>
      apiClient<ItemResponse<Service>>(
        id ? `${ENDPOINTS.SERVICES}/${id}` : ENDPOINTS.SERVICES,
        {
          method: id ? "PUT" : "POST",
          data: payload,
        },
      ),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.SERVICES }),
  });
}

export function useToggleService() {
  return useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      apiClient<ItemResponse<Service>>(
        `${ENDPOINTS.SERVICES}/${id}/status`,
        {
          method: "PATCH",
          data: { active },
        },
      ),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.SERVICES }),
  });
}
