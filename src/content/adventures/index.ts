// Only spoiler-free fields belong in the library and global search.
export type Adventure = {
  id: string;
  title: string;
  designation: string;
  level: number;
  party: string;
  duration: string;
  description: string;
};

export const adventures = [
  {
    id: "shadows-beneath-suncrest",
    title: "Shadows Beneath Suncrest",
    designation: "Introductory Adventure",
    level: 1,
    party: "3–6 heroes",
    duration: "Approximately 2–3 hours",
    description:
      "A child has disappeared from the remote village of Suncrest. Seeking to prove themselves worthy of joining the Platinum Scales, a band of aspiring heroes ventures into the nearby hills, where a sinister threat lurks beneath the surface.",
  },
] as const satisfies readonly Adventure[];
