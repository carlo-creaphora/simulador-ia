import { localTenant } from "@/lib/persistence/local-projects";
import type { AuthRepository, AuthSession } from "./types";

export const localSession: AuthSession = {
  user: {
    id: "user-demo-operator",
    name: localTenant.userName,
    email: "lider@organizacion.demo",
  },
  tenantId: localTenant.id,
  tenantName: localTenant.name,
  role: localTenant.role,
};

export const localAuthRepository: AuthRepository = {
  getSession: async () => localSession,
  signOut: async () => undefined,
};
