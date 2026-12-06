type FieldErrorProps = { message?: string; id?: string };

/** The little red message under an input. */
export default function FieldError({ message, id }: FieldErrorProps) {
  if (!message) return null;
  return (
    <p id={id} className="text-sm font-semibold text-tomato">
      {message}
    </p>
  );
}
