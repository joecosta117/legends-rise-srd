import "./index.scss";
import PublishedClassPage from "../../components/ClassHeader/PublishedClassPage";
import { warrior } from "../../content/classes/warrior";
export default function Warrior() {
  return <PublishedClassPage owner={warrior} />;
}
