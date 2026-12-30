import { ContentScope } from "../../utils/contentTarget";
import { useCollectionTarget } from "../../utils/useCollectionTarget";
import SegmentedTabs from "../../components/Navigation/SegmentedTabs";
import "./index.scss";
import { Fragment, useState } from "react";
import { TalentAccordion } from "../../components/Accordion/TalentAccordion";
import { useLocation } from "react-router-dom";
import CopyAbility from "../../components/AbilityCard/CopyAbility";
import { themes } from "../../content/themes";

function ThemeTalents() {
  const { key } = useLocation();
  const target = useCollectionTarget();
  return <Themes key={key + target} target={target} />;
}

function Themes({ target }: { target: string }) {
  const [selected, select] = useState(target.split("/")[0]);
  const theme = themes.find((t) => t.anchor === selected);
  return (
    <div className="theme-talents">
      <div className="theme-talents-content">
        <SegmentedTabs
          label="Talent theme"
          options={[
            {
              label: "Overview",
              selected: !theme,
              onSelect: () => select("overview"),
            },
            ...themes.map((t) => ({
              label: t.name,
              selected: theme === t,
              onSelect: () => select(t.anchor),
            })),
          ]}
        />
        <ContentScope.Provider
          value={{ path: theme?.anchor ?? "overview", target }}
        >
          {!theme ? (
            <div>
              <h1 id="overview/rules">Themes</h1>
              <p>
                Each class is categorized by Themes, which determines what theme
                talents you can choose at later levels. There are five themes:
              </p>
              <ul>
                {themes.map((t) => (
                  <li key={t.id}>
                    <span>
                      <b>{t.name}:</b> {t.summary}
                    </span>
                  </li>
                ))}
              </ul>
              <p>
                At 2nd, 4th, 6th, and 9th level, choose a theme talent from your
                class’s theme. You can only pick a theme talent of your tier or
                lower.
              </p>
            </div>
          ) : (
            <div>
              <h1 id={theme.anchor + "/overview"}>{`${theme.name} Theme`}</h1>
              <p>{theme.description}</p>
              {[1, 2, 3].map((tier) => (
                <Fragment key={tier}>
                  <h2>{`Tier ${tier} Theme Talents`}</h2>
                  {theme.talents
                    .filter((t) => t.tier === tier)
                    .map((talent) => (
                      <TalentAccordion key={talent.id} title={talent.name}>
                        {talent.body}
                        <CopyAbility
                          name={talent.name}
                          actType={
                            "actType" in talent ? talent.actType : undefined
                          }
                          card={{ descriptor: "", effect: talent.body }}
                        />
                      </TalentAccordion>
                    ))}
                </Fragment>
              ))}
            </div>
          )}
        </ContentScope.Provider>
      </div>
    </div>
  );
}

export default ThemeTalents;
