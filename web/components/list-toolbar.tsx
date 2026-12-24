"use client";

import { SearchIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition, type ComponentProps, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Spinner } from "@/components/ui/spinner";
import { filtersUrl } from "@/lib/listings";
import { cn } from "@/lib/utils";

type Props = {
  path: string;
  // The filters and sort in the URL now. `page` is ignored.
  values: Record<string, string | undefined>;
  // Placeholder of the search box (`q`). Leave it out for a list without search.
  search?: string;
  // The sorts of this list; the first is the default and stays out of the URL.
  sorts?: Record<string, string>;
  // Parameters that are sent with every search without a field, such as the tab or a seller id.
  hidden?: Record<string, string | undefined>;
  // Where Clear goes; by default the list without any parameter.
  clearHref?: string;
  // An Apply button, for typed filters such as dates, when there is no search box.
  apply?: boolean;
  // The filters: ToolbarSelect, ToolbarInput.
  children?: ReactNode;
};

// The bar above a dashboard list: search on the left, the filters, then Clear and "Sort by" on the right.
// A choice in a list applies at once; typed values apply with Enter or the button. Without JavaScript
// it is a normal form. The bar wraps on small screens, so the sort stays reachable.
export function ListToolbar({ path, values, search, sorts, hidden = {}, clearHref = path, apply, children }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const defaultSort = sorts && Object.keys(sorts)[0];
  const isFiltered = Object.entries(values).some(([name, value]) => value && name !== "page");

  function submit(form: HTMLFormElement) {
    const values = Object.fromEntries(new FormData(form)) as Record<string, string>;
    if (values.sort === defaultSort) delete values.sort;
    // A new search starts at page 1, because the form has no page field.
    startTransition(() => router.push(filtersUrl(path, values), { scroll: false }));
  }

  return (
    // The key fills the form again when the URL changes, for example with the back button.
    <form
      key={JSON.stringify(values)}
      action={path}
      role="search"
      aria-label="Search, filter and sort"
      aria-busy={isPending}
      onSubmit={(event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        submit(event.currentTarget);
      }}
      onChange={(event: FormEvent<HTMLFormElement>) => {
        if (event.target instanceof HTMLSelectElement) submit(event.currentTarget);
      }}
      className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-3"
    >
      {Object.entries(hidden).map(([name, value]) => value && <input key={name} type="hidden" name={name} value={value} />)}
      {search && (
        <div className="flex min-w-0 basis-full gap-2 md:max-w-sm md:flex-1 md:basis-60">
          <Input name="q" type="search" maxLength={100} placeholder={search} aria-label={search} defaultValue={values.q} />
          <Button type="submit" aria-label="Search">
            <SearchIcon />
          </Button>
        </div>
      )}
      {children}
      {apply && !search && (
        <Button type="submit" variant="outline">
          Apply
        </Button>
      )}
      <div className="ml-auto flex flex-wrap items-center justify-end gap-2 max-sm:w-full">
        {isPending && <Spinner aria-label="Loading" />}
        {isFiltered && (
          <Button asChild variant="ghost" size="sm">
            <Link href={clearHref} scroll={false}>
              <XIcon />
              Clear
            </Link>
          </Button>
        )}
        {sorts && (
          <ToolbarSelect name="sort" label="Sort by" value={values.sort ?? defaultSort} options={sorts} />
        )}
      </div>
    </form>
  );
}

// On a phone each filter is a full row: the label, then the field filling the rest. Wider, they sit side by side.
const labelClass = "flex shrink-0 items-center gap-2 text-sm whitespace-nowrap max-sm:w-full";

// A filter that is a list of choices: an object, or [value, label] pairs to keep number values in order.
// `any` is the first choice, which means no filter.
export function ToolbarSelect({
  name,
  label,
  value,
  options,
  any,
}: {
  name: string;
  label: string;
  value?: string;
  options: Record<string, string> | [string, string][];
  any?: string;
}) {
  return (
    <label className={labelClass}>
      <span className="max-sm:w-20">{label}</span>
      <NativeSelect name={name} defaultValue={value ?? ""} className="max-sm:flex-1">
        {any && <NativeSelectOption value="">{any}</NativeSelectOption>}
        {(Array.isArray(options) ? options : Object.entries(options)).map(([value, label]) => (
          <NativeSelectOption key={value} value={value}>
            {label}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </label>
  );
}

// A typed filter, such as a date or a price. It applies with Enter or the Search or Apply button.
export function ToolbarInput({ label, className = "w-36", ...props }: { label: string } & ComponentProps<"input">) {
  return (
    <label className={labelClass}>
      <span className="max-sm:w-20">{label}</span>
      <Input className={cn("max-sm:flex-1", className)} {...props} />
    </label>
  );
}
