import type { Dispatch, SetStateAction } from "react";
import "./index.scss";

interface PaginationProps {
  count: number;
  totalItems: number;
  curPage: number;
  setPage: Dispatch<SetStateAction<number>>;
}

function Pagination({ count, totalItems, curPage, setPage }: PaginationProps) {
  const totalPages = Math.ceil(totalItems / count);

  function getPaginationNumbers() {
    const pagination: (number | "...")[] = [];
    const maxVisiblePages = 2; // Number of pages to show on either side of the current page

    if (totalPages <= 1) return pagination; // No pagination needed for 1 or fewer pages

    // Always show the first page
    pagination.push(1);

    // Add ellipsis if currentPage is far from the first page
    if (curPage > maxVisiblePages + 1) {
      pagination.push("...");
    }

    // Add pages around the current page
    for (
      let i = Math.max(2, curPage - maxVisiblePages);
      i <= Math.min(totalPages - 1, curPage + maxVisiblePages);
      i++
    ) {
      pagination.push(i);
    }

    // Add ellipsis if currentPage is far from the last page
    if (curPage < totalPages - maxVisiblePages) {
      pagination.push("...");
    }

    // Always show the last page
    if (totalPages > 1) {
      pagination.push(totalPages);
    }

    return pagination;
  }

  const noPagination = totalItems < count;

  return (
    <div className="pagination">
      {!noPagination && (
        <button
          onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
          disabled={curPage === 1}
          className="button button--secondary"
        >
          Previous
        </button>
      )}
      <div className="pagination__pages">
        {getPaginationNumbers().map((page, index) =>
          page === "..." ? (
            <span key={index} className="pagination__ellipsis">
              ...
            </span>
          ) : (
            <button
              key={index}
              aria-current={page === curPage ? "page" : undefined}
              className={
                page === curPage
                  ? "button button--primary"
                  : "button button--secondary"
              }
              onClick={() => setPage(page)}
            >
              {page}
            </button>
          ),
        )}
      </div>
      {!noPagination && (
        <button
          onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
          disabled={curPage === totalPages}
          className="button button--secondary"
        >
          Next
        </button>
      )}
    </div>
  );
}

export default Pagination;
