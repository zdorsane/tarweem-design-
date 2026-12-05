export type Role = "client" | "designer" | "admin";

export type Profile = {
  id: string;
  role: Role;
  full_name: string;
  avatar_url: string | null;
  headline: string | null;
  bio: string | null;
  locale: "fr" | "ar";
  is_suspended: boolean;
  created_at: string;
};

export type ProfilePrivate = { id: string; phone: string | null; payout_details: string | null };

/** Result shape shared by form server actions. */
export type FormState = {
  ok?: boolean;
  error?: string;
  fields?: Record<string, string>;
  checkEmail?: string;
};
