import React from "react";
import { AutoAwesome } from "@mui/icons-material";
import "../../layout/styles/UpcomingEvenets.css";

export const UpcomingEvents: React.FC = () => {
  return (
    <div className="upcoming-events">
      <div className="upcoming-events-header-group">
        <AutoAwesome sx={{ fontSize: "2.5rem", color: "#3626A7" }} />
        <h2>Upcoming Events</h2>
        <AutoAwesome sx={{ fontSize: "2.5rem", color: "#3626A7" }} />
      </div>
      <h3>This Summer</h3>
      <h4>Tuesday's:10:00Am - Noon</h4>
      <ul className="upcoming-events-event">
        <li>
          <p>Who:Children to 6th grade</p>
        </li>
        <li>
          <p>Activities:Login Puzzles, Scrath Programming</p>
        </li>
      </ul>
      <h4>Wednesday's:10:00Am - Noon</h4>
      <ul className="upcoming-events-event">
        <li>
          <p>Who:Adults (19+)</p>
        </li>
        <li>
          <p>Activities:Craft and sip - Come enjoy a nice beverage and craft</p>
        </li>
      </ul>
      <h4>Thursday's:10:00Am - Noon</h4>
      <ul className="upcoming-events-event">
        <li>
          <p>Who:Teens (7th to 12th grade)</p>
        </li>
        <li>
          <p>Activities:Web Programming Course - Learn the MERN Stack</p>
        </li>
      </ul>
    </div>
  );
};
