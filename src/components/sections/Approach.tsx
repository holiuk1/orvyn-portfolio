import styles from "./Approach.module.css";

const steps = [
  { title: "Understand", text: "We learn your business, users and constraints before proposing technology." },
  { title: "Shape", text: "We define the product scope, experience and technical foundations together." },
  { title: "Build", text: "We design, engineer and validate in focused, transparent iterations." },
  { title: "Evolve", text: "We launch, measure and keep improving as your business grows." },
];

export function Approach() {
  return (
    <section id="approach" className="section" aria-labelledby="approach-title">
      <div className={`container ${styles.grid}`}>
        <div className={styles.intro}>
          <p className="eyebrow">How we work</p>
          <h2 id="approach-title">
            Small team. <span className="muted">High ownership.</span>
          </h2>
          <p className="lead">
            Senior-level attention at every stage. No unnecessary layers, no mystery handoffs — just a clear path from
            challenge to outcome.
          </p>
        </div>
        <ol className={styles.steps}>
          {steps.map((s, i) => (
            <li key={s.title} className={styles.step}>
              <span className={styles.num} aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
