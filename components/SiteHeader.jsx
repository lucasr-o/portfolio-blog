import Image from "next/image";
import Link from "next/link";
import ThemeSwitch from "@/components/ThemeSwitch";
import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button";
import styles from "./SiteHeader.module.css";

export default function SiteHeader({ locale = "en", blog = false }) {
  const pt = locale === "pt-BR";
  const contact = pt ? "Contato" : "Contact";
  const navigation = [
    { label: pt ? "Experiência" : "Work", href: "/#work" },
    { label: "Blog", href: pt ? "/pt/blog/" : "/blog" },
    { label: pt ? "Sobre" : "About", href: "/#about" },
  ];
  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- Preserve native fragment focus when returning to the same document. */}
        <a className={styles.brand} href="/#main-content" aria-label={pt ? "lucas-reis — início em inglês" : "lucas-reis — home"}>
          <Image
            className={styles.brandLogo}
            src="/lucas-reis-logo.svg"
            alt=""
            width={32}
            height={32}
            aria-hidden="true"
          />
          <span>lucas-reis</span>
        </a>
        <div className={styles.mobileContact}>
          <InteractiveHoverButton href="/#contact" text={contact} />
        </div>
        <nav className={styles.navigation} aria-label={pt ? "Navegação principal" : "Primary navigation"}>
          <div className={styles.primaryLinks}>
            {navigation.map((item, index) => (
              <span className={styles.navItem} key={item.label}>
                {item.href.startsWith("/#") ? (
                  <a className="touch-feedback" href={item.href}>{item.label}</a>
                ) : (
                  <Link className="touch-feedback" href={item.href} aria-current={blog ? "location" : undefined}>{item.label}</Link>
                )}
                {index < navigation.length - 1 ? <span className={styles.separator} aria-hidden="true">/</span> : null}
              </span>
            ))}
          </div>
          <div className={styles.actions}>
            <ThemeSwitch locale={locale} />
            <div className={styles.desktopContact}>
              <InteractiveHoverButton href="/#contact" text={contact} />
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
}
