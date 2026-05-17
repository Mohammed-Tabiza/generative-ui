from __future__ import annotations

import unicodedata
from typing import Any


CATALOG: list[dict[str, Any]] = [
    {
        "sku": "hp-101",
        "name": "Casque Focus Pro",
        "category": "casque",
        "price": 149,
        "stock": 42,
        "description": "Casque ferme avec micro, adapte au teletravail quotidien.",
    },
    {
        "sku": "hp-102",
        "name": "Casque Silence Max",
        "category": "casque",
        "price": 219,
        "stock": 18,
        "description": "Reduction de bruit active et confort longue duree.",
    },
    {
        "sku": "hp-103",
        "name": "Ecouteurs Call Lite",
        "category": "ecouteurs",
        "price": 79,
        "stock": 65,
        "description": "Format leger pour les appels rapides et la mobilite.",
    },
    {
        "sku": "hp-104",
        "name": "Casque Studio Pro",
        "category": "casque",
        "price": 349,
        "stock": 8,
        "description": "Qualite studio avec micro boom detachable.",
    },
]


def build_agent_result(user_text: str) -> dict[str, Any]:
    prompt = normalize(user_text)
    products = select_products(prompt)

    if wants_quote(prompt):
        intent = "quote.generate"
        a2ui_messages = quote_surface(products)
        text = f"J ai prepare un devis A2UI pour {len(products)} produit(s)."
    elif wants_table(prompt) or wants_multiple(prompt):
        intent = "catalog.list"
        a2ui_messages = catalog_surface(products, as_table=wants_table(prompt))
        text = f"J ai genere une surface A2UI avec {len(products)} produit(s)."
    else:
        intent = "product.detail"
        a2ui_messages = product_surface(products[0])
        text = f"J ai genere une fiche A2UI pour {products[0]['sku']}."

    return {
        "intent": intent,
        "text": text,
        "products": products,
        "a2uiMessages": a2ui_messages,
    }


def product_surface(product: dict[str, Any]) -> list[dict[str, Any]]:
    surface_id = "purchase_surface"
    return [
        create_surface(surface_id),
        update_components(
            surface_id,
            [
                column("root", ["title", "product_card"]),
                text("title", "Produit rendu via A2UI", "h2"),
                card("product_card", ["product_name", "price", "stock", "description", "action"]),
                text("product_name", f"{product['name']} ({product['sku']})", "h3"),
                metric("price", "Prix", format_currency(product["price"])),
                metric("stock", "Stock", f"{product['stock']} unites"),
                text("description", product["description"], "body"),
                button("action", "Demander un devis", f"quote:{product['sku']}", "primary"),
            ],
        ),
    ]


def catalog_surface(products: list[dict[str, Any]], as_table: bool) -> list[dict[str, Any]]:
    surface_id = "purchase_surface"
    total = sum(float(product["price"]) for product in products)
    children = ["title", "metrics", "table" if as_table else "cards"]
    components = [
        column("root", children),
        text("title", "Selection catalogue A2UI", "h2"),
        row("metrics", ["count", "total"]),
        metric("count", "Produits", str(len(products))),
        metric("total", "Somme", format_currency(total)),
    ]

    if as_table:
        components.append(
            table(
                "table",
                [
                    {"key": "sku", "label": "SKU"},
                    {"key": "name", "label": "Produit"},
                    {"key": "price", "label": "Prix"},
                    {"key": "stock", "label": "Stock"},
                ],
                [
                    {
                        "sku": product["sku"],
                        "name": product["name"],
                        "price": format_currency(product["price"]),
                        "stock": product["stock"],
                    }
                    for product in products
                ],
            )
        )
    else:
        card_ids = [f"card_{product['sku'].replace('-', '_')}" for product in products]
        components.append(column("cards", card_ids))
        for product, card_id in zip(products, card_ids, strict=True):
            components.extend(
                [
                    card(card_id, [f"name_{card_id}", f"price_{card_id}", f"desc_{card_id}"]),
                    text(f"name_{card_id}", f"{product['name']} ({product['sku']})", "h3"),
                    metric(f"price_{card_id}", "Prix", format_currency(product["price"])),
                    text(f"desc_{card_id}", product["description"], "body"),
                ]
            )

    return [create_surface(surface_id), update_components(surface_id, components)]


