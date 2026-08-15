import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { apiClient } from "@/lib/apiClient";

export default function VerifyEmailPage() {
  const { token } = useParams<{ token: string }>();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      return;
    }
    apiClient
      .get(`/auth/verify-email/${token}`)
      .then(() => setStatus("success"))
      .catch(() => setStatus("error"));
  }, [token]);

  return (
    <div className="max-w-sm mx-auto mt-12 md:mt-24 px-4 sm:px-0 text-center">
      {status === "loading" && (
        <div className="flex flex-col items-center gap-3 text-ink-muted">
          <Loader2 className="w-6 h-6 animate-spin" />
          <p className="text-xs sm:text-sm">Verifying your email...</p>
        </div>
      )}
      {status === "success" && (
        <div className="flex flex-col items-center gap-3">
          <CheckCircle2 className="w-8 h-8 text-tier-verified" />
          <h1 className="text-lg font-display font-semibold">Email verified</h1>
          <p className="text-xs sm:text-sm text-ink-secondary">
            Your email address has been confirmed.
          </p>
          <Link to="/dashboard" className="text-signal text-xs sm:text-sm hover:underline mt-2">
            Go to dashboard
          </Link>
        </div>
      )}
      {status === "error" && (
        <div className="flex flex-col items-center gap-3">
          <XCircle className="w-8 h-8 text-red-400" />
          <h1 className="text-lg font-display font-semibold">Verification failed</h1>
          <p className="text-xs sm:text-sm text-ink-secondary">
            This link is invalid or has expired. Request a new one from your account settings.
          </p>
        </div>
      )}
    </div>
  );
}
