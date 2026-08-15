import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { apiClient } from "@/lib/apiClient";

export default function ResetPasswordPage() {
  const { token } = useParams<{ token: string }>();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(false);
    try {
      await apiClient.post("/auth/reset-password", { token, password });
      navigate("/login", { replace: true });
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-sm mx-auto mt-8 md:mt-16 px-4 sm:px-0">
      <h1 className="text-xl sm:text-2xl font-display font-semibold mb-1">Set a new password</h1>
      <p className="text-ink-secondary text-xs sm:text-sm mb-8">
        Choose a new password for your account.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-mono text-ink-muted mb-1.5">
            New password (min 8 characters)
          </label>
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-surface border border-border rounded-md px-3 py-2 text-sm focus:border-signal outline-none"
          />
        </div>

        {error && (
          <p className="text-tier-estimated text-xs">
            This reset link is invalid or has expired.
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-signal text-canvas font-semibold text-sm rounded-md py-2.5 hover:bg-signal-glow transition-colors disabled:opacity-50"
        >
          {loading ? "Resetting..." : "Reset password"}
        </button>
      </form>

      <p className="text-xs text-ink-muted mt-6 text-center">
        <Link to="/login" className="text-signal hover:underline">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
