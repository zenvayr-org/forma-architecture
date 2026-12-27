"use client";
import Link from "next/link";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section className="shell flex min-h-[70vh] flex-col items-start justify-center py-32">
      <p className="eyebrow">Something went wrong</p>
      <h1 className="display mt-5 max-w-2xl text-5xl md:text-7xl">This page could not be loaded.</h1>
      <p className="mt-6 max-w-xl text-muted">Please try again. If the problem continues, return to the homepage.</p>
      <div className="mt-10 flex flex-wrap gap-4">
        <button onClick={reset} className="btn btn-primary">Try again</button>
        <Link href="/" className="btn btn-dark">Back to homepage</Link>
      </div>
    </section>
  );
}
