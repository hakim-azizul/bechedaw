"use client";

import { SearchIcon, XIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition, type FormEvent, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Spinner } from "@/components/ui/spinner";
import type { Category } from "@/lib/categories";
import { CONDITIONS, filtersUrl, SORTS, type Filters } from "@/lib/listings";

type Props = { path: string; filters: Filters };

// Puts the filters in the URL; the server then shows the matching listings. `categories` is left out
// on a category page, where the category is fixed. `isAdmin` adds the filters for moderation.
export function ListingFilters({
  path,
  filters,
  categories,
  isAdmin,
}: Props & { categories?: Category[]; isAdmin?: boolean }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    // A new search starts at page 1, so `page` is emptied.
    const url = filtersUrl(path, { ...filters, ...values, page: "" });
    startTransition(() => router.push(url, { scroll: false }));
  }

  return (
    // The key fills the form again when the URL changes, for example with the back button.
    <form
      key={JSON.stringify(filters)}
      action={path}
      onSubmit={search}
      role="search"
      className="grid grid-cols-2 items-end gap-4 rounded-xl border bg-card p-4 lg:grid-cols-4"
    >
      <FilterField name="q" label="Search" className="col-span-2">
        <Input id="q" name="q" type="search" maxLength={100} placeholder="Title or description" defaultValue={filters.q} />
      </FilterField>
      {isAdmin && (
        <>
          <FilterField name="status" label="Status">
            <NativeSelect id="status" name="status" className="w-full" defaultValue={filters.status}>
              <NativeSelectOption value="">Any status</NativeSelectOption>
              <Options of={{ pending: "Pending", approved: "Approved", rejected: "Rejected", sold: "Sold" }} />
            </NativeSelect>
          </FilterField>
          <FilterField name="isFeatured" label="Featured">
            <NativeSelect id="isFeatured" name="isFeatured" className="w-full" defaultValue={filters.isFeatured}>
              <NativeSelectOption value="">All</NativeSelectOption>
              <Options of={{ true: "Featured", false: "Not featured" }} />
            </NativeSelect>
          </FilterField>
        </>
      )}
      {categories && (
        <FilterField name="categoryId" label="Category">
          <NativeSelect id="categoryId" name="categoryId" className="w-full" defaultValue={filters.categoryId}>
            <NativeSelectOption value="">All categories</NativeSelectOption>
            {categories.map(({ _id, name }) => (
              <NativeSelectOption key={_id} value={_id}>
                {name}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </FilterField>
      )}
      <FilterField name="condition" label="Condition">
        <NativeSelect id="condition" name="condition" className="w-full" defaultValue={filters.condition}>
          <NativeSelectOption value="">Any condition</NativeSelectOption>
          <Options of={CONDITIONS} />
        </NativeSelect>
      </FilterField>
      <FilterField name="minPrice" label="Min price (BDT)">
        <Input id="minPrice" name="minPrice" type="number" min={0} step="any" defaultValue={filters.minPrice} />
      </FilterField>
      <FilterField name="maxPrice" label="Max price (BDT)">
        <Input id="maxPrice" name="maxPrice" type="number" min={1} step="any" defaultValue={filters.maxPrice} />
      </FilterField>
      <FilterField name="location" label="Location">
        <Input id="location" name="location" maxLength={100} placeholder="Dhaka" defaultValue={filters.location} />
      </FilterField>
      <Button type="submit" disabled={isPending}>
        {isPending ? <Spinner /> : <SearchIcon />}
        Search
      </Button>
    </form>
  );
}

export function SortSelect({ path, filters }: Props) {
  const router = useRouter();

  return (
    <label className="flex items-center gap-2 text-sm">
      Sort by
      <NativeSelect
        value={filters.sort ?? "newest"}
        onChange={({ target }) =>
          router.push(filtersUrl(path, { ...filters, page: "", sort: target.value }), { scroll: false })
        }
      >
        <Options of={SORTS} />
      </NativeSelect>
    </label>
  );
}

type Chip = { name: string; label: string; href: string };

// The active filters as chips; clicking one removes that filter. Chips fade in and out, and the others
// slide into their new place. This stays mounted while the URL changes, so it sees which chip went away.
export function FilterChips({ path, chips }: { path: string; chips: Chip[] }) {
  return (
    <AnimatePresence initial={false}>
      {chips.length > 0 && (
        <motion.ul
          aria-label="Active filters"
          className="relative flex flex-wrap items-center gap-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
        >
          <AnimatePresence initial={false} mode="popLayout">
            {chips.map(({ name, label, href }) => (
              <motion.li
                key={name}
                layout
                className="max-w-full"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2 }}
              >
                <Badge asChild variant="secondary" className="h-8 max-w-full px-3">
                  <Link href={href} scroll={false} aria-label={`Remove filter: ${label}`}>
                    <span className="truncate">{label}</span>
                    <XIcon aria-hidden />
                  </Link>
                </Badge>
              </motion.li>
            ))}
            <motion.li key="clear" layout transition={{ duration: 0.2 }}>
              <Button asChild variant="link" className="px-2">
                <Link href={path} scroll={false}>
                  Clear all
                </Link>
              </Button>
            </motion.li>
          </AnimatePresence>
        </motion.ul>
      )}
    </AnimatePresence>
  );
}

function FilterField({ name, label, className, children }: { name: string; label: string; className?: string; children: ReactNode }) {
  return (
    <Field className={className}>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      {children}
    </Field>
  );
}

function Options({ of }: { of: Record<string, string> }) {
  return Object.entries(of).map(([value, label]) => (
    <NativeSelectOption key={value} value={value}>
      {label}
    </NativeSelectOption>
  ));
}
