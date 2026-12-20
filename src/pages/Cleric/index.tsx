import "./index.scss";
import PublishedClassPage from "../../components/ClassHeader/PublishedClassPage";
import { cleric } from "../../content/classes/cleric";
export default function Cleric() {
  return <PublishedClassPage owner={cleric} />;
}
