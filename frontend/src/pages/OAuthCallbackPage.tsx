import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Loader2 } from "lucide-react";
import { setCredentials } from "@/store/store";
import { apiClient } from "@/lib/apiClient";

interface ExchangeResponse {
  data: { accessToken: string; refreshToken: string; user: { userId: string; role: "user" | "admin" } };
}

export default function OAuthCallbackPage() {
  const [params] = useSearchParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    const code = params.get("code");
    if (!code) {
      navigate("/login", { replace: true });
      return;
    }

    apiClient
      .post<ExchangeResponse>("/auth/exchange", { code })
      .then((res) => {
        const { accessToken, user } = res.data.data;
        dispatch(setCredentials({ accessToken, userId: user.userId, role: user.role }));
        navigate("/dashboard", { replace: true });
      })
      .catch(() => navigate("/login", { replace: true }));
  }, [params, dispatch, navigate]);

  return (
    <div className="flex items-center justify-center gap-2 text-ink-muted text-sm mt-24">
      <Loader2 className="w-4 h-4 animate-spin" /> Signing you in...
    </div>
  );
}
