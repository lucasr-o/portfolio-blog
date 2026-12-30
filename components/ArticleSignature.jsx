import Image from "next/image";
import Link from "next/link";
import { blogPath, PORTUGUESE } from "@portfolio/blog-content/locale";
import { profile } from "@/data/profile";
import styles from "./ArticleSignature.module.css";

export default function ArticleSignature({ locale }) {
  const pt = locale === PORTUGUESE;
  return (
    <footer className={styles.signature}>
      <div className={styles.identity}>
        {profile.photo && <Image src={profile.photo} width={56} height={56} alt="" />}
        <div>
          <strong>{profile.shortName}</strong>
          <span lang="en">{profile.role}</span>
        </div>
      </div>
      <h2>{pt ? "Ficou com alguma dúvida?" : "Have any questions?"}</h2>
      <div className={styles.actions}>
        <a className={styles.primary} href={profile.contact.linkedIn} rel="me">LinkedIn</a>
        <a href={profile.contact.emailHref}>{pt ? "Enviar e-mail" : "Send email"}</a>
      </div>
      <Link className={styles.back} href={blogPath(locale)}>
        {pt ? "Voltar aos artigos em português" : "Back to articles in English"}
      </Link>
    </footer>
  );
}
