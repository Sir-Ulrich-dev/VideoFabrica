import { projectName, projectSentence, readDoc } from "@/lib/docs";

export const dynamic = "force-dynamic";

export default async function Home() {
  const readme = await readDoc("README.md");
  const name = readme === null ? "VideoFabrica" : projectName(readme);
  const sentence =
    readme === null ? "docs/README.md is missing." : projectSentence(readme);

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-4 px-6 py-16">
      <h1 className="text-4xl font-semibold tracking-tight">{name}</h1>
      <p className="text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
        {sentence}
      </p>
      <p className="mt-2">
        <a className="underline" href="/admin">
          Admin
        </a>
      </p>
    </main>
  );
}
