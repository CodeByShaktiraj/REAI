import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "@/store/store";

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const accessToken = useSelector((s: RootState) => s.auth.accessToken);
  if (!accessToken) return <Navigate to="/login" replace />;
  return <>{children}</>;
}
