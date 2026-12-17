export function collectionId(name: string) {
  return name.toLowerCase().replace(/ /g, "-");
}
