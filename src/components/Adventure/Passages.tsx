import type { ReactNode } from "react";
import { BookOpen, MessageCircle } from "lucide-react";

export function ReadAloud({ children }: { children: ReactNode }) {
  return (
    <div className="read-aloud">
      <strong className="passage-label">
        <MessageCircle size={18} aria-hidden /> Read Aloud or Paraphrase
      </strong>
      {children}
    </div>
  );
}

export function Teaching({ children }: { children: ReactNode }) {
  return (
    <aside className="teaching">
      <strong className="passage-label">
        <BookOpen size={18} aria-hidden /> Teaching the Game
      </strong>
      {children}
    </aside>
  );
}
