import PostPreview from "@/components/PostPreview";
import LanguageSwitch from "@/components/LanguageSwitch";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import BlogPagination from "@/components/BlogPagination";
import BlogSearch from "@/components/BlogSearch";
import { blogCopy } from "@portfolio/blog-content/locale";
import styles from "./BlogIndex.module.css";

export default function BlogIndex({ posts, totalPosts = posts.length, totalPages = 1, currentPage = 1, locale = "en" }) {
  const copy = blogCopy(locale);
  return <>
    <SiteHeader locale={locale} blog />
    <main className={'container ' + styles.main} id="main-content">
      <header className={styles.header}>
        <h1>{copy.blogTitle}</h1>
        <LanguageSwitch locale={locale} englishHref="/blog/" portugueseHref="/pt/blog/" index />
      </header>
      {totalPosts > 0 && <BlogSearch locale={locale} />}
      <section className={styles.archive} aria-labelledby="articles-title">
        <div className={totalPages > 1 ? styles.archiveHeader : "visually-hidden"}>
          <h2 id="articles-title">{copy.latestNotes}</h2>
          {totalPages > 1 && <p>{totalPosts} {copy.articlePlural}</p>}
        </div>
        {posts.length === 0 ? <p>{copy.empty}</p> : <ol className={styles.list}>
          {posts.map((post, index) => <li key={post.slug}>
            <PostPreview post={post} featured={currentPage === 1 && index === 0 && totalPosts > 1} headingLevel={3} />
          </li>)}
        </ol>}
        <BlogPagination locale={locale} currentPage={currentPage} totalPages={totalPages} />
      </section>
    </main>
    <SiteFooter locale={locale} />
  </>;
}
