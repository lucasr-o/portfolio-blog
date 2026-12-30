import Link from "next/link";
import styles from "./SiteFooter.module.css";

export default function SiteFooter({ locale = "en" }) {
  const pt = locale === "pt-BR";
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <p>© {new Date().getUTCFullYear()} Lucas Reis</p>
        <nav aria-label={pt ? "Rodapé" : "Footer navigation"}>
          <Link className="touch-feedback" href="/">{pt ? "Portfólio (EN)" : "Portfolio"}</Link>
          <Link className="touch-feedback" href={pt ? "/pt/blog/" : "/blog/"}>Blog</Link>
        </nav>
      </div>
    </footer>
  );
}
