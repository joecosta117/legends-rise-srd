import type { HeroDraft } from "../drafts";

export function makeDraft(overrides: Partial<HeroDraft> = {}): HeroDraft {
  return {
    version: 1,
    id: "11111111-1111-4111-8111-111111111111",
    name: "Test Hero",
    level: 1,
    notes: {},
    sources: [],
    overrides: {},
    state: {
      hp: 0,
      temporaryHP: 0,
      recoveries: 0,
      heroPoints: 0,
      extras: {},
      gold: 0,
      aligned: [],
      backstory: "",
      campaignNotes: "",
      miscellaneousGear: "",
      expended: [],
    },
    ...overrides,
  };
}

export const heroKey = (id: string) => `legends-rise:hero:${id}`;
