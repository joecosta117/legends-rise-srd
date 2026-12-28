import { BookOpen, Clock, Shield, Users } from "lucide-react";
import type { Adventure } from "../../content/adventures";
import "./index.scss";

export function AdventureFacts({ adventure }: { adventure: Adventure }) {
  return (
    <ul className="adventure-facts">
      <li>
        <BookOpen size={19} aria-hidden />
        {adventure.designation}
      </li>
      <li>
        <Shield size={17} aria-hidden />
        Level {adventure.level}
      </li>
      <li>
        <Users size={17} aria-hidden />
        {adventure.party}
      </li>
      <li>
        <Clock size={17} aria-hidden />
        {adventure.duration}
      </li>
    </ul>
  );
}
