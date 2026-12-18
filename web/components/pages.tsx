import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

// Reads ?page= from the URL. Anything that is not a page number means page 1.
export function readPage(value: string | string[] | undefined) {
  return Math.max(1, Math.floor(Number(value)) || 1);
}

// Links to the pages of a list. `url` gives the address of a page number. Shows nothing for one page.
export function Pages({ page, totalPages, url }: { page: number; totalPages: number; url: (page: number) => string }) {
  if (totalPages <= 1) return null;
  // The first, the last, and the pages around the current one.
  const shown = [...new Set([1, page - 1, page, page + 1, totalPages])].filter((n) => n >= 1 && n <= totalPages);

  return (
    <Pagination className="pt-4">
      <PaginationContent>
        {page > 1 && (
          <PaginationItem>
            <PaginationPrevious href={url(page - 1)} />
          </PaginationItem>
        )}
        {shown.map((number, index) => (
          <PaginationItem key={number} className="flex items-center">
            {index > 0 && number - shown[index - 1] > 1 && <PaginationEllipsis />}
            <PaginationLink href={url(number)} isActive={number === page} aria-label={`Page ${number}`}>
              {number}
            </PaginationLink>
          </PaginationItem>
        ))}
        {page < totalPages && (
          <PaginationItem>
            <PaginationNext href={url(page + 1)} />
          </PaginationItem>
        )}
      </PaginationContent>
    </Pagination>
  );
}
