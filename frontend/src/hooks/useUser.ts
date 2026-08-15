import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/apiClient";
import type { UserProfile } from "@/lib/types";

export function useProfile(enabled = true) {
  return useQuery({
    queryKey: ["profile"],
    enabled,
    queryFn: async () => (await apiClient.get<{ data: UserProfile }>("/users/me")).data.data,
  });
}
