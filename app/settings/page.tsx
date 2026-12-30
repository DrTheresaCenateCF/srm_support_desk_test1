import Link from "next/link";
import { AiSettings } from "@/components/ai-settings";

export default function SettingsPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 bg-white px-6 py-10">
      <Link
        href="/"
        className="text-sm font-medium text-blue-600 hover:underline"
      >
        Back to list
      </Link>
      <h1 className="mt-4 text-2xl font-semibold text-blue-600">AI Settings</h1>
      <AiSettings />
    </main>
  );
}
