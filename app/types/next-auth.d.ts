import "next-auth";
import "next-auth/jwt";
declare module "next-auth" { interface Session { userId: string; role: string | null; accessToken: string; } }
declare module "next-auth/jwt" { interface JWT { userId?: string; role?: string | null; backendAccessToken?: string; } }
