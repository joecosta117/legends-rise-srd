import { useLayoutEffect, useRef, useState } from "react";
import { drawCrop, type PortraitCrop } from "../../character/portraitUpload";
import ConfirmationDialog from "../../components/ConfirmationDialog";
import "./adjustPortrait.scss";

function frame(source: ImageBitmap, x: number, y: number, size: number) {
  return {
    x: Math.max(0, Math.min(x, source.width - size)),
    y: Math.max(0, Math.min(y, source.height - size)),
    size,
  };
}

export default function AdjustPortrait({
  source,
  cancel,
  confirm,
  fail,
}: {
  source: ImageBitmap;
  cancel: () => void;
  confirm: (square: HTMLCanvasElement) => void;
  fail: () => void;
}) {
  const preview = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    start: PortraitCrop;
  } | null>(null);
  const side = Math.min(source.width, source.height);
  const [zoom, setZoom] = useState(100);
  const [crop, setCrop] = useState(() =>
    frame(source, (source.width - side) / 2, (source.height - side) / 2, side),
  );

  useLayoutEffect(() => {
    try {
      drawCrop(preview.current!, source, crop);
    } catch {
      fail();
    }
  }, [source, crop, fail]);

  function magnify(percent: number) {
    const size = Math.max(1, (side * 100) / percent);
    const offset = (crop.size - size) / 2;
    setCrop(frame(source, crop.x + offset, crop.y + offset, size));
    setZoom(percent);
  }

  return (
    <ConfirmationDialog
      title="Adjust Portrait"
      confirmLabel="Use Portrait"
      onCancel={cancel}
      onConfirm={() => {
        const square = document.createElement("canvas");
        try {
          drawCrop(square, source, crop);
        } catch {
          fail();
          return;
        }
        confirm(square);
      }}
    >
      <div className="portrait-crop">
        Drag and zoom to frame your portrait.
        <div className="crop-frame">
          <canvas
            ref={preview}
            tabIndex={0}
            role="group"
            aria-label="Portrait position"
            aria-describedby="crop-keys"
            onPointerDown={(event) => {
              if (!event.isPrimary || event.button !== 0) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              drag.current = {
                id: event.pointerId,
                x: event.clientX,
                y: event.clientY,
                start: crop,
              };
            }}
            onLostPointerCapture={() => {
              drag.current = null;
            }}
            onPointerMove={(event) => {
              if (drag.current?.id !== event.pointerId) return;
              const { x, y, start } = drag.current;
              const scale =
                start.size / event.currentTarget.getBoundingClientRect().width;
              setCrop(
                frame(
                  source,
                  start.x - (event.clientX - x) * scale,
                  start.y - (event.clientY - y) * scale,
                  start.size,
                ),
              );
            }}
            onKeyDown={(event) => {
              const dx =
                Number(event.key === "ArrowRight") -
                Number(event.key === "ArrowLeft");
              const dy =
                Number(event.key === "ArrowDown") -
                Number(event.key === "ArrowUp");
              if (!dx && !dy) return;
              event.preventDefault();
              const step = crop.size / (event.shiftKey ? 5 : 20);
              setCrop(
                frame(
                  source,
                  crop.x - dx * step,
                  crop.y - dy * step,
                  crop.size,
                ),
              );
            }}
          />
        </div>
        <small id="crop-keys">Use arrow keys to move the artwork.</small>
        <label>
          Zoom
          <input
            type="range"
            min="100"
            max="400"
            step="1"
            value={zoom}
            aria-label="Zoom"
            aria-valuetext={zoom + "%"}
            onChange={(event) => magnify(event.currentTarget.valueAsNumber)}
          />
          <span>{zoom}%</span>
        </label>
      </div>
    </ConfirmationDialog>
  );
}
