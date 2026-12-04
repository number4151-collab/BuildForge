
const features = [
  {
    number: "01",
    title: "PC Builder",
    description: "Choose components and create your next PC build.",
  },
  {
    number: "02",
    title: "Compatibility Checker",
    description: "Check sockets, memory, clearances, and power requirements.",
  },
  {
    number: "03",
    title: "Performance Comparison",
    description: "Compare hardware using real-world gaming benchmarks.",
  },
  {
    number: "04",
    title: "Upgrade Planner",
    description: "Find upgrades that make sense for your existing system.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#101318] text-white">
      <nav className="border-b border-white/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <a href="/" className="text-2xl font-bold tracking-tight">
            Build<span className="text-blue-500">Forge</span>
          </a>

          <div className="hidden gap-8 text-sm text-gray-400 md:flex">
            <a href="#features" className="hover:text-white">Features</a>
            <a href="/builder" className="hover:text-white">PC Builder</a>
            <a href="/compare" className="hover:text-white">Compare</a>
          </div>

          <a
            href="/builder"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold hover:bg-blue-500"
          >
            Start Building
          </a>
        </div>
      </nav>

      <section className="mx-auto max-w-7xl px-6 py-28">
        <div className="max-w-3xl">
          <p className="mb-5 text-sm font-semibold uppercase tracking-[0.25em] text-blue-400">
            Your PC building workspace
          </p>

          <h1 className="text-5xl font-bold leading-tight tracking-tight md:text-7xl">
            Build smarter.
            <br />
            <span className="text-blue-500">Build better.</span>
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-8 text-gray-400">
            Plan your next PC, check component compatibility, compare prices,
            and discover the upgrades that make the most sense.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <a
              href="/builder"
              className="rounded-lg bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-500"
            >
              Build a PC →
            </a>
            <a
              href="#features"
              className="rounded-lg border border-white/15 px-6 py-3 font-semibold hover:bg-white/5"
            >
              Explore Features
            </a>
          </div>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-7xl px-6 pb-28">
        <div className="mb-10">
          <p className="text-sm font-semibold uppercase tracking-widest text-blue-400">
            What you can do
          </p>
          <h2 className="mt-3 text-3xl font-bold">Everything in one place.</h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <article
              key={feature.number}
              className="rounded-xl border border-white/10 bg-[#171c24] p-6 transition hover:border-blue-500/50"
            >
              <p className="text-sm font-semibold text-blue-400">
                {feature.number}
              </p>
              <h3 className="mt-5 text-xl font-semibold">{feature.title}</h3>
              <p className="mt-3 text-sm leading-6 text-gray-400">
                {feature.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <footer className="border-t border-white/10 px-6 py-8 text-center text-sm text-gray-500">
        BuildForge — Plan your build. Forge your setup.
      </footer>
    </main>
  );
}
