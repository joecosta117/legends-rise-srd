import "./index.scss";
import PublishedClassPage from "../../components/ClassHeader/PublishedClassPage";
import { furyspawn } from "../../content/classes/furyspawn";
export default function Furyspawn() {
  return <PublishedClassPage owner={furyspawn} className="vessel" />;
}
