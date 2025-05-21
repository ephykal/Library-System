import React from "react";
import { useDispatch } from "react-redux";
import { AppDispatch } from "../../redux/ReduxStore";
import { setDisplayLibraryCard } from "../../redux/slice/ModalSlice";
import libraryCard from "../../assets/librarycard.png";

import "../../layout/styles/LibraryCard.css";

export const LibraryCard: React.FC = () => {
  const dispatch: AppDispatch = useDispatch();

  const handleDisplayModal = () => {
    dispatch(setDisplayLibraryCard(true));
  };

  return (
    <div className="get-library-card">
      <h2>Get A LIbrary Card</h2>
      <img src={libraryCard} alt="" className="get-library-card-img" />
      <p>
        Learn how to get your own library card{" "}
        <span className="get-library-card-link" onClick={handleDisplayModal}>
          here.
        </span>
      </p>
    </div>
  );
};
