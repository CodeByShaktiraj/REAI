import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/apiClient";

export interface AdminUser {
  _id: string;
  email: string;
  name?: string;
  role: "user" | "admin";
  credits: number;
  emailVerified: boolean;
  createdAt: string;
}

export interface AdminScan {
  _id: string;
  url: string;
  status: string;
  owner: { email: string; name?: string } | string;
  createdAt: string;
}

export interface QueueStats {
  waiting: number;
  active: number;
  completed: number;
  failed: number;
  delayed: number;
}

export interface SystemHealth {
  mongo: "healthy" | "unhealthy";
  redis: "healthy" | "unhealthy";
  userCount: number;
  scanCount: number;
  failedScanCount: number;
  uptimeSeconds: number;
  aiCost: {
    totalCostUsd: number;
    totalTokens: number;
    scansWithAiUsage: number;
  };
}

export function useAdminUsers() {
  return useQuery({
    queryKey: ["admin", "users"],
    queryFn: async () => (await apiClient.get<{ data: AdminUser[] }>("/admin/users")).data.data,
  });
}

export function useAdminScans() {
  return useQuery({
    queryKey: ["admin", "scans"],
    queryFn: async () => (await apiClient.get<{ data: AdminScan[] }>("/admin/scans")).data.data,
  });
}

export function useAdminQueueStats() {
  return useQuery({
    queryKey: ["admin", "queue"],
    queryFn: async () => (await apiClient.get<{ data: QueueStats }>("/admin/queue")).data.data,
    refetchInterval: 5000,
  });
}

export function useAdminHealth() {
  return useQuery({
    queryKey: ["admin", "health"],
    queryFn: async () => (await apiClient.get<{ data: SystemHealth }>("/admin/health")).data.data,
    refetchInterval: 10000,
  });
}
