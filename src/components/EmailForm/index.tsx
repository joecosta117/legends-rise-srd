import { CircleAlert, CircleCheck, LoaderCircle } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import "./index.scss";

const fields = [
  { name: "name", label: "Name", maxLength: 100 },
  { name: "email", label: "Email", maxLength: 254 },
  { name: "message", label: "Message", maxLength: 5000 },
] as const;

type Errors = Partial<Record<(typeof fields)[number]["name"], string>>;
type Status = "idle" | "sending" | "success" | "failure";

function EmailForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const pending = useRef<AbortController | null>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const sending = status === "sending";

  useEffect(() => () => pending.current?.abort(), []);

  useEffect(() => {
    if (status !== "success" && status !== "failure") return;
    // Don't take focus back if the visitor has moved away while waiting.
    const active = document.activeElement;
    if (
      active === document.body ||
      feedback.current?.closest("form")?.contains(active)
    ) {
      feedback.current?.focus();
    }
  }, [status]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending.current) return;

    const form = event.currentTarget;
    const body = new URLSearchParams();
    new FormData(form).forEach((value, key) => body.set(key, String(value)));

    const issues: Errors = {};
    for (const { name, label, maxLength } of fields) {
      const value = body.get(name)?.trim() ?? "";
      body.set(name, value);
      if (!value) {
        issues[name] = `Enter your ${label.toLowerCase()}.`;
      } else if (value.length > maxLength) {
        issues[name] = `Use ${maxLength} characters or fewer.`;
      } else if (
        name === "email" &&
        (form.querySelector('input[type="email"]:invalid') ||
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
      ) {
        issues.email = "Enter a valid email address.";
      }
    }
    setErrors(issues);
    const firstError = Object.keys(issues)[0];
    if (firstError) {
      setStatus("idle");
      form.querySelector<HTMLElement>(`#${firstError}`)?.focus();
      return;
    }

    const controller = new AbortController();
    pending.current = controller;
    setStatus("sending");
    const timeout = window.setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch("/", {
        method: "POST",
        mode: "same-origin",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
        signal: controller.signal,
      });
      // Netlify can return an HTML thank-you page. Our SPA shell is a fallback.
      if (
        !response.ok ||
        /\bid\s*=\s*["'](?:portal-)?root["']/i.test(await response.text())
      ) {
        setStatus("failure");
        return;
      }
      form.reset();
      setStatus("success");
    } catch {
      setStatus("failure");
    } finally {
      window.clearTimeout(timeout);
      pending.current = null;
    }
  };

  return (
    <form
      className="email-form"
      name="contact"
      method="post"
      noValidate
      onSubmit={handleSubmit}
    >
      <input type="hidden" name="form-name" value="contact" />
      <input
        type="text"
        name="bot-field"
        hidden
        tabIndex={-1}
        autoComplete="off"
      />
      {fields.map(({ name, label, maxLength }) => {
        const props = {
          className: "field-control",
          name,
          id: name,
          required: true,
          maxLength,
          readOnly: sending,
          "aria-invalid": !!errors[name],
          "aria-describedby": errors[name] ? `${name}-error` : undefined,
          onChange: () => {
            if (errors[name]) setErrors({ ...errors, [name]: undefined });
            if (!sending) setStatus("idle");
          },
        };
        return (
          <div className="email-form__field" key={name}>
            <label className="field-label" htmlFor={name}>
              {label}:
            </label>
            {name === "message" ? (
              <textarea {...props} />
            ) : (
              <input
                {...props}
                type={name === "email" ? "email" : "text"}
                autoComplete={name}
              />
            )}
            {errors[name] && (
              <span className="email-form__error" id={`${name}-error`}>
                {errors[name]}
              </span>
            )}
          </div>
        );
      })}
      <div>
        <button
          type="submit"
          className="button button--primary"
          disabled={sending}
        >
          {sending && (
            <LoaderCircle
              className="email-form__spinner"
              size={18}
              aria-hidden
            />
          )}
          {sending ? "Sending…" : "Send Message"}
        </button>
        <div role="status" aria-atomic="true" tabIndex={-1} ref={feedback}>
          {sending && (
            <span className="email-form__announcement">Sending…</span>
          )}
          {status === "success" && (
            <div className="email-form__notice">
              <CircleCheck size={20} aria-hidden />
              <div>
                <strong>Message sent!</strong>
                Thanks for reaching out! Your message has been submitted.
              </div>
            </div>
          )}
          {status === "failure" && (
            <div className="email-form__notice email-form__notice--failure">
              <CircleAlert size={20} aria-hidden />
              <div>
                <strong>Unable to send your message.</strong>
                Something went wrong. Please try again. Your message has not
                been cleared.
              </div>
            </div>
          )}
        </div>
      </div>
    </form>
  );
}

export default EmailForm;
