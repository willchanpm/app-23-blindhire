"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const pathname = usePathname();

  const navLinks = [
    { href: "/", label: "Redact" },
    { href: "/jobs", label: "Jobs" },
    { href: "/candidates", label: "Candidates" },
    { href: "/my-company", label: "Company" },
  ];

  return (
    <header>
      <nav className="blindNav" aria-label="Main">
        <Link href="/">BlindHire</Link>
        <div>
          {navLinks.map((n) => (
            <Link
              aria-current={pathname === n.href ? "page" : undefined}
              href={n.href}
              key={n.href}
            >
              {n.label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
