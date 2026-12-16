"use client";

import { ExternalLink } from "lucide-react";
import { furtherResources as copy } from "@/lib/constants";
import { furtherResources as styles } from "@/lib/styles";
import { getLinkHost } from "@/lib/utils";

/** Cards linking the sibling UN tools, at the foot of the home page */
export default function FurtherResources() {
  return (
    <section className={styles.section} aria-labelledby="further-resources">
      <h2 id="further-resources" className={styles.heading}>
        {copy.heading}
      </h2>
      <ul className={styles.list}>
        {copy.items.map((item) => (
          <li key={item.href}>
            <a
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.card}
            >
              <span className={styles.top}>
                <span className={styles.title}>{item.title}</span>
                <ExternalLink aria-hidden className={styles.icon} />
              </span>
              <span className={styles.description}>{item.description}</span>
              <span className={styles.host}>{getLinkHost(item.href)}</span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
