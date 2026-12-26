import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import "./index.scss";

interface Props {
  title: string;
  confirmLabel?: string;
  disabled?: boolean;
  children: ReactNode;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function ConfirmationDialog({
  title,
  confirmLabel = "Confirm",
  disabled = false,
  children,
  onCancel,
  onConfirm,
}: Props) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const confirm = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    // Focusing the footer can skip the warnings in a tall confirmation.
    if (modal.scrollHeight > modal.clientHeight) {
      modal.focus({ preventScroll: true });
      modal.scrollTop = 0;
    } else cancel.current?.focus();
    return () => modal.close();
  }, []);

  return createPortal(
    <dialog
      ref={dialog}
      className="confirmation-dialog"
      aria-labelledby={id}
      aria-describedby={id + "-message"}
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      onKeyDown={(event) => {
        event.stopPropagation();
        if (event.key !== "Tab") return;
        const first =
            event.currentTarget.querySelector<HTMLElement>(
              'a[href], input:enabled, button:enabled, [tabindex="0"]',
            ) ?? cancel.current,
          last = disabled ? cancel.current : confirm.current;
        if (
          event.target === event.currentTarget ||
          event.target === (event.shiftKey ? first : last)
        ) {
          event.preventDefault();
          (event.shiftKey ? last : first)?.focus();
        }
      }}
    >
      <h2 id={id}>{title}</h2>
      <div id={id + "-message"}>{children}</div>
      <footer>
        <button
          type="button"
          className="button button--secondary"
          ref={cancel}
          onClick={onCancel}
        >
          Cancel
        </button>
        <button
          type="button"
          className="button button--primary"
          disabled={disabled}
          ref={confirm}
          onClick={onConfirm}
        >
          {confirmLabel}
        </button>
      </footer>
    </dialog>,
    document.body,
  );
}
