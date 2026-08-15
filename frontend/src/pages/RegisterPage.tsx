import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useRegister } from "@/hooks/useAuth";
import OAuthButtons from "@/components/OAuthButtons";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const register = useRegister();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await register.mutateAsync({ email, password, name });
    navigate("/dashboard");
  };

  return (
    <div className="max-w-sm mx-auto mt-8 md:mt-16 px-4 sm:px-0">
      <h1 className="text-xl sm:text-2xl font-display font-semibold mb-1">Create an account</h1>
      <p className="text-ink-secondary text-xs sm:text-sm mb-8">Start analyzing websites in minutes.</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-mono text-ink-muted mb-1.5">Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-surface border border-border rounded-md px-3 py-2 text-sm focus:border-signal outline-none"
          />
        </div>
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
          <label className="block text-xs font-mono text-ink-muted mb-1.5">
            Password (min 8 characters)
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

        {register.isError && (
          <p className="text-tier-estimated text-xs">
            Registration failed. That email may already be in use.
          </p>
        )}

        <button
          type="submit"
          disabled={register.isPending}
          className="w-full bg-signal text-canvas font-semibold text-sm rounded-md py-2.5 hover:bg-signal-glow transition-colors disabled:opacity-50"
        >
          {register.isPending ? "Creating account..." : "Create account"}
        </button>
      </form>

      <div className="flex items-center gap-3 my-6">
        <div className="h-px flex-1 bg-border-subtle" />
        <span className="text-xs text-ink-muted font-mono">or</span>
        <div className="h-px flex-1 bg-border-subtle" />
      </div>

      <OAuthButtons />

      <p className="text-xs text-ink-muted mt-6 text-center">
        Already have an account?{" "}
        <Link to="/login" className="text-signal hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
