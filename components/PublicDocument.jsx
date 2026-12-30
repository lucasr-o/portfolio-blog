/* eslint-disable @next/next/no-head-element -- Resolve the palette and search view before the first paint. */
import BackgroundGrid from "@/components/ui/BackgroundGrid";
import { THEME_KEY } from "@/lib/theme";

const documentBootstrap = `
  (() => {
    try {
      if (localStorage.getItem("${THEME_KEY}") === "dark") {
        document.documentElement.dataset.theme = "dark";
      }
    } catch {}

    if (/^\\/(?:pt\\/)?blog\\/$/.test(location.pathname) &&
        new URLSearchParams(location.search).get("q")?.trim()) {
      document.documentElement.dataset.blogSearch = "pending";
    }
  })();
`;

export default function PublicDocument({ children, lang = "en", skipLabel = "Skip to content" }) {
  return (
    <html lang={lang} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: documentBootstrap }} /></head>
      <body>
        <BackgroundGrid />
        <a className="skip-link touch-feedback" href="#main-content">{skipLabel}</a>
        {children}
      </body>
    </html>
  );
}
