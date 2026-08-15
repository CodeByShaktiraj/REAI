import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { apiClient } from "@/lib/apiClient";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiClient.post("/auth/forgot-password", { email });
      setSent(true);
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="max-w-sm mx-auto mt-8 md:mt-16 px-4 sm:px-0 text-center">
        <CheckCircle2 className="w-8 h-8 text-tier-verified mx-auto mb-3" />
        <h1 className="text-lg font-display font-semibold mb-1">Check your email</h1>
        <p className="text-xs sm:text-sm text-ink-secondary">
          If an account exists for {email}, a password reset link is on its way.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-sm mx-auto mt-8 md:mt-16 px-4 sm:px-0">
      <h1 className="text-xl sm:text-2xl font-display font-semibold mb-1">Forgot password</h1>
      <p className="text-ink-secondary text-xs sm:text-sm mb-8">
        We'll email you a link to reset your password.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-mono text-ink-muted mb-1.5">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-surface border border-border rounded-md px-3 py-2 text-sm focus:border-signal outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-signal text-canvas font-semibold text-sm rounded-md py-2.5 hover:bg-signal-glow transition-colors disabled:opacity-50"
        >
          {loading ? "Sending..." : "Send reset link"}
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
