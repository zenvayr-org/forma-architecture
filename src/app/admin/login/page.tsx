"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@forma.example");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const signIn = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError("Enter a valid email address."); return; }
    if (password.length < 4) { setError("Enter the demo password (any 4+ characters) or use demo access."); return; }
    setBusy(true);
    setTimeout(() => { sessionStorage.setItem("forma-admin-demo", "1"); router.replace("/admin/dashboard"); }, 700);
  };
  const demoAccess = () => { sessionStorage.setItem("forma-admin-demo", "1"); router.replace("/admin/dashboard"); };
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-charcoal lg:block">
        <Image src="https://res.cloudinary.com/d0kojcth/image/upload/v1798362047/forma/casa-oliva.webp"
          alt="Casa Oliva villa at golden hour" fill priority sizes="50vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" aria-hidden />
        <div className="absolute bottom-12 left-12 text-white">
          <p className="display text-6xl">Forma</p>
          <p className="mt-3 max-w-sm text-white/80">Architecture, interiors and construction — managed in one calm workspace.</p>
        </div>
      </div>
      <div className="flex items-center justify-center px-6 py-16">
        <form onSubmit={signIn} noValidate className="w-full max-w-md">
          <p className="eyebrow">Admin · Frontend demo</p>
          <h1 className="display mt-4 text-5xl">Welcome back</h1>
          <p className="mt-4 text-muted">
            Simulated sign-in for demonstration only. Client-side route guards are not real
            security — production authentication arrives with Auth.js in Phase 2.
          </p>
          <label className="mt-9 block"><span className="mb-2 block font-medium">Email</span>
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" autoComplete="email"
              className="w-full border border-line bg-white px-4 py-3.5 outline-none focus:border-primary focus:ring-2 focus:ring-primary/25" /></label>
          <label className="mt-5 block"><span className="mb-2 block font-medium">Password</span>
            <span className="relative block">
              <input value={password} onChange={(e) => setPassword(e.target.value)} type={show ? "text" : "password"}
                autoComplete="current-password" placeholder="Any 4+ characters (demo)"
                className="w-full border border-line bg-white px-4 py-3.5 pr-12 outline-none focus:border-primary focus:ring-2 focus:ring-primary/25" />
              <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-muted">{show ? <EyeOff size={19} /> : <Eye size={19} />}</button>
            </span></label>
          {error && <p role="alert" className="mt-5 border border-red-300 bg-red-50 px-4 py-3 text-red-700">{error}</p>}
          <button type="submit" disabled={busy} className="btn btn-primary mt-8 w-full justify-center !py-4 disabled:opacity-60">
            {busy ? <><Loader2 size={18} className="animate-spin" /> Signing in…</> : "Sign in"}
          </button>
          <button type="button" onClick={demoAccess} className="btn btn-dark mt-4 w-full justify-center !py-4">
            Use demo access — no password
          </button>
          <Link href="/" className="mt-8 block text-center text-sm font-medium text-muted underline decoration-primary decoration-2 underline-offset-4">
            Return to website
          </Link>
        </form>
      </div>
    </div>
  );
}
