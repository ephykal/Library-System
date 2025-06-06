import React from "react";
import { useSelector } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";

import "../../layout/styles/CatalogSearchPageNavigator.css";
import { RootState } from "../../redux/ReduxStore";
import { calculatePaging } from "../../utils/CatalogUtils";

export const CatalogSearchPageNavigator: React.FC = () => {
  const pagingInformation = useSelector(
    (state: RootState) => state.book.pagingInformation
  );

  const navigate = useNavigate();
  const { search } = useLocation();

  const updateSearchParam = (search: string, page: number): string => {
    if (search.includes("&page=")) {
      const [base] = search.split("&page=");
      return `${base}&page=${page}`;
    }
    return `${search}&page=${page}`;
  };

  const navigatePrevious = () => {
    if (pagingInformation && pagingInformation.currentPage > 1) {
      const newSearch = updateSearchParam(
        search,
        pagingInformation.currentPage - 1
      );
      navigate(`/catalog/${newSearch}`);
    }
  };

  const navigateNext = () => {
    if (
      pagingInformation &&
      pagingInformation.currentPage < pagingInformation.totalPages
    ) {
      const newSearch = updateSearchParam(
        search,
        pagingInformation.currentPage + 1
      );
      navigate(`/catalog/${newSearch}`);
    }
  };

  const navigateToNumber = (e: React.MouseEvent<HTMLParagraphElement>) => {
    const page = e.currentTarget.id;
    if (page === "...") return;
    const newSearch = updateSearchParam(search, Number(page));
    navigate(`/catalog/${newSearch}`);
  };

  // Trim the calculatePaging result to only show first 3 relevant items, or nearby current page
  const getTrimmedPages = (): string[] => {
    if (!pagingInformation) return [];

    const pages = calculatePaging(pagingInformation);

    const current = pagingInformation.currentPage;

    // Always include the first three pages if current is close to the start
    if (current <= 3) {
      return pages.slice(0, 4); // includes possible "..."
    }

    // If close to end, show the last few entries
    if (current >= pagingInformation.totalPages - 2) {
      return pages.slice(-4);
    }

    // Middle case: show [ ..., current-1, current, current+1, ... ]
    const startIdx = pages.findIndex((p) => p === String(current - 1));
    return pages.slice(startIdx - 1, startIdx + 4);
  };

  return (
    <div className="catalog-search-page-navigator">
      <p
        className="catalog-search-page-navigator-navigate"
        onClick={navigatePrevious}
      >
        Prev
      </p>
      <div className="catalog-search-page-number">
        {pagingInformation &&
          getTrimmedPages().map((item, idx) => {
            const isActive = Number(item) === pagingInformation.currentPage;

            return (
              <p
                key={idx}
                id={item}
                onClick={item !== "..." ? navigateToNumber : undefined}
                className={`catalog-search-page-number${
                  isActive ? " number-active" : ""
                } ${item === "..." ? " disabled" : ""}`}
              >
                {item}
              </p>
            );
          })}
      </div>
      <p
        className="catalog-search-page-navigator-navigate"
        onClick={navigateNext}
      >
        Next
      </p>
    </div>
  );
};
