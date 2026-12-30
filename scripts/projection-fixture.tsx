import { Link } from "react-router-dom";
import { AttackText } from "../src/components/AbilityCard/AttackText";
import { OrdinaryGrant } from "../src/components/ClassHeader/OrdinaryGrant";
import Modifier from "../src/components/Modifier";

// Synthetic authored body shared by the source reader and the React consumers.
export const body = (
  <>
    <p>
      Before the roll, choose{" "}
      <OrdinaryGrant limited={1}>
        <strong>two options</strong>
      </OrdinaryGrant>
      .
    </p>
    <AttackText>
      <p>
        Test <em>Spirit</em> with <Modifier type="f" count="2" />.
      </p>
      <ul>
        <li>
          Apply <Link to="/conditions#hindered">hindered</Link>.
        </li>
        <li>Move one zone.</li>
      </ul>
    </AttackText>
    <ol>
      <li>Resolve movement.</li>
      <li>End the effect.</li>
    </ol>
  </>
);
