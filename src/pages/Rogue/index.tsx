import "./index.scss";
import PublishedClassPage from "../../components/ClassHeader/PublishedClassPage";
import { rogue } from "../../content/classes/rogue";
export default function Rogue() {
  return <PublishedClassPage owner={rogue} />;
}
