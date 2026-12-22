import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { safeNext } from "@/lib/words";
import { currentUser, hasGoogle } from "@/server/auth";

export const metadata: Metadata = { title: "Create an account" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function SignUpPage({ searchParams }: Props) {
  const { next } = await searchParams;
  const to = safeNext(next);
  if (await currentUser()) redirect(to);
  return (
    <div className="wrap min-h-[60vh] py-12">
      <AuthForm
        mode="signup"
        next={to}
        google={hasGoogle()}
      />
    </div>
  );
}
