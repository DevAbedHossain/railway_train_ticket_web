import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { pageWindow } from "@/lib/pagination"

type ListPaginationProps = {
  /** Path the `?page=` param is appended to, e.g. "/dashboard/bookings". */
  basePath: string
  page: number
  totalPages: number
  label: string
}

/** URL-driven shadcn pagination; renders nothing for a single page. */
export default function ListPagination({
  basePath,
  page,
  totalPages,
  label,
}: ListPaginationProps) {
  if (totalPages <= 1) return null

  const hrefFor = (target: number) => `${basePath}?page=${target}`

  return (
    <Pagination aria-label={label}>
      <PaginationContent>
        {page > 1 ? (
          <PaginationItem>
            <PaginationPrevious href={hrefFor(page - 1)} />
          </PaginationItem>
        ) : null}

        {pageWindow(page, totalPages).map((item, index) => (
          <PaginationItem key={item ?? `gap-${index}`}>
            {item === null ? (
              <PaginationEllipsis />
            ) : (
              <PaginationLink
                href={hrefFor(item)}
                isActive={item === page}
                aria-label={`Page ${item}`}
              >
                {item}
              </PaginationLink>
            )}
          </PaginationItem>
        ))}

        {page < totalPages ? (
          <PaginationItem>
            <PaginationNext href={hrefFor(page + 1)} />
          </PaginationItem>
        ) : null}
      </PaginationContent>
    </Pagination>
  )
}
