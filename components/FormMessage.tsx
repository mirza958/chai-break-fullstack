type FormMessageProps = { ok?: boolean; message?: string };

/** One line of feedback for the whole form: green for success, red for errors. */
export default function FormMessage({ ok, message }: FormMessageProps) {
  if (!message) return null;
  return (
    <p
      role={ok ? "status" : "alert"}
      className={`rounded-2xl border-2 px-4 py-2.5 text-sm font-semibold ${
        ok ? "border-matcha bg-matcha/20 text-ink" : "border-tomato bg-tomato/10 text-tomato"
      }`}
    >
      {message}
    </p>
  );
}
