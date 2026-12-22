"use client";

import { type ComponentProps, useState } from "react";
import Field from "./Field";

/** A password box with a button to check what was typed. */
const PasswordField = (props: ComponentProps<typeof Field>) => {
  const [shown, setShown] = useState(false);
  return (
    <div className="relative">
      <Field {...props} type={shown ? "text" : "password"} />
      <button
        type="button"
        aria-pressed={shown}
        aria-label={`Show ${props.label.toLowerCase()}`}
        onClick={() => setShown(!shown)}
        className="absolute -top-2.5 right-0 min-h-11 px-1 text-sm text-mute underline underline-offset-4 hover:text-ink"
      >
        {shown ? "Hide" : "Show"}
      </button>
    </div>
  );
};

export default PasswordField;
