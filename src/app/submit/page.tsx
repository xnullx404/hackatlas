import type { Metadata } from "next";
import SubmitForm from "@/components/SubmitForm";
import { getCategories } from "@/lib/data";

export const metadata: Metadata = {
  title: "Submit a Tool",
  description:
    "Submit an open-source ethical hacking tool from GitHub for review and inclusion in the HackAtlas directory.",
};

export default async function SubmitPage() {
  const categories = await getCategories();

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <p className="eyebrow animate-rise">
        $ git push origin new-tool
      </p>
      <h1 className="heading animate-rise mt-2 text-4xl sm:text-5xl" style={{ animationDelay: "60ms" }}>
        Submit a tool
      </h1>
      <p className="mt-3 max-w-2xl leading-relaxed text-mist-300">
        Found a gem on GitHub that the atlas is missing? Send it in. Tools
        must be open source and useful for learning or authorized security
        testing. Every submission is reviewed by a human before publishing.
      </p>
      <div className="glass animate-rise mt-10 rounded-3xl p-6 sm:p-8" style={{ animationDelay: "140ms" }}>
        <SubmitForm categories={categories} />
      </div>
    </div>
  );
}
