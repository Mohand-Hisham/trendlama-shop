"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { problemWith, signOut } from "@/lib/auth";
import { useCheckout } from "@/stores/checkout";

const LogOutButton = () => {
  const router = useRouter();
  const forget = useCheckout((state) => state.forget);
  const [problem, setProblem] = useState("");

  const leave = async () => {
    const wrong = await problemWith(signOut());
    setProblem(wrong);
    if (wrong) return;
    forget();
    router.replace("/");
    router.refresh();
  };

  return (
    <div>
      <button onClick={leave} className="btn btn-soft">
        Log out
      </button>
      {problem && (
        <p role="alert" className="mt-2 text-sm font-medium text-sale">
          {problem}
        </p>
      )}
    </div>
  );
};

export default LogOutButton;
