import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useLogin } from "@/hooks/useAuth";
import OAuthButtons from "@/components/OAuthButtons";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const login = useLogin();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await login.mutateAsync({ email, password });
    navigate("/dashboard");
  };

  return (
    <div className="max-w-sm mx-auto mt-8 md:mt-16 px-4 sm:px-0">
      <h1 className="text-xl sm:text-2xl font-display font-semibold mb-1">Sign in</h1>
      <p className="text-ink-secondary text-xs sm:text-sm mb-8">Access your scan history and reports.</p>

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
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-mono text-ink-muted">Password</label>
            <Link to="/forgot-password" className="text-xs text-signal hover:underline">
              Forgot password?
            </Link>
          </div>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-surface border border-border rounded-md px-3 py-2 text-sm focus:border-signal outline-none"
          />
        </div>

        {login.isError && (
          <p className="text-tier-estimated text-xs">Invalid email or password.</p>
        )}

        <button
          type="submit"
          disabled={login.isPending}
          className="w-full bg-signal text-canvas font-semibold text-sm rounded-md py-2.5 hover:bg-signal-glow transition-colors disabled:opacity-50"
        >
          {login.isPending ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <div className="flex items-center gap-3 my-6">
        <div className="h-px flex-1 bg-border-subtle" />
        <span className="text-xs text-ink-muted font-mono">or</span>
        <div className="h-px flex-1 bg-border-subtle" />
      </div>

      <OAuthButtons />

      <p className="text-xs text-ink-muted mt-6 text-center">
        No account?{" "}
        <Link to="/register" className="text-signal hover:underline">
          Register
        </Link>
      </p>
    </div>
  );
}
