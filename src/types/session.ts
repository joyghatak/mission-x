export interface UserSessionSummary {
  isAuthenticated: boolean;
  fullName?: string;
  email?: string;
  role?: "student" | "owner" | "admin";
  isAuthorizedOwner?: boolean;
}
