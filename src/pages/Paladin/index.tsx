import "./index.scss";
import PublishedClassPage from "../../components/ClassHeader/PublishedClassPage";
import { paladin } from "../../content/classes/paladin";
export default function Paladin() {
  return <PublishedClassPage owner={paladin} />;
}
