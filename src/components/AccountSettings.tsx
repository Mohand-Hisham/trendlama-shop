"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { type FormEvent, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { changePassword, deleteUser, problemWith, updateUser } from "@/lib/auth";
import { useCheckout } from "@/stores/checkout";
import { MIN_PASSWORD, type PasswordChange, passwordChangeSchema, signUpSchema } from "@/types";
import Field from "./Field";
import GoogleButton from "./GoogleButton";
import PasswordField from "./PasswordField";

type Props = {
  name: string;
  /** False for people who only use Google. */
  hasPassword: boolean;
  google: "connected" | "possible" | "off";
};

const Problem = ({ children }: { children: string }) =>
  children && (
    <p role="alert" className="font-medium text-sale">
      {children}
    </p>
  );

const AccountSettings = ({ name, hasPassword, google }: Props) => (
  <section aria-labelledby="settings" className="mt-14">
    <h2 id="settings" className="text-xl font-medium">
      Settings
    </h2>
    <div className="mt-4 divide-y divide-line border-y border-line">
      <NameForm name={name} />
      {google !== "off" && (
        <div className="flex flex-wrap items-center justify-between gap-4 py-6">
          <div>
            <h3 className="font-medium">Google</h3>
            <p className="mt-1 text-mute">
              {google === "connected"
                ? "Connected. You can log in with Google."
                : "Connect it to log in with one click."}
            </p>
          </div>
          {google === "possible" && <GoogleButton connect next="/account" back="/account" />}
        </div>
      )}
      {hasPassword && <PasswordForm />}
      <DeleteAccount hasPassword={hasPassword} />
    </div>
  </section>
);

const NameForm = ({ name }: { name: string }) => {
  const router = useRouter();
  const [problem, setProblem] = useState("");

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const checked = signUpSchema.shape.name.safeParse(new FormData(event.currentTarget).get("name"));
    if (!checked.success) return setProblem(checked.error.issues[0].message);
    const wrong = await problemWith(updateUser({ name: checked.data }));
    setProblem(wrong);
    if (wrong) return;
    toast("Your name is saved");
    router.refresh();
  };

  return (
    <form noValidate onSubmit={save} className="flex flex-wrap items-start gap-3 py-6">
      <Field
        id="name"
        name="name"
        label="Name"
        autoComplete="name"
        defaultValue={name}
        error={problem}
        className="min-w-0 flex-1 basis-60"
      />
      <button className="btn btn-soft mt-[30px]">Save</button>
    </form>
  );
};

const PasswordForm = () => {
  const [problem, setProblem] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PasswordChange>({ resolver: zodResolver(passwordChangeSchema) });

  const change = async (passwords: PasswordChange) => {
    setProblem("");
    // Logs out everywhere else, in case someone else knew the old one.
    const wrong = await problemWith(changePassword({ ...passwords, revokeOtherSessions: true }));
    setProblem(wrong);
    if (wrong) return;
    reset();
    toast("Your password is changed. Other devices are logged out.");
  };

  return (
    <details className="group py-2">
      <summary className="flex min-h-14 list-none items-center justify-between font-medium">
        Change password
        <span className="text-mute underline underline-offset-4 group-open:hidden">Change</span>
      </summary>
      <form noValidate onSubmit={handleSubmit(change)} className="grid max-w-md gap-5 pt-2 pb-5">
        <PasswordField
          id="current-password"
          label="Current password"
          autoComplete="current-password"
          error={errors.currentPassword?.message}
          {...register("currentPassword")}
        />
        <PasswordField
          id="new-password"
          label="New password"
          hint={`At least ${MIN_PASSWORD} characters`}
          autoComplete="new-password"
          error={errors.newPassword?.message}
          {...register("newPassword")}
        />
        <Problem>{problem}</Problem>
        <button disabled={isSubmitting} className="btn btn-dark">
          {isSubmitting ? "Changing…" : "Change password"}
        </button>
      </form>
    </details>
  );
};

const DeleteAccount = ({ hasPassword }: { hasPassword: boolean }) => {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const forget = useCheckout((state) => state.forget);
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);

  const remove = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const password = String(new FormData(event.currentTarget).get("password") ?? "");
    if (hasPassword && !password) return setProblem("Enter your password");
    setBusy(true);
    const wrong = await problemWith(deleteUser(hasPassword ? { password } : {}));
    setProblem(wrong);
    setBusy(false);
    if (wrong) return;
    forget();
    toast("Your account is deleted");
    router.replace("/");
    router.refresh();
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 py-6">
      <div>
        <h3 className="font-medium">Delete account</h3>
        <p className="mt-1 text-mute">Removes your account and its orders.</p>
      </div>
      <button onClick={() => dialog.current?.showModal()} className="btn btn-soft text-sale">
        Delete account
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="delete-title"
        onClose={() => setProblem("")}
        className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-lg p-6 backdrop:bg-black/50 sm:p-8"
      >
        <form noValidate onSubmit={remove} className="grid gap-5">
          <div>
            <h2 id="delete-title" className="text-xl font-medium">
              Delete your account?
            </h2>
            <p className="mt-2 text-mute">
              Your account and its orders are gone for good. This can&apos;t be undone.
            </p>
          </div>
          {hasPassword && (
            <PasswordField
              id="delete-password"
              name="password"
              label="Password"
              autoComplete="current-password"
            />
          )}
          <Problem>{problem}</Problem>
          <div className="flex flex-wrap gap-3">
            <button disabled={busy} className="btn bg-sale text-white hover:bg-red-800">
              {busy ? "Deleting…" : "Delete account"}
            </button>
            <button type="button" onClick={() => dialog.current?.close()} className="btn btn-soft">
              Keep it
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
};

export default AccountSettings;
