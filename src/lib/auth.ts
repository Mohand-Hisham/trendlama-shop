import { createAuthClient } from "better-auth/react";
import { sayProblem } from "./words";

export const { signIn, signUp, signOut, useSession, updateUser, changePassword, deleteUser, linkSocial } =
  createAuthClient();

type Answer = { error: { code?: string; status?: number; message?: string } | null };

/** Runs a login action and gives back what went wrong, or nothing. */
export const problemWith = async (action: Promise<Answer>) => {
  try {
    const { error } = await action;
    return error ? sayProblem(error.code, error.status) : "";
  } catch {
    return "We can't reach the shop. Check your connection and try again.";
  }
};
