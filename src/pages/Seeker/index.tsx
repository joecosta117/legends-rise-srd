import "./index.scss";
import PublishedClassPage from "../../components/ClassHeader/PublishedClassPage";
import { seeker } from "../../content/classes/seeker";
export default function Seeker() {
  return <PublishedClassPage owner={seeker} />;
}
