import "./index.scss";
import PublishedClassPage from "../../components/ClassHeader/PublishedClassPage";
import { arcanist } from "../../content/classes/arcanist";
export default function Arcanist() {
  return <PublishedClassPage owner={arcanist} />;
}
