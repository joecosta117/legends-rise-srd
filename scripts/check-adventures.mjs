import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

export async function checkAdventures(server) {
  const load = (file) => server.ssrLoadModule("/src/content/" + file);
  const { adventures } = await load("adventures/index.ts");
  assert.equal(new Set(adventures.map((a) => a.id)).size, adventures.length);
  for (const adventure of adventures) {
    assert.match(adventure.id, /^[a-z0-9-]+$/);
    assert.ok(adventure.level > 0 && adventure.party && adventure.duration);
  }
  const suncrest = adventures.find((a) => a.id === "shadows-beneath-suncrest");
  assert.equal(suncrest.title, "Shadows Beneath Suncrest");
  assert.equal(suncrest.level, 1);
  const { suncrestSections } = await load("adventures/suncrest/index.tsx");
  const { suncrestSetup, dragonHP, partySizes } = await load(
    "adventures/suncrest/encounters.ts",
  );
  const sections = suncrestSections(suncrestSetup(4));
  const { MemoryRouter } = await server.ssrLoadModule("react-router-dom");
  // Read the same signed modifier labels that replace icons on paper.
  const { PrintModifiers } = await server.ssrLoadModule(
    "/src/components/Modifier/printContext.ts",
  );
  const { pregeneratedHeroes } = await server.ssrLoadModule(
    "/src/character/pregeneratedHeroes.ts",
  );
  // Check the actual reading order and consequential choices without a prose snapshot.
  assert.deepEqual(
    sections.map((s) => s.id),
    [
      "introduction",
      "introduction-to-play",
      "adventure-begins",
      "scene-1",
      "scene-2",
      "scene-3",
      "scene-4",
      "scene-5",
      "epilogue",
    ],
  );
  const scenes = sections.map(({ content }) =>
    renderToStaticMarkup(
      createElement(
        MemoryRouter,
        null,
        createElement(PrintModifiers.Provider, { value: true }, content),
      ),
    ),
  );
  const html = scenes.join("");
  assert.equal(html.match(/class="read-aloud"/g).length, 14);
  assert.equal(html.match(/class="teaching"/g).length, 5);
  assert.equal(html.match(/<table\b/g).length, 4);
  assert.equal(html.match(/<figure\b/g).length, 2);
  const [intro, play, start, pit, jail, clan, rescue, lair, ending] =
    scenes.map((scene) => scene.replace(/<[^>]*>/g, " ").replace(/\s+/g, " "));
  assert.match(intro, /Preparation.*Digital play.*Paper play/);
  assert.match(
    play,
    /hero point.*15\+.*10–14.*\+1 Fortune adds 1d4.*\+1 Misfortune subtracts 1d4/,
  );
  assert.equal(html.match(/class="paper-modifier"/g).length, 8);
  assert.match(start, /Platinum Scales.*Tomas.*3 gold per hero/);
  assert.match(
    pit,
    /4 physical damage.*Deara.*Leave or oppose her.*Quick Heal/,
  );
  assert.match(
    jail,
    /omit the cultist.*add one guard per hero.*not count Deara/,
  );
  assert.match(jail, /Pack Tactics.*\+1 Fortune on attack rolls/);
  assert.match(
    clan,
    /Groop.*decline an escort.*no Fortune.*killed or driven away/,
  );
  assert.match(
    rescue,
    /positive countdown.*\+1 Fortune.*Reduce by 2.*Critical failure/,
  );
  assert.match(
    rescue,
    /Suggested Pacing.*3 remaining.*Free Tomas.*Advance two beats/,
  );
  assert.match(
    rescue,
    /Complications.*alerts Leeka.*escort Tomas.*retreat with Tomas/,
  );
  for (const hero of pregeneratedHeroes) assert.ok(rescue.includes(hero.name));
  assert.match(
    lair,
    /Heroes Torch starts lit.*Leeka Torch starts lit.*Dragon Torch starts unlit.*Tunnel → Throne → Back of Cavern/,
  );
  assert.match(lair, /ordinary darkness.*seized.*next turn ends/i);
  assert.match(
    lair,
    /attack rolls against it gain \+1 Fortune.*Cover imposes \+1 Misfortune/,
  );
  assert.match(lair, /uses any hostile ability, loses cover, or is spotted/);
  assert.match(
    ending,
    /Clan Fierceclaw.*future rival.*dragon alive.*not rescued.*3 gold.*level 2/,
  );

  const { monsters } = await load("bestiary/monsters/index.ts");
  const official = (anchor) =>
    monsters.find((m) => m.anchor === anchor).primary;
  const { jailedKobolds, guard, flameDrake, cultist, dragon } = await load(
    "adventures/suncrest/monsters.tsx",
  );
  const { deara } = await load("adventuringCompanions.tsx");
  const ally = sections
    .find((section) => section.id === "scene-1")
    .content.props.children.find((child) => child?.props?.name === deara.name);
  assert.equal(ally.props.actions, deara.actions);
  assert.equal(ally.props.maneuvers, deara.maneuvers);
  assert.deepEqual(ally.props.companion, {
    recoveries: 5,
    starting: { hp: 6, recoveries: 4 },
  });
  assert.match(
    pit,
    /adventuring companion.*can rally and benefit from healing abilities normally.*spent 1 recovery/,
  );
  assert.doesNotMatch(pit, /Dragon Spit|\(spear\)|8\/12|Shaken 6/i);
  assert.match(
    pit,
    /Tier 1 Support Companion Medium Humanoid .*HP 6\/10 \(5\) Guard 11 Spirit 11 PB \+2 Recoveries 4\/5 Melee: 3 physical/,
  );
  assert.match(
    pit,
    /Destructive Ray .*1 creature within 3 zones.*Attack vs Spirit : 2 unholy damage.*Critical: 1 ongoing unholy damage/,
  );
  assert.equal(jailedKobolds.traits.length, 4);
  assert.equal(guard.melee.amount, 4);
  assert.equal(flameDrake, official("flame-drake"));
  const priest = official("dark-priest");
  assert.equal(cultist.actions, priest.actions);
  assert.equal(cultist.maneuvers, priest.maneuvers);
  assert.equal(cultist.actions[0].damage, "2 unholy damage");
  for (const block of [jailedKobolds, flameDrake, guard, cultist]) {
    assert.ok(jail.includes(block.name));
    for (const group of [block.traits, block.actions, block.maneuvers]) {
      for (const item of group ?? []) assert.ok(jail.includes(item.name));
    }
  }
  const { shakenThreshold } = await server.ssrLoadModule(
    "/src/components/Monster/rules.ts",
  );
  assert.deepEqual(
    dragonHP.map(({ heroes, hp }) => [
      heroes.join("–"),
      hp,
      shakenThreshold(hp),
    ]),
    [
      ["3", 45, 22],
      ["4–5", 60, 30],
      ["6", 75, 37],
    ],
  );
  const young = official("young-umbral-dragon");
  const { bossMonster } = await load("bestiary/traits.tsx");
  assert.equal(young.threat, "Major");
  assert.equal(dragon.threat, "Boss");
  assert.equal(dragon.traits[0], bossMonster);
  assert.equal(dragon.reactions, young.reactions);
  assert.deepEqual(partySizes, [3, 4, 5, 6]);
  for (const [heroes, guards, hasCultist, hp] of [
    [3, 2, false, 45],
    [4, 2, true, 60],
    [5, 3, true, 60],
    [6, 4, true, 75],
  ]) {
    const setup = suncrestSetup(heroes);
    assert.equal(setup.guards, guards);
    assert.equal(setup.extraGuards, guards - 2);
    assert.equal(setup.cultist, hasCultist);
    assert.equal(setup.countdown, heroes);
    const scaled = suncrestSections(setup)
      .find((section) => section.id === "scene-5")
      .content.props.children.find(
        (child) => child?.props?.name === dragon.name,
      );
    assert.equal(scaled.props.hp, String(hp));
    const copied = scaled.props.tools.props.block;
    assert.equal(copied.traits[0], bossMonster);
    assert.deepEqual(copied, { ...dragon, hp });
  }
  assert.equal(
    lair.match(/\b(?:one|1) reaction (?:per|each|a) round\b/gi)?.length,
    1,
  );
  assert.equal(dragon.hp, 60);
  assert.equal(dragon.melee.amount, 6);
  assert.equal(dragon.actions[0].damage, "5 necrotic damage");
  assert.equal(dragon.maneuvers[0].duration, "End of the dragon's next turn");
  assert.match(
    dragon.maneuvers[0].effect,
    /Extinguish ordinary flames.*ordinary darkness.*illuminated normally/,
  );
  assert.equal(dragon.bossActions[1].duration, "Scene ends");
  assert.deepEqual(
    dragon.bossActions.map((a) => a.round),
    ["1", "3", "5"],
  );
  for (const key of ["actions", "maneuvers", "reactions"]) {
    const ability = dragon[key][0];
    const source = young[key].find((a) => a.id === ability.id);
    assert.ok(source && lair.includes(source.name));
    assert.equal(ability.target, source.target);
    assert.equal(ability.trigger, source.trigger);
  }
  assert.match(
    lair,
    /Frightening Roar.*Grasping Shadows.*Umbral Veil.*invisible.*next turn ends/,
  );
  console.log(
    "Suncrest sections, outcomes, rescue, encounters and shared definitions passed",
  );
}
