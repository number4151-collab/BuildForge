
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { name: "Home", href: "/" },
  { name: "PC Builder", href: "/builder" },
  { name: "Components", href: "/components" },
  { name: "Compare", href: "/compare" },
  { name: "Upgrades", href: "/upgrades" },
  { name: "My Builds", href: "/builds" },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="border-b border-white/10 bg-[#101318]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5">
        <Link href="/" className="text-2xl font-bold tracking-tight">
          Build<span className="text-blue-500">Forge</span>
        </Link>

        <div className="flex flex-wrap items-center gap-5">
          {links.map((link) => {
            const active = pathname === link.href;

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm transition ${
                  active
                    ? "font-semibold text-blue-400"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
