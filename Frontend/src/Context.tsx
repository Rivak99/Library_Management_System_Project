import { createContext, useEffect, useState } from "react";

export const AuthContext = createContext<any>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<number | null>(null);

  useEffect(() => {
    fetch("http://localhost:4000/api/auth/profile", { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        setRole(data?.role !== undefined ? Number(data.role) : null);
      })
      .catch(() => setRole(null));
  }, []);
  return (
    <AuthContext.Provider value={{ role, setRole }}>
      {children}
    </AuthContext.Provider>
  );
}
