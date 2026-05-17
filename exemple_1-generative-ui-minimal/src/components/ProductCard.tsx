import type { Product } from "../agent/types";

type ProductCardProps = {
  product: Product;
};

// Carte visuelle utilisee quand l'agent repond avec une recommandation produit.
export function ProductCard({ product }: ProductCardProps) {
  return (
    <article className="product-card">
      <div>
        <p className="card-label">Produit recommande</p>
        <h2>{product.name}</h2>
        <p>{product.description}</p>
      </div>

      <div className="product-footer">
        <span>{product.price} EUR / mois</span>
        <button type="button">Selectionner</button>
      </div>
    </article>
  );
}
