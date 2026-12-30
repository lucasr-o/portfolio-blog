/* eslint-disable @next/next/no-head-element -- Avoid showing the full archive while a shared search URL hydrates. */
import BackgroundGrid from "@/components/ui/BackgroundGrid";

const searchBootstrap = `
  (() => {
    if (/^\\/(?:pt\\/)?blog\\/$/.test(location.pathname) &&
        new URLSearchParams(location.search).get("q")?.trim()) {
      document.documentElement.dataset.blogSearch = "pending";
    }
  })();
`;

export default function PublicDocument({ children, lang = "en", skipLabel = "Skip to content" }) {
  return (
    <html lang={lang} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: searchBootstrap }} /></head>
      <body>
        <BackgroundGrid />
        <a className="skip-link touch-feedback" href="#main-content">{skipLabel}</a>
        {children}
      </body>
    </html>
  );
}
