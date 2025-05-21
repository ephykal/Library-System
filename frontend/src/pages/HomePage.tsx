import type { JSX } from "react";
import "../layout/styles/HomePage.css";
import {
  BookOfTheWeek,
  UpcomingEvents,
  LibraryCard,
  LibraryHours,
  ContactUs,
} from "../components";

export const HomePage = (): JSX.Element => {
  return (
    <div className="page">
      <div className="home-page-container">
        <div className="home-page-left">
          <BookOfTheWeek />
          <UpcomingEvents />
          <LibraryCard />
        </div>
        <div className="home-page-right">
          <LibraryHours />
          <ContactUs />
        </div>
      </div>
    </div>
  );
};
