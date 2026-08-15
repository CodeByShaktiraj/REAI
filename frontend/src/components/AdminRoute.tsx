import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "@/store/store";

export default function AdminRoute({ children }: { children: React.ReactNode }) {
  const accessToken = useSelector((s: RootState) => s.auth.accessToken);
  const role = useSelector((s: RootState) => s.auth.role);
  if (!accessToken) return <Navigate to="/login" replace />;
  if (role !== "admin") return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}
