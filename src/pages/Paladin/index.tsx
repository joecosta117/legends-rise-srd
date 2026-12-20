import "./index.scss";
import { Navigate, useLocation } from "react-router-dom";
import PublishedClassPage from "../../components/ClassHeader/PublishedClassPage";
import { paladin } from "../../content/classes/paladin";
export default function Paladin() {
  const { hash, search } = useLocation();
  if (hash.toLowerCase() === "#talents/cleansing-touch")
    return (
      <Navigate replace to={{ search, hash: "#talents/purifying-touch" }} />
    );
  return <PublishedClassPage owner={paladin} />;
}
