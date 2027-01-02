"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const pathname = usePathname();

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/jobs", label: "Job Ads" },
    { href: "/candidates", label: "Candidates" },
    { href: "/my-company", label: "My Company" },
  ];

  return (
    <nav className="blindNav">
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
  );
}
