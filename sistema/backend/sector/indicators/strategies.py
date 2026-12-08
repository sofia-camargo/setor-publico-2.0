"""Estratégias determinísticas (GoF Strategy) e registro fechado de indicadores oficiais."""

from __future__ import annotations

from decimal import Decimal, ROUND_HALF_UP
from typing import Any

from .contracts import (
    IndicatorContext,
    IndicatorQueryPort,
    IndicatorResult,
    IndicatorStatus,
    IndicatorStrategy,
    make_result,
)


_TWO_DECIMALS = Decimal("0.01")
_HUNDRED = Decimal("100")
_HUNDRED_THOUSAND = Decimal("100000")


def _d(val: Any) -> Decimal:
    if val is None:
        return Decimal("0")
    if isinstance(val, Decimal):
        return val
    return Decimal(str(val))


def _q2(val: Decimal) -> Decimal:
    return val.quantize(_TWO_DECIMALS, rounding=ROUND_HALF_UP)


# ... conteúdo das estratégias não relacionado permanece inalterado ...
