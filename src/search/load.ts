async function initialize() {
  const [{ createSearch }, { default: entries }, { default: classes }] =
    await Promise.all([
      import("./engine"),
      import("virtual:search-index"),
      import("virtual:search-classes"),
    ]);
  return createSearch([...entries, ...classes]);
}

let pending: ReturnType<typeof initialize> | undefined;

export function loadSearch() {
  return (pending ??= initialize().catch((error) => {
    pending = undefined;
    throw error;
  }));
}
