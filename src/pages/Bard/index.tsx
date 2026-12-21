import "./index.scss";
import PublishedClassPage from "../../components/ClassHeader/PublishedClassPage";
import { bard } from "../../content/classes/bard";
export default function Bard() {
  return <PublishedClassPage owner={bard} />;
}
