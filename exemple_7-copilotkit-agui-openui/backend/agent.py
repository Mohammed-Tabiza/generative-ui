from __future__ import annotations

import os
import unicodedata
from pathlib import Path
from typing import Any

from openai import OpenAI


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
        "description": "Casque ferme avec micro, adapte au teletravail quotidien.",
        "category": "casque",
        "stock": 42,
        "supplier": "AudioCorp",
    },
    {
        "sku": "hp-102",
        "name": "Casque Silence Max",
        "price": 219.0,
        "description": "Reduction de bruit active et confort longue duree.",
        "category": "casque",
        "stock": 18,
        "supplier": "AudioCorp",
    },
    {
        "sku": "hp-103",
        "name": "Ecouteurs Call Lite",
        "price": 79.0,
        "description": "Format leger pour les appels rapides et la mobilite.",
        "category": "ecouteurs",
        "stock": 65,
        "supplier": "CallGear",
    },
    {
        "sku": "hp-104",
        "name": "Casque Studio Pro",
        "price": 349.0,
        "description": "Qualite studio avec micro boom detachable.",
        "category": "casque",
        "stock": 8,
        "supplier": "AudioCorp",
    },
]


def run_catalog_agent(user_text: str) -> dict[str, Any]:
    prompt = normalize(user_text)
    tool_calls: list[dict[str, Any]] = []

    if "devis" in prompt or "commande" in prompt:
        skus = extract_skus(prompt)
        quote = build_quote(skus or ["hp-101", "hp-102"])
        tool_calls.append(
            {
                "name": "build_quote",
                "args": {"skus": skus or ["hp-101", "hp-102"]},
                "result": quote,
            }
        )
        products = quote["items"]
    elif "prix" in prompt and extract_skus(prompt):
        sku = extract_skus(prompt)[0]
        price = get_price(sku)
        tool_calls.append(
            {
                "name": "get_price",
                "args": {"sku": sku},
                "result": price,
            }
        )
        products = [
            {
                **price,
                "description": f"Prix catalogue pour {price['name']}.",
                "stock": 0,
            }
        ]
        quote = None
    else:
        query = "casque" if "casque" in prompt else user_text
        products = search_catalog(query)
        tool_calls.append(
            {
                "name": "search_catalog",
                "args": {"query": query},
                "result": products,
            }
        )
        quote = None

    return {
        "assistantText": build_assistant_text(user_text, tool_calls),
        "toolCalls": tool_calls,
        "products": products,
        "quote": quote,
    }


def search_catalog(query: str) -> list[dict[str, Any]]:
    q = normalize(query)
    results: list[dict[str, Any]] = []

    for item in CATALOG:
        haystack = normalize(
            f"{item['sku']} {item['name']} {item['description']} "
            f"{item.get('category', '')} {item.get('supplier', '')}"
        )
        if q in haystack or any(token in haystack for token in q.split()):
            results.append(item)

    return results[:5] or CATALOG[:3]


def get_price(sku: str) -> dict[str, Any]:
    clean_sku = clean_sku_value(sku)

    for item in CATALOG:
        if item["sku"] == clean_sku:
            return {
                "sku": item["sku"],
                "name": item["name"],
                "price": item["price"],
                "currency": "EUR",
            }

    raise ValueError(f"SKU inconnu: {sku}")


def build_quote(skus: list[str]) -> dict[str, Any]:
    normalized_skus = {clean_sku_value(sku) for sku in skus}
    selected = [item for item in CATALOG if item["sku"] in normalized_skus] or CATALOG[:2]
    quote_items = [
        {
            **item,
            "quantity": 1,
            "line_total": item["price"],
        }
        for item in selected
    ]
    subtotal = round(sum(item["line_total"] for item in quote_items), 2)
    vat_amount = round(subtotal * 0.2, 2)

    return {
        "quote_id": "DEV-OPENUI-007",
        "items": quote_items,
        "subtotal": subtotal,
        "vat_rate": 0.2,
        "vat_amount": vat_amount,
        "total": round(subtotal + vat_amount, 2),
        "currency": "EUR",
        "approval_status": "pending_approval",
    }


def build_assistant_text(user_text: str, tool_calls: list[dict[str, Any]]) -> str:
    if not os.getenv("OPENAI_API_KEY"):
        return "J ai execute les tools metier et je transmets la surface finale en OpenUI Lang."

    summaries = [
        {
            "tool": tool_call["name"],
            "args": tool_call["args"],
            "result": tool_call["result"],
        }
        for tool_call in tool_calls
    ]
    client = OpenAI(
        api_key=os.getenv("OPENAI_API_KEY"),
        base_url=os.getenv("OPENAI_BASE_URL") or None,
    )
    response = client.chat.completions.create(
        model=os.getenv("OPENAI_MODEL", "gpt-4o-mini"),
        temperature=0,
        messages=[
            {
                "role": "system",
                "content": "Reponds en francais, en une phrase courte, comme un assistant achats IT.",
            },
            {
                "role": "user",
                "content": f"Demande: {user_text}\nTools: {summaries}",
            },
        ],
    )

    return response.choices[0].message.content or "Resultat agent pret."


def extract_skus(prompt: str) -> list[str]:
    return [item["sku"] for item in CATALOG if item["sku"] in prompt]


def clean_sku_value(sku: str) -> str:
    for item in CATALOG:
        if item["sku"] in sku:
            return item["sku"]

    return sku.replace('"', "").replace("|", "").strip()


def normalize(text_value: str) -> str:
    normalized = unicodedata.normalize("NFD", text_value.lower())
    return "".join(char for char in normalized if unicodedata.category(char) != "Mn")
