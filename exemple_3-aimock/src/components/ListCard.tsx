import type { ListItem } from "../agent/types";

interface ListCardProps {
  items: ListItem[];
}

export function ListCard({ items }: ListCardProps) {
  return (
    <div className="list-card card">
      {items.map((item) => (
        <div key={item.id} className="list-item">
          <h4>{item.title}</h4>
          <p className="list-subtitle">{item.subtitle}</p>
          <p className="list-description">{item.description}</p>
        </div>
      ))}
    </div>
  );
}
