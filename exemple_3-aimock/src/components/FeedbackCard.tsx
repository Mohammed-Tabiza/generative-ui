import type { Feedback } from "../agent/types";

interface FeedbackCardProps {
  feedback: Feedback;
}

export function FeedbackCard({ feedback }: FeedbackCardProps) {
  return (
    <div className="feedback-card card">
      <h3>{feedback.title}</h3>
      <p>{feedback.description}</p>
      <form className="feedback-form" onSubmit={(event) => event.preventDefault()}>
        {feedback.fields.map((field) => (
          <div key={field.name} className="form-group">
            <label htmlFor={field.name}>{field.label}</label>
            {field.type === "rating" && (
              <div className="rating-input">
                {[1, 2, 3, 4, 5].map((rate) => (
                  <button key={rate} type="button" aria-label={`${rate} etoiles`}>
                    &starf;
                  </button>
                ))}
              </div>
            )}
            {field.type === "textarea" && (
              <textarea id={field.name} placeholder={field.label} rows={4} />
            )}
            {field.type === "email" && (
              <input id={field.name} type="email" placeholder={field.label} />
            )}
          </div>
        ))}
        <button type="submit" className="submit-button">
          Envoyer
        </button>
      </form>
    </div>
  );
}
