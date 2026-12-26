"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="page grid max-w-xl justify-items-start gap-4">
      <h1>Something went wrong</h1>
      <p className="text-muted">It is not your fault. Please try again.</p>
      <button type="button" onClick={reset} className="button button-main">Try again</button>
    </main>
  );
}
