"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "../../lib/auth-client";
import styles from "../saas/saas.module.css";

export function AuthForm({ mode, callbackURL }: { mode: "sign-in" | "sign-up"; callbackURL?: string }) {
  const destination = callbackURL || "/dashboard";
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (mode === "sign-up") {
        const result = await authClient.signUp.email({ name: name.trim(), email: email.trim(), password, callbackURL: destination });
        if (result.error) throw new Error(result.error.message || "Unable to create account.");
        if (result.data?.token) {
          router.push(destination);
          router.refresh();
        } else {
          setNotice("Account created. Check your inbox to verify your email, then sign in.");
        }
        return;
      } else {
        const result = await authClient.signIn.email({ email: email.trim(), password, callbackURL: destination });
        if (result.error) throw new Error(result.error.message || "Unable to sign in.");
      }
      router.push(destination);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={styles.authWrap}>
      <div className={styles.authCard}>
        <Link href="/" className={styles.brand}><span className={styles.brandMark}>V</span><span>Shopify Visual OS</span></Link>
        <h1 className={styles.authHeading}>{mode === "sign-up" ? "Create your account" : "Welcome back"}</h1>
        <p className={styles.subtitle}>{mode === "sign-up" ? "Create a workspace and connect your Shopify store." : "Sign in to continue to your workspaces."}</p>
        <form onSubmit={submit}>
          {mode === "sign-up" ? <div className={styles.field}><label className={styles.label} htmlFor="name">Full name</label><input className={styles.input} id="name" autoComplete="name" required value={name} onChange={(event) => setName(event.target.value)} /></div> : null}
          <div className={styles.field}><label className={styles.label} htmlFor="email">Email address</label><input className={styles.input} id="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></div>
          <div className={styles.field}><label className={styles.label} htmlFor="password">Password</label><input className={styles.input} id="password" type="password" autoComplete={mode === "sign-up" ? "new-password" : "current-password"} minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} /></div>
          {error ? <div className={styles.error}>{error}</div> : null}
          {notice ? <div className={styles.success}>{notice}</div> : null}
          <button className={styles.button} type="submit" disabled={busy} style={{ width: "100%" }}>{busy ? "Please wait…" : mode === "sign-up" ? "Create account" : "Sign in"}</button>
        </form>
        <div className={styles.authFooter}>{mode === "sign-up" ? <>Already have an account? <Link className={styles.link} href="/sign-in">Sign in</Link></> : <>New to Shopify Visual OS? <Link className={styles.link} href="/sign-up">Create an account</Link></>}</div>
      </div>
    </div>
  );
}
