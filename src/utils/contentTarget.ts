import { createContext, useContext } from "react";
import { contentId } from "./contentId";

export const ContentScope = createContext<{
  path: string;
  target: string;
} | null>(null);

export function useContentTarget(name?: string) {
  const scope = useContext(ContentScope);
  if (!scope || !name) return;
  const path = contentId(scope.path, name);
  return contentDestination(path, scope.target);
}

export function contentDestination(path: string, target: string) {
  return {
    path,
    target,
    open: target === path || target.startsWith(path + "/"),
  };
}
