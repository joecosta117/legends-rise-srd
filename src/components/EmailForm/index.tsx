import { useState, type FormEvent } from "react";
import "./index.scss";

function EmailForm() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const formData = {
      name,
      email,
      message,
    };

    try {
      const response = await fetch(
        "https://legends-rise-backend.onrender.com/send-email",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        },
      );

      if (response.ok) {
        alert("Message sent successfully!");
      } else {
        alert("Something went wrong. Please try again later.");
      }
    } catch (error) {
      console.error("Error sending email:", error);
      alert("Something went wrong. Please try again later.");
    }
  };

  return (
    <form className="email-form" onSubmit={handleSubmit}>
      <div className="email-form__field">
        <label className="field-label" htmlFor="name">
          Name:
        </label>
        <input
          className="field-control"
          type="text"
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>
      <div className="email-form__field">
        <label className="field-label" htmlFor="email">
          Email:
        </label>
        <input
          className="field-control"
          type="email"
          id="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      <div className="email-form__field">
        <label className="field-label" htmlFor="message">
          Message:
        </label>
        <textarea
          className="field-control"
          id="message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
        />
      </div>
      <button type="submit" className="button button--primary">
        Send Email
      </button>
    </form>
  );
}

export default EmailForm;
