import { suncrest, suncrestSections } from "../../content/adventures/suncrest";
import { suncrestSetup } from "../../content/adventures/suncrest/encounters";
import PrintableAdventure from "./PrintableAdventure";

const sections = suncrestSections(suncrestSetup("print"));

export default function PrintSuncrest() {
  return <PrintableAdventure adventure={suncrest} sections={sections} />;
}
