export const siteMetadata = {
  metadataBase: new URL("https://lucas-reis.com"),
  title: { default: "Lucas Reis — Application Security Engineer", template: "%s | Lucas Reis" },
  description: "Application security, threat modeling, penetration testing, and practical security engineering notes by Lucas Reis.",
};

export function articleCardName(post) {
  return `${post.locale === "pt-BR" ? "pt" : "en"}-${post.slug}.png`;
}

export function shareImage(filename, alt) {
  return { url: `/share/${filename}`, width: 1200, height: 630, alt };
}
