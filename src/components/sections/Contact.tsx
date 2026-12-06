import { site } from "@/content/site";
import { isEmailConfigured } from "@/lib/email";
import { Icon } from "@/components/ui/Icon";
import { ContactForm } from "./ContactForm";
import styles from "./Contact.module.css";

const nextSteps = [
  "We read every enquiry personally.",
  "A short call to understand your goals and constraints.",
  "A clear proposal for the right next step.",
];

export function Contact() {
  return (
    <section id="contact" className={styles.section} aria-labelledby="contact-title">
      <div className={`container ${styles.grid}`}>
        <div className={styles.intro}>
          <p className={`eyebrow ${styles.eyebrow}`}>Have a challenge in mind?</p>
          <h2 id="contact-title">
            Let’s make <span>it happen.</span>
          </h2>
          <p className={styles.lead}>Tell us what you’re building. We’ll help you find the right next step.</p>
          <ol className={styles.steps}>
            {nextSteps.map((s, i) => (
              <li key={s}>
                <span>{i + 1}</span>
                {s}
              </li>
            ))}
          </ol>
          <dl className={styles.meta}>
            <div>
              <dt>
                <Icon name="pin" size={18} />
                <span className="sr-only">Location</span>
              </dt>
              <dd>{site.location}</dd>
            </div>
            <div>
              <dt>
                <Icon name="clock" size={18} />
                <span className="sr-only">Response time</span>
              </dt>
              <dd>{site.responseTime}</dd>
            </div>
          </dl>
        </div>
        <div className={styles.card}>
          <ContactForm configured={isEmailConfigured()} />
        </div>
      </div>
    </section>
  );
}
