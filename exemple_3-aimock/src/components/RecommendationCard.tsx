import type { Recommendation } from "../agent/types";

interface RecommendationCardProps {
  recommendation: Recommendation;
}

export function RecommendationCard({ recommendation }: RecommendationCardProps) {
  return (
    <div className="recommendation-card card">
      <div>
        <p className="card-label">Plan conseille</p>
        <h3>{recommendation.title}</h3>
        <p>{recommendation.description}</p>
      </div>
      <ul className="features-list">
        {recommendation.features.map((feature) => (
          <li key={feature}>{feature}</li>
        ))}
      </ul>
      <div className="recommendation-footer">
        <span className="price">{recommendation.price} EUR/mois</span>
        <button className="cta-button">{recommendation.cta}</button>
      </div>
    </div>
  );
}
