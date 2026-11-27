import { notFound } from "next/navigation";
import type { Metadata } from "next";
import PropertyViewer from "@/components/PropertyViewer";
import LiveRefresh from "@/components/LiveRefresh";
import { contentVersion, propertyBySlug, store } from "@/lib/store";
import { formatPrice } from "@/lib/format";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await propertyBySlug((await params).slug);
  if (!p || !p.published) return { title: "Imóvel não encontrado" };
  return {
    title: `${p.title} — ${formatPrice(p.price)}`,
    description: p.description.slice(0, 160),
    openGraph: p.cover ? { images: [p.cover] } : undefined,
  };
}

export default async function PropertyPage({ params }: Props) {
  const [p, settings, version] = await Promise.all([
    propertyBySlug((await params).slug),
    store.getSettings(),
    contentVersion(),
  ]);
  if (!p || !p.published) notFound();
  return (
    <>
      <LiveRefresh initial={version} />
      <PropertyViewer p={p} settings={settings} />
    </>
  );
}
