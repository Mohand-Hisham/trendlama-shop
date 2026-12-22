import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { safeNext, sayProblem } from "@/lib/words";
import { currentUser, hasGoogle } from "@/server/auth";

export const metadata: Metadata = { title: "Log in" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function LoginPage({ searchParams }: Props) {
  const { next, error } = await searchParams;
  const to = safeNext(next);
  if (await currentUser()) redirect(to);
  return (
    <div className="wrap min-h-[60vh] py-12">
      <AuthForm
        mode="login"
        next={to}
        google={hasGoogle()}
        problem={typeof error === "string" ? sayProblem(error) : undefined}
      />
    </div>
  );
}
