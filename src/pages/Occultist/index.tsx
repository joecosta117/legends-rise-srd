import "./index.scss";
import PublishedClassPage from "../../components/ClassHeader/PublishedClassPage";
import { occultist } from "../../content/classes/occultist";
export default function Occultist() {
  return <PublishedClassPage owner={occultist} />;
}
