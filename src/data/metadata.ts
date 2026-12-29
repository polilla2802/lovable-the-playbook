export function pageHead(
  title: string,
  description = "Un manual de bolsillo con piropos, situaciones chistosas y consejos para romper el hielo con confianza y respeto.",
) {
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
