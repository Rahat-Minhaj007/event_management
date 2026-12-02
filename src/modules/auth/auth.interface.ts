export type Role = "attendee" | "organizer";

export const USER_ROLE = {
  attendee: "attendee",
  organizer: "organizer",
} as const;

export interface ISignupUser {
  name: string;
  email: string;
  password: string;
  role?: Role;
}
