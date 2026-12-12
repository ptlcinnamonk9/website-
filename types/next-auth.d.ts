import "next-auth";
import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      phone?: string | null;
      isAdmin?: boolean;
    } & DefaultSession["user"];
  }
}
