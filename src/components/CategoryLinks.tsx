"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { DEPARTMENTS } from "@/data/products";

const links = [...DEPARTMENTS, { id: null, label: "Everything" }];

const CategoryLinks = () => {
  const onList = usePathname() === "/products";
  const current = useSearchParams().get("department");

  return (
    <ul className="flex gap-1 whitespace-nowrap">
      {links.map(({ id, label }) => {
        const active = onList && current === id;
        return (
          <li key={label}>
            <Link
              href={id ? `/products?department=${id}` : "/products"}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-11 items-center px-3 font-medium underline-offset-8 hover:underline ${
                active ? "underline decoration-2" : ""
              }`}
            >
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
};

export default CategoryLinks;
