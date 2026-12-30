import { shareImage } from "@/lib/site-metadata";
import Link from "next/link";
import Image from "next/image";
import JsonLd from "@/components/JsonLd";
import PostPreview from "@/components/PostPreview";
import SecurityTerminal from "@/components/SecurityTerminal";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { getPublicContent } from "@/lib/public-content";
import { credentials, education, experience, profile, site, terminalSteps } from "@/data/profile";
import { createPersonSchema } from "@/lib/structured-data";
import styles from "@/app/home.module.css";

export const metadata = {
  title: "Lucas Reis — Application Security Engineer",
  description: site.description,
  alternates: { canonical: "/" },
  openGraph: {
    images: [shareImage("portfolio.png", "Lucas Reis — Application Security Engineer")],
    title: "Lucas Reis — Application Security Engineer",
    description: site.description,
    url: "/",
    type: "profile",
    siteName: "lucas-reis",
  },
};

export default async function HomePage() {
  const { posts, ptPosts } = await getPublicContent();
  const latestPost = posts[0];
  return (
    <>
      <JsonLd data={createPersonSchema()} />
      <SiteHeader />
      <main id="main-content">
        <section className={`container ${styles.hero} reveal-on-load`} aria-labelledby="hero-title">
          <div className={styles.identity}>
            {profile.photo && <Image src={profile.photo} alt="" width={56} height={56} loading="eager" />}
            <div><strong>{profile.shortName}</strong><span>{profile.role}</span></div>
          </div>
          <h1 id="hero-title">I find security flaws in software.</h1>
          <p className={styles.lead}>{profile.summary}</p>
          <div className={styles.actions}>
            <a className={`${styles.buttonPrimary} touch-feedback`} href="#work">See experience</a>
            <Link className={`${styles.buttonSecondary} touch-feedback`} href="/blog">Read the blog</Link>
          </div>
        </section>

        <div className={`container ${styles.terminalWrap}`}><SecurityTerminal steps={terminalSteps} /></div>

        <section className={`container ${styles.section}`} id="work" tabIndex="-1" aria-labelledby="work-title">
          <div className={styles.sectionHeader}>
            <h2 id="work-title">Experience</h2>
          </div>
          <ol className={styles.experienceList}>
            {experience.map((item) => (
              <li key={item.organization} className={styles.experienceItem}>
                <div className={styles.experienceMeta}>
                  <div className={styles.organizationLogoFrame} data-logo={item.logo.presentation}>
                    <Image className={styles.organizationLogo} src={item.logo.src} alt="" width={160} height={80} />
                  </div>
                  <div>
                    <strong>{item.organization}</strong>
                    <p>{item.period}</p>
                  </div>
                </div>
                <article className={styles.experienceBody}>
                  <h3>{item.role}</h3>
                  <p>{item.summary}</p>
                  <details>
                    <summary>More about this role<span className="visually-hidden"> at {item.organization}</span></summary>
                    <p>{item.location}</p>
                    <ul>{item.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ul>
                  </details>
                </article>
              </li>
            ))}
          </ol>
        </section>

        {(latestPost || ptPosts.length > 0) && <section className={`container ${styles.section}`} aria-labelledby="latest-title">
          <div className={styles.sectionHeader}>
            <h2 id="latest-title">Writing</h2>
            <div className={styles.writingLinks}>
              {latestPost && <Link href="/blog/">Posts in English</Link>}
              {ptPosts.length > 0 && <Link href="/pt/blog/" hrefLang="pt-BR">Posts in Portuguese</Link>}
            </div>
          </div>
          {latestPost && <PostPreview post={latestPost} variant="home" headingLevel={3} />}
          <details className={styles.publishing}>
            <summary>How I publish this blog in two languages</summary>
            <p>I can finish a post in Portuguese while the English translation is still a draft.
              I gave each version its own publish switch. The site builds its pages, search index and
              sitemap from the same set of published versions, so readers only get links they can open.</p>
          </details>
        </section>}

        <section className={`container ${styles.section}`} id="about" tabIndex="-1" aria-labelledby="about-title">
          <div className={styles.sectionHeader}><h2 id="about-title">About me.</h2><p>{profile.name} · {profile.location}</p></div>
          <div className={styles.aboutGrid}>
            <div className={styles.aboutNarrative}><p className={styles.aboutCopy}>{profile.about}</p><p className={styles.objective}>{profile.objective}</p></div>
            <figure className={styles.portrait}>
              {profile.photo ? <div className={styles.portraitMedia}><Image className={styles.portraitImage} src={profile.photo} alt={`Portrait of ${profile.shortName}`} fill sizes="(max-width: 736px) 100vw, 38vw" /></div> : <div className={styles.portraitPlaceholder} role="img" aria-label="Portrait placeholder for Lucas Reis"><span>LR</span></div>}
              <figcaption><strong>Lucas Reis</strong><span>Application Security Engineer</span></figcaption>
            </figure>
          </div>
        </section>

        <section className={`container ${styles.section}`} aria-labelledby="education-title">
          <div className={styles.sectionHeader}><h2 id="education-title">Education</h2></div>
          <ul className={styles.simpleList}>
            {education.map((item) => (
              <li key={item.credential}>
                <div className={styles.educationIdentity}>
                  <div className={styles.institutionLogoFrame}>
                    <Image className={styles.institutionLogo} src={item.logo.src} alt="" width={112} height={64} sizes="112px" />
                  </div>
                  <div><strong>{item.credential}</strong><p>{item.institution}</p></div>
                </div>
                <span>{item.period}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className={`container ${styles.section}`} aria-labelledby="credentials-title">
          <div className={styles.sectionHeader}><h2 id="credentials-title">Credentials</h2></div>
          <ul className={styles.credentialList}>
            {credentials.map((item) => (
              <li key={`${item.issuer}-${item.name}`}>
                <p>{item.issuer}<span className={styles.kind}>{item.kind}</span></p>
                <div><strong>{item.name}</strong>{item.details ? <p>{item.details}</p> : null}</div>
                <span>{item.date}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className={`container ${styles.section} ${styles.contact}`} id="contact" tabIndex="-1" aria-labelledby="contact-title">
          <div>
            <p className="eyebrow">Contact</p><h2 id="contact-title">Let’s make the next release safer.</h2><p className={styles.contactLocation}>{profile.location}</p>
            <div className={styles.contactLinks}>
              <a className="touch-feedback" href={profile.contact.emailHref}>{profile.contact.email}</a>
              <a className="touch-feedback" href={profile.contact.linkedIn} rel="me">LinkedIn</a>
              <a className="touch-feedback" href={profile.contact.github} rel="me">GitHub</a>
              <a className="touch-feedback" href={profile.contact.x} rel="me">X</a>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
