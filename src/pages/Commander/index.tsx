import "./index.scss";
import PublishedClassPage from "../../components/ClassHeader/PublishedClassPage";
import { commander } from "../../content/classes/commander";
export default function Commander() {
  return <PublishedClassPage owner={commander} />;
}
