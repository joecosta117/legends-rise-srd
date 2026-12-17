async function initialize() {
  const [
    { createSearch },
    { default: entries },
    { default: classes },
    { default: options },
    { default: rules },
  ] = await Promise.all([
    import("./engine"),
    import("virtual:search-index"),
    import("virtual:search-classes"),
    import("virtual:search-options"),
    import("virtual:search-rules"),
  ]);
  return createSearch([...entries, ...classes, ...options, ...rules]);
}

let pending: ReturnType<typeof initialize> | undefined;

export function loadSearch() {
  return (pending ??= initialize().catch((error) => {
    pending = undefined;
    throw error;
  }));
}
