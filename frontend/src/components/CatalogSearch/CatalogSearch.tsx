import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation } from "react-router-dom";

import "../../layout/styles/CataloagSearch.css";
import { AppDispatch, RootState } from "../../redux/ReduxStore";
import { queryBooks } from "../../redux/slice/BookSice";
import { BookCard } from "../BookCard/BookCard";

export const CataloagSearch: React.FC = () => {
  const bookState = useSelector((state: RootState) => state.book);
  const dispatch: AppDispatch = useDispatch();

  const location = useLocation();

  useEffect(() => {
    dispatch(queryBooks(location.search));
  }, [location.search]);

  return (
    <div className="catalog-search">
      <div className="catalog-search-advanced-search-section"></div>
      {!bookState.loading ? (
        <>
          <h2>
            Displaying {bookState.pagingInformation?.totalPages} books out of{" "}
            {bookState.pagingInformation?.totalItems}
          </h2>
          <div className="catalog-search-item-area">
            {bookState.books.map((book) => (
              <BookCard key={book.isbn} book={book} />
            ))}
          </div>

          <div className="catalog-search-pages"></div>
        </>
      ) : (
        <></>
      )}
    </div>
  );
};
