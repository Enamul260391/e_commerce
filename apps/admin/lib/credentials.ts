import type { Role } from "./permissions";

// Demo credentials. Replace with a real auth service in the adapter layer;
// the role never comes from the browser after this point.
export const DEMO_ACCOUNTS: Record<string, { password: string; role: Role }> = {
  "owner@deshstore.example": { password: "demo1234", role: "owner" },
  "manager@deshstore.example": { password: "demo1234", role: "manager" },
  "staff@deshstore.example": { password: "demo1234", role: "staff" },
  "super@platform.example": { password: "demo1234", role: "super" },
};
