import { ArrowLeft, Search } from "lucide-react";
import { Link } from "react-router";
import { Starburst } from "../components/Starburst";
import { useUi } from "../components/UiProvider";

export default function NotFound() {
  const { setPaletteOpen } = useUi();
  return (
    <div className="page page--narrow page--center">
      <div className="notfound">
        <Starburst size={48} className="notfound__mark" />
        <p className="eyebrow">404 · Off the map</p>
        <h1 className="display">This route isn’t on the dispatch board.</h1>
        <p className="lede">The page you’re looking for doesn’t exist or has moved.</p>
        <div className="btnrow">
          <Link to="/" className="btn btn--primary">
            <ArrowLeft size={16} aria-hidden="true" /> Back home
          </Link>
          <button type="button" className="btn btn--ghost" onClick={() => setPaletteOpen(true)}>
            <Search size={16} aria-hidden="true" /> Search the site
          </button>
        </div>
      </div>
    </div>
  );
}
