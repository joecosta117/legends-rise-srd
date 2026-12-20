import "./index.scss";
import PublishedClassPage from "../../components/ClassHeader/PublishedClassPage";
import { swordmage } from "../../content/classes/swordmage";
export default function Swordmage() {
  return <PublishedClassPage owner={swordmage} />;
}
