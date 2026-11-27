import { notFound } from "next/navigation";
import PropertyEditor from "@/components/admin/PropertyEditor";
import { store } from "@/lib/store";
import type { Property } from "@/lib/types";

const EMPTY: Omit<Property, "id" | "slug" | "createdAt" | "updatedAt"> = {
  title: "",
  type: "casa",
  status: "disponivel",
  published: false,
  price: 0,
  neighborhood: "",
  address: "",
  area: 0,
  bedrooms: 0,
  bathrooms: 0,
  parking: 0,
  description: "",
  highlights: [],
  cover: null,
  plan: null,
  rooms: [],
  lotId: null,
};

export default async function EditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const all = await store.listProperties();
  const taken = Object.fromEntries(all.filter((p) => p.lotId && p.id !== id).map((p) => [p.lotId!, p.title]));
  if (id === "novo") return <PropertyEditor initial={{ ...EMPTY, id: "", slug: "", createdAt: "", updatedAt: "" }} takenLots={taken} isNew />;
  const p = all.find((x) => x.id === id);
  if (!p) notFound();
  return <PropertyEditor initial={p} takenLots={taken} />;
}
