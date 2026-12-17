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
  const target = scope.target;
  return {
    path,
    target,
    open: target === path || target.startsWith(path + "/"),
  };
}
