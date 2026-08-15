import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/apiClient";
import type { ScanReport, ComparisonResult } from "@/lib/types";

export function useSubmitScan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (url: string) => {
      const res = await apiClient.post<{ data: { id: string; status: string } }>("/scans", {
        url,
      });
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["scans"] });
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });
}

export interface ScanListFilters {
  q?: string;
  favorites?: boolean;
}

export function useScanList(filters: ScanListFilters = {}) {
  return useQuery({
    queryKey: ["scans", filters],
    queryFn: async () => {
      const res = await apiClient.get<{ data: ScanReport[] }>("/scans", { params: filters });
      return res.data.data;
    },
  });
}

export function useToggleFavorite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ scanId, isFavorite }: { scanId: string; isFavorite: boolean }) => {
      await apiClient.patch(`/scans/${scanId}/favorite`, { isFavorite });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["scans"] });
      queryClient.invalidateQueries({ queryKey: ["scan"] });
    },
  });
}

const ACTIVE_STATUSES = new Set(["queued", "crawling", "analyzing"]);

export function useScan(id: string | undefined) {
  return useQuery({
    queryKey: ["scan", id],
    enabled: Boolean(id),
    queryFn: async () => {
      const res = await apiClient.get<{ data: ScanReport }>(`/scans/${id}`);
      return res.data.data;
    },
    refetchInterval: (query) =>
      query.state.data && ACTIVE_STATUSES.has(query.state.data.status) ? 2000 : false,
  });
}

export function useEnableShare(scanId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await apiClient.post<{ data: { shareToken: string } }>(
        `/scans/${scanId}/share`
      );
      return res.data.data.shareToken;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["scan", scanId] }),
  });
}

export function useDisableShare(scanId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await apiClient.delete(`/scans/${scanId}/share`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["scan", scanId] }),
  });
}

export async function downloadExport(scanId: string, format: "json" | "csv" | "pdf") {
  const res = await apiClient.get(`/scans/${scanId}/export/${format}`, {
    responseType: "blob",
  });
  const blobUrl = URL.createObjectURL(res.data as Blob);
  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = `reai-report-${scanId}.${format}`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(blobUrl);
}

export function useCompareScans(idA: string | undefined, idB: string | undefined) {
  return useQuery({
    queryKey: ["compare", idA, idB],
    enabled: Boolean(idA) && Boolean(idB) && idA !== idB,
    queryFn: async () => {
      const res = await apiClient.get<{ data: ComparisonResult }>("/compare", {
        params: { a: idA, b: idB },
      });
      return res.data.data;
    },
  });
}
export function useSharedScan(token: string | undefined) {
  return useQuery({
    queryKey: ["shared-scan", token],
    enabled: Boolean(token),
    queryFn: async () => {
      const res = await apiClient.get<{ data: ScanReport }>(`/public/scans/${token}`);
      return res.data.data;
    },
  });
}