import type { ReactNode } from "react";
import styles from "./SectionHeading.module.css";

interface Props {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  id?: string;
  as?: "h1" | "h2";
}

/** Eyebrow + large heading + optional intro paragraph, laid out side by side on wide screens. */
export function SectionHeading({ eyebrow, title, intro, id, as: Tag = "h2" }: Props) {
  return (
    <div className={styles.heading}>
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <Tag id={id} className={styles.title}>
          {title}
        </Tag>
      </div>
      {intro ? <p className={styles.intro}>{intro}</p> : null}
    </div>
  );
}
