"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getAdminDashboardStats,
  getAdminProperties,
  getAdminUsers,
} from "@/api/admin.api";
import {
  getApplicationsForProperties,
  getMyApplications,
  updateApplicationStatus,
} from "@/api/applications.api";
import { ApiError } from "@/api/client";
import {
  getAdminPayments,
  getMyPayments,
  getOwnerEarnings,
} from "@/api/payments.api";
import {
  createProperty,
  deleteProperty,
  getProperties,
  updateProperty,
} from "@/api/properties.api";
import {
  getMaintenanceRequests,
  getViewingRequests,
  updateViewingRequestStatus,
} from "@/api/viewings.api";
import type {
  ApiResponse,
  ApplicationFilterParams,
  ApplicationStatus,
  PaymentFilterParams,
  PropertyDetails,
  PropertyFilterParams,
  Role,
  ViewingStatus,
} from "@/interfaces";
import { useAuth } from "@/providers/auth.provider";

function unwrapApiData<T>(response: ApiResponse<T>): T {
  if (!response.success) {
    throw new ApiError(
      response.message || "Request failed",
      response.statusCode ?? 500,
      response.errors,
    );
  }
  return response.data;
}

// ==================== TENANT HOOKS ====================

export function useTenantDashboardQuery() {
  const { isAuthenticated, user } = useAuth();
  return useQuery({
    queryKey: ["tenant", "overview", user?.id],
    queryFn: async () => {
      const [applicationsRes, viewingsRes, paymentsRes] = await Promise.all([
        getMyApplications(),
        getViewingRequests(),
        getMyPayments({ limit: 50, sortBy: "createdAt", sortOrder: "desc" }),
      ]);
      const applications = unwrapApiData(applicationsRes);
      const viewings = unwrapApiData(viewingsRes);
      const payments = unwrapApiData(paymentsRes);

      return {
        applications: applications?.items ?? [],
        viewings: viewings?.items ?? [],
        payments: payments?.items ?? [],
      };
    },
    enabled: isAuthenticated,
  });
}

export function useTenantApplicationsQuery(params?: ApplicationFilterParams) {
  const { isAuthenticated, user } = useAuth();
  return useQuery({
    queryKey: ["tenant", "applications", user?.id, params],
    queryFn: async () => {
      const data = unwrapApiData(await getMyApplications(params));
      return data?.items ?? [];
    },
    enabled: isAuthenticated,
  });
}

export function useTenantPaymentsQuery(params?: PaymentFilterParams) {
  const { isAuthenticated, user } = useAuth();
  return useQuery({
    queryKey: ["tenant", "payments", user?.id, params],
    queryFn: async () => {
      const data = unwrapApiData(await getMyPayments(params));
      return data?.items ?? [];
    },
    enabled: isAuthenticated,
  });
}

export function useTenantViewingsQuery() {
  const { isAuthenticated, user } = useAuth();
  return useQuery({
    queryKey: ["tenant", "viewings", user?.id],
    queryFn: async () => {
      const data = unwrapApiData(await getViewingRequests());
      return data?.items ?? [];
    },
    enabled: isAuthenticated,
  });
}

// ==================== OWNER HOOKS ====================

export function useOwnerDashboardQuery() {
  const { isAuthenticated, user } = useAuth();
  return useQuery({
    queryKey: ["owner", "overview", user?.id],
    queryFn: async () => {
      const [propertiesRes, viewingsRes, earningsRes] = await Promise.all([
        getProperties(),
        getViewingRequests(),
        getOwnerEarnings(),
      ]);
      const properties = unwrapApiData(propertiesRes);
      const viewings = unwrapApiData(viewingsRes);
      const earnings = unwrapApiData(earningsRes);

      return {
        properties: properties?.items ?? [],
        viewings: viewings?.items ?? [],
        earnings: earnings ?? null,
      };
    },
    enabled: isAuthenticated,
  });
}

export function useOwnerFullDashboardQuery() {
  const { isAuthenticated, user } = useAuth();
  return useQuery({
    queryKey: ["owner", "full-overview", user?.id],
    queryFn: async () => {
      const propertiesData = unwrapApiData(await getProperties({ limit: 50 }));
      const propertyItems = propertiesData?.items ?? [];
      const propertyIds = propertyItems.map((p) => p.id);

      const [applicationsRes, viewingsRes, maintenanceRes, earningsRes] =
        await Promise.all([
          getApplicationsForProperties(propertyIds),
          getViewingRequests(),
          getMaintenanceRequests(),
          getOwnerEarnings(),
        ]);

      const applications = unwrapApiData(applicationsRes);
      const viewings = unwrapApiData(viewingsRes);
      const maintenance = unwrapApiData(maintenanceRes);
      const earnings = unwrapApiData(earningsRes);

      return {
        properties: propertyItems,
        applications: applications?.items ?? [],
        viewings: viewings?.items ?? [],
        maintenance: maintenance?.items ?? [],
        payments: earnings?.payments ?? [],
        earnings: earnings ?? null,
      };
    },
    enabled: isAuthenticated,
  });
}

