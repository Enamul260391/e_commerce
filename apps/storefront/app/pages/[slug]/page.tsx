import { notFound } from "next/navigation";
import { getCmsPageBySlug } from "@repo/api-client";
import { Accordion } from "@repo/ui";
import { staticPages } from "@/lib/content";
import { ContactForm } from "@/components/contact-form";

export default async function StaticPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cms = await getCmsPageBySlug(slug);
  const fallback = staticPages[slug];
  if (!cms && !fallback) notFound();
  const title = cms?.title ?? fallback?.title ?? "";
  const paragraphs = cms ? cms.body.split(/\n+/).filter(Boolean) : fallback?.body ?? [];

  return (
    <article className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">{title}</h1>
      {slug === "faq" ? (
        <Accordion items={paragraphs.map((p) => {
          const [question, answer = ""] = p.split("?");
          return { question: `${question.trim()}?`, answer: <p>{answer.trim()}</p> };
        })} />
      ) : (
        paragraphs.map((p, i) => <p key={i} className="whitespace-pre-line leading-relaxed text-muted">{p}</p>)
      )}
      {slug === "contact" && <ContactForm />}
    </article>
  );
}
