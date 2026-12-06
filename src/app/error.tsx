"use client";

// Shown for unexpected runtime errors. Never renders error details to visitors.
export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 640 }}>
        <p className="eyebrow">Something went wrong</p>
        <h1 style={{ fontSize: "var(--fs-2xl)", letterSpacing: "-0.04em", margin: "1rem 0" }}>We hit an unexpected error.</h1>
        <p className="lead">Please try again. If the problem persists, come back a little later.</p>
        <button type="button" className="btn btn--primary" style={{ marginTop: "2rem" }} onClick={reset}>
          Try again
        </button>
      </div>
    </section>
  );
}