def quote_surface(products: list[dict[str, Any]]) -> list[dict[str, Any]]:
    surface_id = "purchase_surface"
    subtotal = sum(float(product["price"]) for product in products)
    vat = subtotal * 0.2
    total = subtotal + vat
    return [
        create_surface(surface_id),
        update_components(
            surface_id,
            [
                column("root", ["title", "quote_card", "actions"]),
                text("title", "Devis A2UI", "h2"),
                card("quote_card", ["quote_id", "lines", "subtotal", "vat", "total"], tone="success"),
                text("quote_id", "DEV-A2UI-005", "caption"),
                table(
                    "lines",
                    [
                        {"key": "name", "label": "Produit"},
                        {"key": "quantity", "label": "Qt."},
                        {"key": "amount", "label": "Montant"},
                    ],
                    [
                        {
                            "name": product["name"],
                            "quantity": 1,
                            "amount": format_currency(product["price"]),
                        }
                        for product in products
                    ],
                ),
                metric("subtotal", "Sous-total", format_currency(subtotal)),
                metric("vat", "TVA", format_currency(vat)),
                metric("total", "Total TTC", format_currency(total)),
                row("actions", ["approve", "revise"]),
                button("approve", "Valider", "quote:approve", "primary"),
                button("revise", "Modifier", "quote:revise", "secondary"),
            ],
        ),
        update_data_model(surface_id, {"approvalStatus": "pending_approval", "quoteTotal": total}),
    ]


def create_surface(surface_id: str) -> dict[str, Any]:
    return {
        "version": "v0.9",
        "createSurface": {
            "surfaceId": surface_id,
            "catalogId": "https://a2ui.org/specification/v0_9/basic_catalog.json",
            "rootComponentId": "root",
        },
    }


def update_components(surface_id: str, components: list[dict[str, Any]]) -> dict[str, Any]:
    return {
        "version": "v0.9",
        "updateComponents": {
            "surfaceId": surface_id,
            "components": components,
        },
    }


def update_data_model(surface_id: str, data: dict[str, Any]) -> dict[str, Any]:
    return {
        "version": "v0.9",
        "updateDataModel": {
            "surfaceId": surface_id,
            "data": data,
        },
    }


def column(component_id: str, children: list[str]) -> dict[str, Any]:
    return {
        "id": component_id,
        "component": "Column",
        "children": {"explicitList": children},
    }


def row(component_id: str, children: list[str]) -> dict[str, Any]:
    return {
        "id": component_id,
        "component": "Row",
        "children": {"explicitList": children},
    }


def card(component_id: str, children: list[str], tone: str = "neutral") -> dict[str, Any]:
    return {
        "id": component_id,
        "component": "Card",
        "tone": tone,
        "children": {"explicitList": children},
    }


def text(component_id: str, value: str, variant: str) -> dict[str, Any]:
    return {
        "id": component_id,
        "component": "Text",
        "text": value,
        "variant": variant,
    }


def metric(component_id: str, label: str, value: str) -> dict[str, Any]:
    return {
        "id": component_id,
        "component": "Metric",
        "label": label,
        "value": value,
    }


def table(component_id: str, columns: list[dict[str, str]], rows: list[dict[str, Any]]) -> dict[str, Any]:
    return {
        "id": component_id,
        "component": "Table",
        "columns": columns,
        "rows": rows,
    }


def button(component_id: str, label: str, action: str, tone: str) -> dict[str, Any]:
    return {
        "id": component_id,
        "component": "Button",
        "label": label,
        "action": action,
        "tone": tone,
    }


def select_products(prompt: str) -> list[dict[str, Any]]:
    sku_matches = [product for product in CATALOG if product["sku"] in prompt]
    if sku_matches:
        return sku_matches

    if "ecouteur" in prompt:
        return [product for product in CATALOG if product["category"] == "ecouteurs"]

    if "casque" in prompt:
        matches = [product for product in CATALOG if product["category"] == "casque"]
        return matches if wants_multiple(prompt) else matches[:1]

    return CATALOG if wants_multiple(prompt) else CATALOG[:1]


def wants_multiple(prompt: str) -> bool:
    return any(word in prompt for word in ["tous", "toutes", "liste", "catalogue", "compare", "tableau"])


def wants_table(prompt: str) -> bool:
    return "tableau" in prompt or "compare" in prompt


def wants_quote(prompt: str) -> bool:
    return "devis" in prompt or "commande" in prompt


def normalize(text_value: str) -> str:
    normalized = unicodedata.normalize("NFD", text_value.lower())
    normalized = "".join(char for char in normalized if unicodedata.category(char) != "Mn")
    return (
        normalized.replace("caques", "casques")
        .replace("casques", "casque")
        .replace("ecouteurs", "ecouteur")
    )


def format_currency(value: float | int) -> str:
    return f"{float(value):,.0f} EUR".replace(",", " ")
