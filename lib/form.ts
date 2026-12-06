// The shape every Server Action returns to its form (used with useActionState).
export type FormState = {
  ok?: boolean;
  message?: string; // one line shown above/below the form
  errors?: Record<string, string>; // field name -> message shown under that input
  values?: Record<string, string>; // what the user typed, so the form isn't wiped on error
};

export const emptyForm: FormState = {};

/** FormData -> plain object of strings (files are ignored). */
export function formValues(formData: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string" && !key.startsWith("$")) out[key] = value;
  }
  return out;
}

/** "rain, thunder , fan" -> ["rain", "thunder", "fan"] */
export function splitList(value: string | undefined): string[] {
  return (value ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}
