"use client";

import { User } from "lucide-react";
import Link from "next/link";
import { useSession } from "@/lib/auth";

const AccountLink = () => {
  const { data: session } = useSession();

  if (session) {
    return (
      <Link href="/account" className="icon-btn ml-1 shrink-0" aria-label="Your account">
        <span
          aria-hidden
          className="grid size-7 place-items-center rounded-full bg-ink text-sm font-medium text-white uppercase"
        >
          {session.user.name.trim().charAt(0) || session.user.email.charAt(0)}
        </span>
      </Link>
    );
  }
  return (
    <Link
      href="/login"
      className="ml-1 flex h-11 min-w-11 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-neutral-100 sm:px-4"
    >
      <User className="size-5 sm:hidden" aria-hidden />
      <span className="font-medium max-sm:sr-only">Log in</span>
    </Link>
  );
};

export default AccountLink;
