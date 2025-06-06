import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation } from "react-router-dom";

import "../../layout/styles/CataloagSearch.css";
import { AppDispatch, RootState } from "../../redux/ReduxStore";
import { queryBooks } from "../../redux/slice/BookSice";
import { BookCard } from "../BookCard/BookCard";
import { CatalogAdvancedSearch } from "../CatalogAdvancedSearch/CatalogAdvancedSearch";
import { CatalogSearchPageNavigator } from "../CatalogSearchPageNavigator/CatalogSearchPageNavigator";

export const CataloagSearch: React.FC = () => {
  const bookState = useSelector((state: RootState) => state.book);
  const dispatch: AppDispatch = useDispatch();

  const location = useLocation();

  // useEffect(() => {
  //   dispatch(queryBooks(location.search));
  // }, [location.search]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const queryObj = Object.fromEntries(params.entries());
    const queryString = new URLSearchParams(queryObj).toString();
    dispatch(queryBooks(queryString));
  }, [location.search]);

  //  useEffect(() => {
  //    if (location.search) {
  //      dispatch(queryBooks(location.search));
  //    }
  //  }, [location.search]);
  return (
    <div className="catalog-search">
      <div className="catalog-search-advanced-search-section">
        <CatalogAdvancedSearch />
      </div>
      {!bookState.loading ? (
        <>
          <h2>
            Displaying {bookState.pagingInformation?.count} books out of{" "}
            {bookState.pagingInformation?.totalItems}
          </h2>
          <div className="catalog-search-item-area">
            {bookState.books.map((book) => (
              <BookCard key={book.isbn} book={book} />
            ))}
          </div>

          <div className="catalog-search-pages">
            <CatalogSearchPageNavigator />
          </div>
        </>
      ) : (
        <></>
      )}
    </div>
  );
};
