import { Product } from '../types';

interface CatalogSurfaceProps {
  products: Product[];
  totalAmount?: number | null;
}

export function CatalogSurface({ products, totalAmount }: CatalogSurfaceProps) {
  return (
    <div className="catalog-surface">
      <h3>Produits disponibles</h3>
      {totalAmount !== null && totalAmount !== undefined && (
        <section className="catalog-total">
          <div>
            <span>Total catalogue</span>
            <p>{products.length} produit{products.length > 1 ? 's' : ''} selectionne{products.length > 1 ? 's' : ''}</p>
          </div>
          <strong>{totalAmount} EUR</strong>
        </section>
      )}
      <div className="product-grid">
        {products.map((product) => (
          <div key={product.sku} className="product-card">
            <h4>{product.name}</h4>
            <p className="product-sku">SKU: {product.sku}</p>
            <p className="product-price">{product.price} EUR</p>
            <p className="product-desc">{product.description}</p>
            <p className="product-stock">Stock: {product.stock}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
