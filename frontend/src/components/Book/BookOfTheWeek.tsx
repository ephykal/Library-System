import React from "react";

import "../../layout/styles/BookOfTheWeek.css";
import { BookInformation } from "./BookInformation";

export const BookOfTheWeek: React.FC = () => {
  return (
    <div className="book-of-the-week">
      <h1>Book of the week</h1>
      <BookInformation
        book={{
          _id: "1234",
          isbn: "1234",
          coverImage:
            "https://res.cloudinary.com/duh285rwj/image/upload/v1745248075/book-library-covers/dm1opitat9nqqw1qyyu7.jpg",
          title: "Java: The utilmate Beginner's Guide to Learn Java Quicky",
          authors: ["Mark Reed"],
          description:
            "Immerse yourself in the wealth of notions, excercies and practical examples made easily digestable for efforless learning and prompt gratifications. You will be armed at the rapid progress as you move througth the books content ",
          subjects: ["java", "learning"],
          publishedDate: new Date("2023-4-9"),
          publisher: "SOme publisher",
          pages: 200,
          genre: "Non-fiction",
          records: [],
        }}
      />
    </div>
  );
};
