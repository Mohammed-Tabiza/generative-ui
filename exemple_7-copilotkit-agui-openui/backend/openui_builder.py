from __future__ import annotations

import json
import unicodedata
from typing import Any


def build_openui_result(user_text: str, products: list[dict[str, Any]], quote: dict[str, Any] | None) -> dict[str, Any]:
    prompt = normalize(user_text)

    if "openui" in prompt:
        return {
            "intent": "openui.explain",
            "openui": lines(
                [
                    'root = InfoPanel("OpenUI + AG-UI", "AG-UI transporte le run agentique. OpenUI Lang transporte la surface a rendre.", [metric])',
                    'metric = MetricRow("Transport", "AG-UI", "Surface", "OpenUI Lang")',
                ]
            ),
        }

    if quote:
        return {
            "intent": "quote.generate",
            "openui": quote_openui(quote),
        }

    if "tableau" in prompt or "compare" in prompt:
        return {
            "intent": "catalog.table",
            "openui": table_openui(products),
        }

    if asks_for_multiple(prompt):
        return {
            "intent": "catalog.list",
            "openui": grid_openui(products),
        }

    selected = products[:1]
    return {
        "intent": "product.detail",
        "openui": product_openui(selected[0] if selected else fallback_product()),
    }


def product_openui(product: dict[str, Any]) -> str:
    return lines(
        [
            'root = InfoPanel("Produit recommande", "Le backend agentique a produit une surface OpenUI Lang.", [card])',
            f'card = ProductCard("{clean(product["sku"])}", "{clean(product["name"])}", "{clean(product.get("description", ""))}", "{format_currency(product["price"])}", "{product.get("stock", 0)} en stock")',
        ]
    )


def grid_openui(products: list[dict[str, Any]]) -> str:
    selected = products or [fallback_product()]
    refs = [ref_for(product) for product in selected]
    product_lines = [
        f'{ref_for(product)} = ProductCard("{clean(product["sku"])}", "{clean(product["name"])}", "{clean(product.get("description", ""))}", "{format_currency(product["price"])}", "{product.get("stock", 0)} en stock")'
        for product in selected
    ]

    return lines(
        [
            f'root = InfoPanel("Selection catalogue", "{len(selected)} produit(s) envoyes via OpenUI Lang dans le flux AG-UI.", [metrics, grid])',
            f'metrics = MetricRow("Produits", "{len(selected)}", "Somme", "{format_currency(total_price(selected))}")',
            f'grid = ProductGrid([{", ".join(refs)}])',
            *product_lines,
        ]
    )


def table_openui(products: list[dict[str, Any]]) -> str:
    selected = products or [fallback_product()]
    rows = ", ".join(
        [
            f'{{sku: "{clean(product["sku"])}", name: "{clean(product["name"])}", price: "{format_currency(product["price"])}", stock: "{product.get("stock", 0)}"}}'
            for product in selected
        ]
    )

    return lines(
        [
            'root = InfoPanel("Comparaison catalogue", "OpenUI Lang evite un JSON profond pour decrire le tableau.", [metrics, table])',
            f'metrics = MetricRow("Produits", "{len(selected)}", "Somme", "{format_currency(total_price(selected))}")',
            f"table = CatalogTable([{rows}])",
        ]
    )


def quote_openui(quote: dict[str, Any]) -> str:
    items = quote.get("items", [])
    refs = [f'line_{clean(item["sku"]).replace("-", "_")}' for item in items]
    item_lines = [
        f'{ref} = QuoteLine("{clean(item["name"])}", "{item.get("quantity", 1)}", "{format_currency(item.get("line_total", item.get("price", 0)))}")'
        for ref, item in zip(refs, items, strict=False)
    ]

    return lines(
        [
            f'root = InfoPanel("Devis OpenUI", "Le devis est cree par un tool agent puis rendu avec OpenUI Lang.", [quote])',
            f'quote = QuoteCard("{clean(quote.get("quote_id", "DEV-OPENUI-007"))}", [{", ".join(refs)}], "{format_currency(quote.get("subtotal", 0))}", "{format_currency(quote.get("vat_amount", 0))}", "{format_currency(quote.get("total", 0))}")',
            *item_lines,
        ]
    )


def parse_tool_content(content: object) -> Any:
    if isinstance(content, (dict, list)):
        return content

    if not isinstance(content, str):
        return content

    try:
        return json.loads(content)
    except json.JSONDecodeError:
        return content


def normalize(text_value: str) -> str:
    normalized = unicodedata.normalize("NFD", text_value.lower())
    return "".join(char for char in normalized if unicodedata.category(char) != "Mn")


def asks_for_multiple(prompt: str) -> bool:
    return any(word in prompt for word in ["tous", "toutes", "liste", "catalogue", "casque", "produits"])


def total_price(products: list[dict[str, Any]]) -> float:
    return sum(float(product.get("price", 0)) for product in products)


def ref_for(product: dict[str, Any]) -> str:
    return f'product_{clean(product["sku"]).replace("-", "_")}'


def lines(values: list[str]) -> str:
    return "\n".join(values)


def clean(value: object) -> str:
    return str(value).replace("\\", "\\\\").replace('"', '\\"')


def format_currency(value: object) -> str:
    try:
        amount = float(value)
    except (TypeError, ValueError):
        amount = 0

    return f"{amount:,.0f} EUR".replace(",", " ")


def fallback_product() -> dict[str, Any]:
    return {
        "sku": "hp-101",
        "name": "Casque Focus Pro",
        "price": 149,
        "stock": 42,
        "description": "Produit catalogue par defaut.",
    }
