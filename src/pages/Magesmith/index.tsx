import "./index.scss";
import PublishedClassPage from "../../components/ClassHeader/PublishedClassPage";
import { magesmith } from "../../content/classes/magesmith";
export default function Magesmith() {
  return <PublishedClassPage owner={magesmith} />;
}
