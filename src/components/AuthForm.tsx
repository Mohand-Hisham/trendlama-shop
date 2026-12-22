"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { type Resolver, useForm } from "react-hook-form";
import { problemWith, signIn, signUp } from "@/lib/auth";
import { loginSchema, MIN_PASSWORD, type SignUp, signUpSchema } from "@/types";
import Field from "./Field";
import GoogleButton from "./GoogleButton";
import PasswordField from "./PasswordField";

type Props = {
  mode: "login" | "signup";
  /** Where to go afterwards. */
  next: string;
  google: boolean;
  /** What went wrong at Google, if anything. */
  problem?: string;
};

const AuthForm = ({ mode, next, google, problem: before = "" }: Props) => {
  const isNew = mode === "signup";
  const router = useRouter();
  const [problem, setProblem] = useState(before);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm<SignUp>({
    // The login form has no name, and nothing reads it there.
    resolver: isNew ? zodResolver(signUpSchema) : (zodResolver(loginSchema) as unknown as Resolver<SignUp>),
  });

  const send = async ({ name, email, password }: SignUp) => {
    setProblem("");
    const wrong = await problemWith(
      isNew ? signUp.email({ name, email, password }) : signIn.email({ email, password }),
    );
    setProblem(wrong);
    if (wrong) return;
    router.replace(next);
    router.refresh();
  };

  const busy = isSubmitting || (isSubmitSuccessful && !problem);
  const keep = next === "/account" ? "" : `?next=${encodeURIComponent(next)}`;

  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-3xl font-medium tracking-tight">{isNew ? "Create an account" : "Log in"}</h1>
      <p className="mt-2 text-mute">
        {isNew
          ? "Keep your orders in one place and check out faster."
          : "See your orders and check out faster."}
      </p>

      {google && (
        <div className="mt-8">
          <GoogleButton next={next} back={`/login${keep}`} />
          <p className="mt-6 flex items-center gap-4 text-sm text-mute before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
            or with your email
          </p>
        </div>
      )}

      <form
        noValidate
        // Only matters before the page is ready: keeps the password out of the address.
        method="post"
        onSubmit={handleSubmit(send)}
        className={`grid gap-5 ${google ? "mt-6" : "mt-8"}`}
      >
        {isNew && (
          <Field
            id="name"
            label="Name"
            autoComplete="name"
            error={errors.name?.message}
            {...register("name")}
          />
        )}
        <Field
          id="email"
          type="email"
          label="Email"
          autoComplete={isNew ? "email" : "username"}
          error={errors.email?.message}
          {...register("email")}
        />
        <PasswordField
          id="password"
          label="Password"
          hint={isNew ? `At least ${MIN_PASSWORD} characters` : undefined}
          autoComplete={isNew ? "new-password" : "current-password"}
          error={errors.password?.message}
          {...register("password")}
        />
        {problem && (
          <p role="alert" className="font-medium text-sale">
            {problem}
          </p>
        )}
        <button disabled={busy} className="btn btn-dark min-h-14">
          {isNew ? (busy ? "Creating…" : "Create account") : busy ? "Logging in…" : "Log in"}
        </button>
      </form>

      <p className="mt-6 text-center text-mute">
        {isNew ? "Already have an account?" : "New here?"}{" "}
        <Link
          href={`${isNew ? "/login" : "/signup"}${keep}`}
          className="inline-block py-2 font-medium text-ink underline underline-offset-4"
        >
          {isNew ? "Log in" : "Create an account"}
        </Link>
      </p>
    </div>
  );
};

export default AuthForm;
