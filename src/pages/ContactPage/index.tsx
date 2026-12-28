import "./index.scss";
import EmailForm from "../../components/EmailForm";

function ContactPage() {
  return (
    <div className="contact">
      <div className="contact-content">
        <h1>Contact</h1>
        <p>
          Have a question, found a bug, or have feedback about Legends Rise? I'd
          love to hear from you.
        </p>
        <EmailForm />
      </div>
    </div>
  );
}

export default ContactPage;
