"use client";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
function LoginForm() {
  const error = useSearchParams().get("error");
  return <main className="center"><section className="card login"><span className="eyebrow">DOCUMENTS</span><h1>A little space for your ideas.</h1><p>Write, save, and pick up where you left off.</p>{error && <p className="error">Sign-in failed. Please try again.</p>}<button onClick={() => signIn("google", { callbackUrl: "/documents" })}>Continue with Google</button></section></main>;
}
export default function Login() { return <Suspense><LoginForm /></Suspense>; }
