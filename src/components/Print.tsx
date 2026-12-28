export function PrintButton() {
  return (
    <button className="button button--primary" onClick={() => window.print()}>
      Print / Save as PDF
    </button>
  );
}
// Encode as a CSS string so a user-authored name cannot change the page rules.
export function PageFooter({ name }: { name: string }) {
  const label = Array.from(
    name,
    (char) => "\\" + char.codePointAt(0)?.toString(16) + " ",
  ).join("");
  return (
    <style>{`@page {
    @bottom-left { content: "${label}"; font: bold 9pt Georgia,serif; color: #333; }
    @bottom-right { content: "Legends Rise    /    " counter(page) " of " counter(pages); font: 9pt Arial,sans-serif; color: #333; }
  }`}</style>
  );
}
