import { useMutation } from "@tanstack/react-query";
import { useDispatch } from "react-redux";
import { apiClient } from "@/lib/apiClient";
import { setCredentials } from "@/store/store";

interface TokenResponse {
  data: { accessToken: string; refreshToken: string; user: { userId: string; role: "user" | "admin" } };
}

export function useLogin() {
  const dispatch = useDispatch();
  return useMutation({
    mutationFn: async (payload: { email: string; password: string }) => {
      const res = await apiClient.post<TokenResponse>("/auth/login", payload);
      return res.data.data;
    },
    onSuccess: (data) => {
      dispatch(
        setCredentials({
          accessToken: data.accessToken,
          userId: data.user.userId,
          role: data.user.role,
        })
      );
    },
  });
}

export function useRegister() {
  const dispatch = useDispatch();
  return useMutation({
    mutationFn: async (payload: { email: string; password: string; name?: string }) => {
      const res = await apiClient.post<TokenResponse>("/auth/register", payload);
      return res.data.data;
    },
    onSuccess: (data) => {
      dispatch(
        setCredentials({
          accessToken: data.accessToken,
          userId: data.user.userId,
          role: data.user.role,
        })
      );
    },
  });
}
