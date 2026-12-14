import { AuthForm } from "../../components/auth/AuthForm";

function safeCallbackURL(value: string | string[] | undefined): string {
  const candidate = Array.isArray(value) ? value[0] : value;
  if (!candidate || !candidate.startsWith("/") || candidate.startsWith("//")) return "/dashboard";
  return candidate;
}

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackURL?: string | string[] }>;
}) {
  const params = await searchParams;
  return <AuthForm mode="sign-in" callbackURL={safeCallbackURL(params.callbackURL)} />;
}
