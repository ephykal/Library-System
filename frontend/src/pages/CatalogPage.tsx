import { useLocation } from "react-router-dom";
import { CataloagSearch, CatalogOverview } from "../components";
import "../layout/styles/CatalogPage.css";

export default function CatalogPage() {
  const location = useLocation();

  return (
    <div className="page">
      <div className="page-container">
        {location.search === "" ? <CatalogOverview /> : <CataloagSearch />}
      </div>
    </div>
  );
}
