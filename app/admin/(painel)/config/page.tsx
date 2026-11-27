import SettingsForm from "@/components/admin/SettingsForm";
import { store } from "@/lib/store";

export default async function ConfigPage() {
  return <SettingsForm initial={await store.getSettings()} />;
}
