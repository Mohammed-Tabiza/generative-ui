# backend/agent.py
from __future__ import annotations

import os
from pathlib import Path
from typing import Any

from langchain.agents import create_agent
from langchain.tools import tool
from langchain_openai import ChatOpenAI


def _load_local_env() -> None:
    env_path = Path(__file__).with_name(".env")
    if not env_path.exists():
        return

    for line in env_path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue

        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


_load_local_env()


CATALOG: list[dict[str, Any]] = [
    {
        "sku": "hp-101",
        "name": "Casque Focus Pro",
        "price": 149.0,
        "description": "Casque fermé, micro correct, très bien pour le télétravail.",
        "category": "casque",
        "stock": 42,
        "supplier": "AudioCorp",
        "noise_cancelling": False,
        "comfort_score": 7,
    },
    {
        "sku": "hp-102",
        "name": "Casque Silence Max",
        "price": 219.0,
        "description": "Réduction de bruit plus forte, meilleur confort longue durée.",
        "category": "casque",
        "stock": 18,
        "supplier": "AudioCorp",
        "noise_cancelling": True,
        "comfort_score": 9,
    },
    {
        "sku": "hp-103",
        "name": "Écouteurs Call Lite",
        "price": 79.0,
        "description": "Format léger, pratique pour les appels rapides.",
        "category": "écouteurs",
        "stock": 65,
        "supplier": "CallGear",
        "noise_cancelling": False,
        "comfort_score": 6,
    },
]


def _norm(text: str) -> str:
    return " ".join(text.lower().strip().split())


def _clean_sku(sku: str) -> str:
    for item in CATALOG:
        if item["sku"] in sku:
            return item["sku"]

    return (
        sku.replace('<|\\"|', "")
        .replace('<|"|', "")
        .replace("<|", "")
        .replace("|>", "")
        .replace("|", "")
        .replace('"', "")
        .strip()
    )


def build_quote_from_products(products: list[dict[str, Any]]) -> dict[str, Any]:
    quote_items = [
        {
            **product,
            "quantity": 1,
            "line_total": round(float(product["price"]), 2),
        }
        for product in products
    ]

    subtotal = round(sum(float(item["line_total"]) for item in quote_items), 2)
    vat_rate = 0.2
    vat_amount = round(subtotal * vat_rate, 2)
    total = round(subtotal + vat_amount, 2)

    return {
        "quote_id": "Q-2026-001",
        "items": quote_items,
        "subtotal": subtotal,
        "vat_rate": vat_rate,
        "vat_amount": vat_amount,
        "total": total,
        "currency": "EUR",
    }


@tool
def search_catalog(query: str) -> list[dict[str, Any]]:
    """Recherche des produits dans un catalogue local par mot-clé."""
    q = _norm(query)
    results: list[dict[str, Any]] = []

    for item in CATALOG:
        haystack = _norm(
            f"{item['sku']} {item['name']} {item['description']} "
            f"{item.get('category', '')} {item.get('supplier', '')}"
        )
        if q in haystack or any(token in haystack for token in q.split()):
            results.append(item)

    return results[:5]


@tool
def get_price(sku: str) -> dict[str, Any]:
    """Retourne le prix d'un produit via son SKU."""
    clean_sku = _clean_sku(sku)

    for item in CATALOG:
        if item["sku"] == clean_sku:
            return {
                "sku": item["sku"],
                "name": item["name"],
                "price": item["price"],
                "currency": "EUR",
            }

    raise ValueError(f"SKU inconnu: {sku}")



@tool
def build_quote(skus: list[str]) -> dict[str, Any]:
    """Construit un devis détaillé à partir d'une liste de SKU."""
    normalized_skus = {_clean_sku(sku) for sku in skus}

    selected = [
        item
        for item in CATALOG
        if item["sku"] in normalized_skus
    ]

    if not selected:
        raise ValueError(
            f"Aucun SKU valide trouvé. SKUs reçus: {skus}. "
            f"SKUs nettoyés: {list(normalized_skus)}"
        )

    quote_items = [
        {
            **item,
            "quantity": 1,
            "line_total": item["price"],
        }
        for item in selected
    ]

    subtotal = round(sum(item["line_total"] for item in quote_items), 2)
    vat_rate = 0.2
    vat_amount = round(subtotal * vat_rate, 2)
    total = round(subtotal + vat_amount, 2)

    return {
        "quote_id": "Q-2026-001",
        "items": quote_items,
        "subtotal": subtotal,
        "vat_rate": vat_rate,
        "vat_amount": vat_amount,
        "total": total,
        "currency": "EUR",
        "approval_status": "pending_approval",
    }


def build_agent():
    model = ChatOpenAI(
        model=os.getenv("OPENAI_MODEL", "gpt-4o-mini"),
        base_url=os.getenv("OPENAI_BASE_URL") or None,
        api_key=os.getenv("OPENAI_API_KEY"),
        temperature=0,
    )

    return create_agent(
        model=model,
        tools=[search_catalog, get_price, build_quote],
        system_prompt=(
            "Tu es un assistant catalogue spécialisé dans les achats IT. "
            "Quand l'utilisateur demande des produits, utilise search_catalog. "
            "Quand l'utilisateur demande un prix, utilise get_price. "
            "Quand l'utilisateur demande un devis, utilise build_quote avec les SKU exacts des produits retenus. "
            "Les SKU doivent être transmis sous forme simple, par exemple ['hp-101', 'hp-102']. "
            "Si tu proposes plusieurs produits, explique brièvement les différences. "
            "Quand un devis est généré, indique le sous-total, la TVA, le total TTC et précise qu'une validation humaine est requise."
        ),
    )


if __name__ == "__main__":
    agent = build_agent()
    result = agent.invoke(
        {
            "messages": [
                {
                    "role": "user",
                    "content": "Trouve-moi deux casques de télétravail et prépare un devis.",
                }
            ]
        }
    )
    print(result["messages"][-1].content)
