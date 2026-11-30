import { notFound } from "next/navigation";
import PropertyEditor from "@/components/admin/PropertyEditor";
import { store } from "@/lib/store";
import type { Property } from "@/lib/types";
import { withDefaults } from "@/lib/normalize";

const EMPTY: Omit<Property, "id" | "slug" | "createdAt" | "updatedAt"> = {
  title: "",
  type: "apartamento",
  status: "disponivel",
  published: false,
  price: 0,
  neighborhood: "",
  city: "",
  address: "",
  area: 0,
  bedrooms: 0,
  bathrooms: 0,
  parking: 0,
  description: "",
  highlights: [],
  cover: null,
  rooms: [],
};

export default async function EditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const all = await store.listProperties();
  if (id === "novo") return <PropertyEditor initial={{ ...EMPTY, id: "", slug: "", createdAt: "", updatedAt: "" }} isNew />;
  const p = all.find((x) => x.id === id);
  if (!p) notFound();
  return <PropertyEditor initial={withDefaults(p)} />;
}
