export type AuthUser = {
  id: string;
  name: string;
  email: string;
};

export type AuthSession = {
  user: AuthUser;
  tenantId: string;
  tenantName: string;
  role: "owner" | "admin" | "member";
};

export type AuthRepository = {
  getSession: () => Promise<AuthSession | null>;
  signOut: () => Promise<void>;
};