export function useOwnerPropertiesQuery(params?: PropertyFilterParams) {
  const { isAuthenticated, user } = useAuth();
  return useQuery({
    queryKey: ["owner", "properties", user?.id, params],
    queryFn: async () => {
      const data = unwrapApiData(await getProperties(params));
      return data?.items ?? [];
    },
    enabled: isAuthenticated,
  });
}

export function useOwnerEarningsQuery() {
  const { isAuthenticated, user } = useAuth();
  return useQuery({
    queryKey: ["owner", "earnings", user?.id],
    queryFn: async () => {
      const data = unwrapApiData(await getOwnerEarnings());
      return data ?? null;
    },
    enabled: isAuthenticated,
  });
}

// ==================== ADMIN HOOKS ====================

export function useAdminStatsQuery() {
  const { isAuthenticated, user } = useAuth();
  return useQuery({
    queryKey: ["admin", "stats", user?.id],
    queryFn: async () => {
      const data = unwrapApiData(await getAdminDashboardStats());
      return data ?? null;
    },
    enabled: isAuthenticated,
  });
}

export function useAdminUsersQuery(params?: {
  page?: number;
  limit?: number;
  role?: Role;
}) {
  const { isAuthenticated, user } = useAuth();
  return useQuery({
    queryKey: ["admin", "users", user?.id, params],
    queryFn: async () => {
      const data = unwrapApiData(await getAdminUsers(params));
      return data ?? null;
    },
    enabled: isAuthenticated,
  });
}

export function useAdminPropertiesQuery(params?: {
  page?: number;
  limit?: number;
}) {
  const { isAuthenticated, user } = useAuth();
  return useQuery({
    queryKey: ["admin", "properties", user?.id, params],
    queryFn: async () => {
      const data = unwrapApiData(await getAdminProperties(params));
      return data ?? null;
    },
    enabled: isAuthenticated,
  });
}

export function useAdminPaymentsQuery(params?: PaymentFilterParams) {
  const { isAuthenticated, user } = useAuth();
  return useQuery({
    queryKey: ["admin", "payments", user?.id, params],
    queryFn: async () => {
      const data = unwrapApiData(await getAdminPayments(params));
      return data ?? null;
    },
    enabled: isAuthenticated,
  });
}

// ==================== MUTATION HOOKS ====================

export function useUpdateApplicationStatusMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      applicationId,
      status,
    }: {
      applicationId: string;
      status: ApplicationStatus;
    }) => unwrapApiData(await updateApplicationStatus(applicationId, status)),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["owner"] });
      void queryClient.invalidateQueries({ queryKey: ["tenant"] });
      void queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
  });
}

export function useUpdateViewingStatusMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      viewingRequestId,
      status,
    }: {
      viewingRequestId: string;
      status: ViewingStatus;
    }) =>
      unwrapApiData(await updateViewingRequestStatus(viewingRequestId, status)),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["owner"] });
      void queryClient.invalidateQueries({ queryKey: ["tenant"] });
    },
  });
}

export function useCreatePropertyMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (
      payload: Pick<
        PropertyDetails,
        | "title"
        | "description"
        | "address"
        | "city"
        | "state"
        | "country"
        | "zipCode"
        | "propertyType"
        | "amenities"
      >,
    ) => unwrapApiData(await createProperty(payload)),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["owner"] });
      void queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
  });
}

export function useUpdatePropertyMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      propertyId,
      payload,
    }: {
      propertyId: string;
      payload: Partial<
        Pick<
          PropertyDetails,
          | "title"
          | "description"
          | "address"
          | "city"
          | "state"
          | "country"
          | "zipCode"
          | "propertyType"
          | "amenities"
          | "isActive"
        >
      >;
    }) => unwrapApiData(await updateProperty(propertyId, payload)),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["owner"] });
      void queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
  });
}

export function useDeletePropertyMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (propertyId: string) =>
      unwrapApiData(await deleteProperty(propertyId)),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["owner"] });
      void queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
  });
}
