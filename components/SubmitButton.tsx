"use client";

// Client Component because useFormStatus() only works in the browser:
// it tells us when the parent <form> is busy sending to its Server Action.
import { useFormStatus } from "react-dom";
import Button from "./Button";

type SubmitButtonProps = {
  children: React.ReactNode;
  pendingText?: string;
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
  className?: string;
};

export default function SubmitButton({ children, pendingText = "Saving…", variant, size = "lg", className }: SubmitButtonProps) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant={variant} size={size} disabled={pending} className={className}>
      {pending ? pendingText : children}
    </Button>
  );
}
