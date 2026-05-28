export type LeadCapture = {
  id: string;
  projectName: string;
  organization: string;
  name: string;
  email: string;
  role: string;
  urgency: string;
  message: string;
  createdAt: number;
};

const leadStorageKey = "simulador-ia-leads-v1";

export function saveLead(lead: Omit<LeadCapture, "id" | "createdAt">) {
  if (typeof window === "undefined") return null;

  const nextLead: LeadCapture = {
    ...lead,
    id: typeof crypto !== "undefined" && "randomUUID" in crypto ? `lead-${crypto.randomUUID()}` : `lead-${Date.now()}`,
    createdAt: Date.now(),
  };
  const current = JSON.parse(window.localStorage.getItem(leadStorageKey) ?? "[]") as LeadCapture[];
  window.localStorage.setItem(leadStorageKey, JSON.stringify([nextLead, ...current]));
  return nextLead;
}
