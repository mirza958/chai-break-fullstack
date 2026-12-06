"use client";

// Client Component because it reads the toast message from shared state.
import { useFocus } from "./FocusProvider";

export default function Toast() {
  const { toast } = useFocus();
  if (!toast) return null;
  return (
    <div role="status" className="fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
      <p key={toast} className="animate-pop-in card bg-butter px-5 py-3 font-semibold">
        {toast}
      </p>
    </div>
  );
}
