import "./index.scss";
import PublishedClassPage from "../../components/ClassHeader/PublishedClassPage";
import { summoner } from "../../content/classes/summoner";
export default function Summoner() {
  return <PublishedClassPage owner={summoner} />;
}
