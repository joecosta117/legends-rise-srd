import { useState } from "react";
const preference = "legends-rise:print-columns";
export function useColumns() {
  const [columns, setColumns] = useState(() => {
    try {
      return localStorage.getItem(preference) === "1" ? 1 : 2;
    } catch {
      return 2;
    }
  });
  function select(value: number) {
    setColumns(value);
    try {
      localStorage.setItem(preference, String(value));
    } catch {
      /* The selection still works for this tab without storage. */
    }
  }
  return [columns, select] as const;
}
