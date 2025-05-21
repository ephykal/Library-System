import React from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

import "../../layout/styles/CatalogOverviewSection.css";
import { Book } from "../../models/Book";
import { RootState } from "../../redux/ReduxStore";
import { BookCarousel } from "../BookCarousel/BookCarousel";

interface CatalogOverviewSectionProps {
  books: Book[];
  label: string;
}

export const CatalogOverviewSection: React.FC<CatalogOverviewSectionProps> = ({
  books,
  label,
}) => {
  const bookState = useSelector((state: RootState) => state.book);

  const navigate = useNavigate();

  const handleViewMore = () => {
    navigate(`catalog?genre=${label}&subject${label}`);
  };

  return (
    <div className="catalog-overview-section">
      <div className="catalog-overview-section-top">
        <h4>{label}</h4>
        <div className="catalog-overview-section-more" onClick={handleViewMore}>
          View more...
        </div>
        {books.length > 0 && !bookState.loading && (
          <BookCarousel books={books} />
        )}
      </div>
    </div>
  );
};
