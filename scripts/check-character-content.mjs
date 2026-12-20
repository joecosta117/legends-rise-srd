// Run from the repository root with node scripts/check-character-content.mjs.
// Use Vite's TSX and asset loaders without opening a browser or HTTP server.
import assert from "node:assert/strict";
import { createServer } from "vite";

const server = await createServer({
  server: { middlewareMode: true, ws: false, watch: null },
  ssr: {
    // Load the ESM router exports used by the published Link elements.
    noExternal: ["react-router-dom", "react-router"],
    resolve: { conditions: ["module", "import"] },
  },
  optimizeDeps: { noDiscovery: true },
});

try {
  const { loadAbilities } = await server.ssrLoadModule(
    "/src/character/abilities.tsx",
  );
  const { ancestries } = await server.ssrLoadModule(
    "/src/content/ancestries/index.ts",
  );
  const { themes } = await server.ssrLoadModule("/src/content/themes/index.ts");
  const ids = new Set();
  function unique(id) {
    assert.ok(!ids.has(id), "Duplicate official ID " + id);
    ids.add(id);
  }
  const grants = [];
  const selections = [];
  const expected = [];
  for (const owner of [...ancestries, ...themes]) {
    unique(owner.id);
    const features =
      owner.talents ??
      owner.traits.flatMap((trait) => [trait, ...(trait.choices ?? [])]);
    for (const feature of features) {
      unique(feature.id);
      assert.ok(feature.id.startsWith(owner.id + "."), feature.id);
      selections.push({
        id: "instance-" + selections.length,
        sourceId: owner.id,
        contentId: feature.id,
      });
      expected.push(feature.card ?? feature);
      grants.push(...(feature.spellGrants ?? []));
    }
  }
  assert.equal(selections.length, 123);
  const pending = loadAbilities(selections);
  assert.equal(loadAbilities(selections), pending);
  const resolved = await pending;
  assert.equal(resolved.length, expected.length);
  resolved.forEach((power, i) => {
    const feature = expected[i];
    assert.equal(power.name, feature.name);
    assert.equal(
      power.type,
      feature.actType === "Free" ? "Free Action" : feature.actType,
    );
    assert.equal(power.detail, undefined, "Talent tiers are not mana costs");
    if (feature.descriptor) {
      assert.equal(power.body.descriptor, feature.descriptor);
      assert.equal(power.encounter, feature.frequency === "Encounter");
    }
  });
  const spells = await loadAbilities(
    grants.map(({ contentId }, i) => ({
      id: "grant-" + i,
      sourceId: "ancestry",
      contentId,
    })),
  );
  assert.deepEqual(
    spells.map((spell, i) => [grants[i].soul, spell.name]),
    [
      ["air", "Lightning Bolt"],
      ["earth", "Stone Armor"],
      ["fire", "Fireball"],
      ["ice", "Frozen Prison"],
      ["water", "Crashing Wave"],
      [undefined, "Darkness"],
    ],
  );
  console.log(
    ids.size,
    "unique IDs,",
    resolved.length,
    "features and",
    spells.length,
    "spell grants resolved",
  );
} finally {
  await server.close();
}
