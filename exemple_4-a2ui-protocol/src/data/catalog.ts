export interface Product {
  sku: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  description: string;
}

export const CATALOG: Product[] = [
  {
    sku: 'hp-101',
    name: 'Casque Focus Pro',
    category: 'casque',
    price: 149,
    stock: 42,
    description: 'Casque ferme avec micro, adapte au teletravail quotidien.',
  },
  {
    sku: 'hp-102',
    name: 'Casque Silence Max',
    category: 'casque',
    price: 219,
    stock: 18,
    description: 'Reduction de bruit active et confort longue duree.',
  },
  {
    sku: 'hp-103',
    name: 'Ecouteurs Call Lite',
    category: 'ecouteurs',
    price: 79,
    stock: 65,
    description: 'Format leger pour les appels rapides et la mobilite.',
  },
  {
    sku: 'hp-104',
    name: 'Casque Studio Pro',
    category: 'casque',
    price: 349,
    stock: 8,
    description: 'Qualite studio avec micro boom detachable.',
  },
  {
    sku: 'kb-201',
    name: 'Clavier Mechanique RGB',
    category: 'clavier',
    price: 129,
    stock: 35,
    description: 'Switches bleus, touches macro et retroeclairage RGB.',
  },
];
