import type { ReactNode } from "react";
import { contentId } from "../../utils/contentId";

export function EquipmentRow({
  name,
  children,
}: {
  name: string;
  children: ReactNode;
}) {
  return (
    <tr id={contentId("item", name)}>
      <td>{name}</td>
      {children}
    </tr>
  );
}
