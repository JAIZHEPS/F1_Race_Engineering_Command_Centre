"""Shared Plotly dark motorsport theme and chart helpers."""

from typing import Optional

import plotly.graph_objects as go

from dashboards.config import COLORS


def apply_dark_layout(
    fig: go.Figure,
    title: Optional[str] = None,
    xaxis_title: Optional[str] = None,
    yaxis_title: Optional[str] = None,
    height: int = 440,
    showlegend: bool = True,
    hovermode: str = "closest",
) -> go.Figure:
    """Apply consistent dark F1 engineering styling to any Plotly figure."""
    layout_kwargs = dict(
        template="plotly_dark",
        paper_bgcolor=COLORS["card"],
        plot_bgcolor=COLORS["card"],
        height=height,
        showlegend=showlegend,
        hovermode=hovermode,
        font=dict(family="Inter, Arial, sans-serif", size=12, color=COLORS["text"]),
        margin=dict(l=55, r=28, t=54 if title else 28, b=52),
        legend=dict(
            bgcolor="rgba(17, 24, 39, 0.7)",
            bordercolor=COLORS["border"],
            borderwidth=1,
            font=dict(size=11, color=COLORS["text"]),
        ),
        xaxis=dict(
            title=xaxis_title or "",
            gridcolor="#1F2A3C",
            linecolor=COLORS["border"],
            zeroline=False,
            automargin=True,
        ),
        yaxis=dict(
            title=yaxis_title or "",
            gridcolor="#1F2A3C",
            linecolor=COLORS["border"],
            zeroline=False,
            automargin=True,
        ),
    )
    if title:
        layout_kwargs["title"] = dict(
            text=title,
            font=dict(size=14, color=COLORS["text"], family="Inter, Arial, sans-serif"),
            x=0.01,
            xanchor="left",
        )
    fig.update_layout(**layout_kwargs)
    return fig
