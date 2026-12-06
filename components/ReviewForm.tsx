"use client";

// Client Component because useActionState() keeps the result of the
// addReview Server Action (errors or "thanks") in state.
import { useActionState } from "react";
import { addReview } from "@/app/actions/rooms";
import { emptyForm } from "@/lib/form";
import FieldError from "./FieldError";
import FormMessage from "./FormMessage";
import SubmitButton from "./SubmitButton";

type ReviewFormProps = {
  roomId: string;
  existing?: { rating: number; comment: string };
};

export default function ReviewForm({ roomId, existing }: ReviewFormProps) {
  const [state, formAction] = useActionState(addReview.bind(null, roomId), emptyForm);
  const e = state.errors ?? {};
  const rating = state.values?.rating ?? String(existing?.rating ?? 5);

  return (
    <form action={formAction} noValidate className="card flex flex-col gap-4 bg-butter/20 p-5">
      <h3 className="font-display text-xl font-bold">{existing ? "Update your review" : "Write a review"}</h3>
      <FormMessage ok={state.ok} message={state.message} />

      <fieldset>
        <legend className="mb-1.5 text-sm font-bold">Rating</legend>
        <div className="flex gap-1.5">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer rounded-full border-2 border-ink bg-paper px-3 py-1 text-sm font-bold has-[:checked]:bg-ink has-[:checked]:text-cream">
              <input type="radio" name="rating" value={n} defaultChecked={rating === String(n)} className="sr-only" />
              {n}⭐
            </label>
          ))}
        </div>
        <FieldError message={e.rating} />
      </fieldset>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="comment" className="text-sm font-bold">Comment</label>
        <textarea
          id="comment"
          name="comment"
          rows={3}
          defaultValue={state.values?.comment ?? existing?.comment ?? ""}
          className={`rounded-2xl border-2 bg-paper px-4 py-3 outline-none focus:ring-4 ${e.comment ? "border-tomato" : "border-ink focus:ring-butter"}`}
        />
        <FieldError message={e.comment} />
      </div>
      <SubmitButton size="md">{existing ? "Update review" : "Post review"}</SubmitButton>
    </form>
  );
}
