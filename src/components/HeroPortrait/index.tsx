import { UserRound } from "lucide-react";
import { useMemo, useState } from "react";
import { portraitUrl } from "../../character/portrait";
import "./index.scss";

export default function HeroPortrait({
  value,
  sheetId,
  shareId,
  preview = false,
}: {
  value?: string;
  sheetId?: string;
  shareId?: string;
  preview?: boolean;
}) {
  const src = useMemo(
    () =>
      value?.startsWith("art:")
        ? portraitUrl(value, { sheetId, shareId })
        : undefined,
    [value, sheetId, shareId],
  );
  const [failed, setFailed] = useState<string>();
  if (src && src !== failed)
    return (
      <img
        className="portrait"
        src={src}
        alt={preview ? "Portrait preview" : ""}
        onError={() => setFailed(src)}
      />
    );
  return (
    <>
      <UserRound className="portrait" aria-hidden />
      {preview && src && (
        <small role="status">Portrait couldn’t be displayed.</small>
      )}
    </>
  );
}
