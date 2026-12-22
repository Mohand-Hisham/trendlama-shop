"use client";

export default function Failed({ reset }: { reset: () => void }) {
  return (
    <div className="wrap py-28 text-center">
      <h1 className="text-3xl font-medium tracking-tight">This page didn’t load</h1>
      <p className="mt-3 text-mute">Something went wrong on our side. Try again in a moment.</p>
      <button onClick={reset} className="btn btn-dark mt-8">
        Try again
      </button>
    </div>
  );
}
