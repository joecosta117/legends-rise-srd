import "./index.scss";
import PublishedClassPage from "../../components/ClassHeader/PublishedClassPage";
import { druid } from "../../content/classes/druid";
export default function Druid() {
  return <PublishedClassPage owner={druid} />;
}
