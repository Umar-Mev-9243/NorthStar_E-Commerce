import { createContext, useContext } from "react";

export const Authcontext = createContext(null);

export function useAuth() {
  const context = useContext(Authcontext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthcontextProvider");
  }

  return context;
}
