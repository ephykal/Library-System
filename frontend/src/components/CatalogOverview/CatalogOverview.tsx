import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { AppDispatch, RootState } from "../../redux/ReduxStore";
import { fetchAllBooks } from "../../redux/slice/BookSice";
import {
  generateRandomGenres,
  getRandomBoooksByGenre,
} from "../../utils/CatalogUtils";
import { CatalogOverviewSection } from "../CatalogOverviewSection/CatalogOverviewSection";
import "../../layout/styles/CatalogOverview.css";

export const CatalogOverview: React.FC = () => {
  const bookState = useSelector((state: RootState) => state.book);
  const dispatch: AppDispatch = useDispatch();

  const [genres, setGenres] = useState<string[]>(() => {
    return generateRandomGenres();
  });

  useEffect(() => {
    dispatch(fetchAllBooks());
  }, []);

  return (
    <>
      {bookState &&
      Array.isArray(bookState.books) &&
      bookState.books.length > 0 &&
      !bookState.loading ? (
        <div className="catalog-overview">
          <h2>
            Welcome to our library, we currently have {bookState.books.length}{" "}
            books
          </h2>
          <h4>
            Browse our selected books below, or search for something using the
            top navigation bar.
          </h4>
          {genres.map((genre) => {
            return (
              <CatalogOverviewSection
                key={genre}
                books={getRandomBoooksByGenre(genre, bookState.books)}
                label={genre}
              />
            );
          })}
        </div>
      ) : (
        <></>
      )}
    </>
  );
};

// export const CatalogOverview: React.FC = () => {
//   const bookState = useSelector((state: RootState) => state.book);
//   const dispatch: AppDispatch = useDispatch();

//   const [genres, setGenres] = useState<string[]>(generateRandomGenres);

//   useEffect(() => {
//     dispatch(fetchAllBooks());
//   }, [dispatch]);

//   // Guard clause for undefined or loading state
//   if (!bookState || !Array.isArray(bookState.books) || bookState.loading) {
//     if (bookState.loading) {
//       return <p>Loading books...</p>;
//     }

//     if (bookState.error) {
//       return <p>Failed to load books. Try again later.</p>;
//     }
//     //  return null; // or show a loading spinner
//   }

//   return (
//     <div className="catalog-overview">
//       <h2>
//         Welcome to our library, we currently have {bookState.books.length} books
//       </h2>
//       <h4>
//         Browse our selected books below, or search for something using the top
//         navigation bar.
//       </h4>
//     </div>
//   );
// };
