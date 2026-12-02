# src/infrastructure/controllers/ibge/municipalities/list_routes.py
"""Lista leve (código e nome) dos municípios de um estado, usada no filtro de município do SINAN e do e-SUS."""
from functools import lru_cache
from typing import Dict, List

from fastapi import APIRouter, HTTPException

from src.infrastructure.shared import ibge_client

municipality_list_router = APIRouter()


@lru_cache(maxsize=32)
def _municipalities(state_abbr: str) -> List[Dict[str, str]]:
    df = ibge_client.fetch_municipalities_by_state(state_abbr)
    if df is None or df.empty:
        return []
    df = df.sort_values("name")
    return [{"code": code, "code_6digit": code[:6], "name": name} for code, name in zip(df["id"], df["name"])]


@municipality_list_router.get(
    "/{state_abbr}/list",
    tags=["IBGE"],
    summary="Lista os municípios de um estado (código IBGE de 7 e 6 dígitos e nome)"
)
def list_municipalities_route(state_abbr: str):
    municipalities = _municipalities(state_abbr.upper())
    if not municipalities:
        # Não guarda falha no cache: a próxima chamada tenta de novo
        _municipalities.cache_clear()
        raise HTTPException(status_code=404, detail=f"Municípios não encontrados para o estado '{state_abbr.upper()}'.")
    return {"state": state_abbr.upper(), "municipalities": municipalities}
