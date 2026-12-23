import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import "./index.scss";

interface Props {
  title: string;
  children: ReactNode;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function ConfirmationDialog({
  title,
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
            event.currentTarget.querySelector<HTMLAnchorElement>("a[href]") ??
            cancel.current,
          last = confirm.current;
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
          ref={confirm}
          onClick={onConfirm}
        >
          Confirm
        </button>
      </footer>
    </dialog>,
    document.body,
  );
}
