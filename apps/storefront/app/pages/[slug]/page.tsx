import { notFound } from "next/navigation";
import { staticPages } from "@/lib/content";

export default async function StaticPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = staticPages[slug];
  if (!page) notFound();
  return (
    <article className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold">{page.title}</h1>
      {page.body.map((p, i) => (
        <p key={i} className="leading-relaxed text-muted">{p}</p>
      ))}
    </article>
  );
}
