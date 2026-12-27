"""Reusable dark motorsport UI components and custom CSS."""

from typing import Optional

import streamlit as st

from dashboards.config import COLORS, EVENT_INFO


def inject_custom_css() -> None:
    """Apply the F1 Race Engineering Command Centre theme across the Streamlit app."""
    st.markdown(
        f"""
        <style>
        /* Global app canvas */
        .stApp {{
            background-color: {COLORS['bg']};
            color: {COLORS['text']};
        }}

        [data-testid="stHeader"] {{
            background: rgba(8, 11, 18, 0.85);
            backdrop-filter: blur(8px);
        }}

        .block-container {{
            padding-top: 1.5rem;
            padding-bottom: 2.5rem;
            max-width: 1480px;
        }}

        /* Sidebar styling */
        [data-testid="stSidebar"] {{
            background-color: #0B0F19;
            border-right: 1px solid {COLORS['border']};
        }}

        [data-testid="stSidebar"] [data-testid="stMarkdownContainer"] p {{
            color: {COLORS['text_secondary']};
        }}

        /* Hide default radio circles and style as command-centre nav items */
        [data-testid="stSidebar"] .stRadio > div {{
            gap: 0.25rem;
        }}

        [data-testid="stSidebar"] .stRadio > div > label {{
            background: transparent;
            border: 1px solid transparent;
            border-radius: 8px;
            padding: 0.45rem 0.75rem;
            transition: all 0.15s ease;
            cursor: pointer;
            margin: 0 !important;
        }}

        [data-testid="stSidebar"] .stRadio > div > label:hover {{
            background: {COLORS['card']};
            border-color: {COLORS['border']};
        }}

        [data-testid="stSidebar"] .stRadio > div > label[data-checked="true"],
        [data-testid="stSidebar"] .stRadio > div > label:has(input:checked) {{
            background: linear-gradient(90deg, rgba(225, 6, 0, 0.18), rgba(21, 29, 43, 0.9));
            border: 1px solid rgba(225, 6, 0, 0.45);
            border-left: 3px solid {COLORS['red']};
        }}

        [data-testid="stSidebar"] .stRadio > div > label > div:first-child {{
            display: none;
        }}

        [data-testid="stSidebar"] .stRadio > div > label p {{
            color: {COLORS['text']} !important;
            font-size: 0.88rem;
            font-weight: 500;
            letter-spacing: 0.2px;
        }}

        /* Typography & custom components */
        .f1-brand {{
            color: {COLORS['red']};
            font-size: 0.72rem;
            font-weight: 700;
            letter-spacing: 0.22em;
            text-transform: uppercase;
            margin-bottom: 0.35rem;
        }}

        .f1-sidebar-brand {{
            padding: 0.4rem 0.15rem 0.9rem 0.15rem;
            border-bottom: 1px solid {COLORS['border']};
            margin-bottom: 0.9rem;
        }}

        .f1-sidebar-title {{
            color: {COLORS['text']};
            font-size: 1.05rem;
            font-weight: 800;
            letter-spacing: 0.04em;
            line-height: 1.2;
        }}

        .f1-sidebar-sub {{
            color: {COLORS['text_secondary']};
            font-size: 0.72rem;
            margin-top: 0.3rem;
        }}

        .f1-page-header {{
            background: linear-gradient(135deg, #121A2A 0%, #0C121E 65%, rgba(225, 6, 0, 0.12) 100%);
            border: 1px solid {COLORS['border']};
            border-left: 4px solid {COLORS['red']};
            border-radius: 12px;
            padding: 1.25rem 1.5rem;
            margin-bottom: 1.25rem;
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 0.75rem;
        }}

        .f1-page-title {{
            color: {COLORS['text']};
            font-size: 1.65rem;
            font-weight: 800;
            letter-spacing: 0.02em;
            margin: 0;
            line-height: 1.2;
        }}

        .f1-page-subtitle {{
            color: {COLORS['text_secondary']};
            font-size: 0.88rem;
            margin-top: 0.35rem;
        }}

        .f1-badge {{
            background: rgba(0, 212, 255, 0.1);
            border: 1px solid rgba(0, 212, 255, 0.35);
            color: {COLORS['cyan']};
            font-size: 0.72rem;
            font-weight: 700;
            letter-spacing: 0.12em;
            padding: 0.38rem 0.75rem;
            border-radius: 999px;
            text-transform: uppercase;
            white-space: nowrap;
        }}

        .f1-section-heading {{
            color: {COLORS['text_secondary']};
            font-size: 0.74rem;
            font-weight: 700;
            letter-spacing: 0.16em;
            text-transform: uppercase;
            margin: 1.4rem 0 0.7rem 0;
            padding-bottom: 0.35rem;
            border-bottom: 1px solid {COLORS['border']};
            display: flex;
            align-items: center;
            gap: 0.45rem;
        }}

        .f1-section-dot {{
            display: inline-block;
            width: 7px;
            height: 7px;
            border-radius: 2px;
            background: {COLORS['red']};
        }}

        .f1-kpi-card {{
            background: {COLORS['card']};
            border: 1px solid {COLORS['border']};
            border-radius: 10px;
            padding: 1.05rem 1.15rem;
            height: 100%;
            position: relative;
            overflow: hidden;
        }}

        .f1-kpi-accent {{
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            height: 2px;
        }}

        .f1-kpi-label {{
            color: {COLORS['text_secondary']};
            font-size: 0.7rem;
            font-weight: 700;
            letter-spacing: 0.11em;
            text-transform: uppercase;
            margin-bottom: 0.5rem;
        }}

        .f1-kpi-value {{
            color: {COLORS['text']};
            font-size: 1.55rem;
            font-weight: 800;
            line-height: 1.15;
            letter-spacing: -0.01em;
        }}

        .f1-kpi-sub {{
            color: {COLORS['text_secondary']};
            font-size: 0.76rem;
            margin-top: 0.38rem;
        }}

        .f1-callout {{
            background: rgba(21, 29, 43, 0.85);
            border: 1px solid {COLORS['border']};
            border-left: 3px solid {COLORS['cyan']};
            border-radius: 8px;
            padding: 0.85rem 1rem;
            font-size: 0.84rem;
            color: #CBD5E1;
            line-height: 1.5;
            margin: 0.75rem 0 1rem 0;
        }}

        .f1-callout-warn {{
            border-left-color: {COLORS['amber']};
            background: rgba(255, 183, 3, 0.06);
        }}

        .f1-callout-red {{
            border-left-color: {COLORS['red']};
            background: rgba(225, 6, 0, 0.06);
        }}

        .f1-callout strong {{
            color: {COLORS['text']};
        }}

        .f1-panel {{
            background: {COLORS['card']};
            border: 1px solid {COLORS['border']};
            border-radius: 10px;
            padding: 1.1rem 1.25rem;
            margin-bottom: 0.85rem;
        }}

        .f1-footer {{
            margin-top: 2.2rem;
            padding-top: 0.9rem;
            border-top: 1px solid {COLORS['border']};
            display: flex;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 0.5rem;
            color: {COLORS['muted']};
            font-size: 0.72rem;
            letter-spacing: 0.06em;
            text-transform: uppercase;
        }}

        /* Subtle polish for Streamlit tabs, metrics, expanders, dataframes */
        .stTabs [data-baseweb="tab-list"] {{
            gap: 0.4rem;
            border-bottom: 1px solid {COLORS['border']};
        }}

        .stTabs [data-baseweb="tab"] {{
            background: transparent;
            color: {COLORS['text_secondary']};
            border-radius: 6px 6px 0 0;
            padding: 0.5rem 0.9rem;
            font-weight: 600;
            font-size: 0.85rem;
        }}

        .stTabs [aria-selected="true"] {{
            color: {COLORS['text']} !important;
            border-bottom: 2px solid {COLORS['red']} !important;
        }}

        [data-testid="stDataFrame"] {{
            border: 1px solid {COLORS['border']};
            border-radius: 8px;
        }}

        [data-testid="stExpander"] {{
            background: {COLORS['card']};
            border: 1px solid {COLORS['border']};
            border-radius: 8px;
        }}

        /* Compact horizontal divider */
        hr {{
            border-color: {COLORS['border']};
        }}
        </style>
        """,
        unsafe_allow_html=True,
    )


def render_page_header(
    title: str,
    subtitle: str,
    badge: Optional[str] = None,
) -> None:
    """Render the consistent command-centre page banner."""
    badge_text = badge or f"SESSION {EVENT_INFO['session_key']} · RACE"
    st.markdown(
        f"""
        <div class="f1-page-header">
            <div>
                <div class="f1-brand">F1 / RACE ENGINEERING COMMAND CENTRE</div>
                <div class="f1-page-title">{title}</div>
                <div class="f1-page-subtitle">{subtitle}</div>
            </div>
            <div class="f1-badge">{badge_text}</div>
        </div>
        """,
        unsafe_allow_html=True,
    )


def render_section_heading(title: str) -> None:
    """Render a consistent uppercase section heading."""
    st.markdown(
        f'<div class="f1-section-heading"><span class="f1-section-dot"></span>{title}</div>',
        unsafe_allow_html=True,
    )


def render_kpi_row(items: list[dict]) -> None:
    """
    Render a responsive row of KPI cards.
    Each item dict accepts: label, value, sub (optional), accent (optional hex).
    """
    cols = st.columns(len(items))
    for col, item in zip(cols, items):
        accent = item.get("accent", COLORS["red"])
        sub = item.get("sub", "")
        sub_html = f'<div class="f1-kpi-sub">{sub}</div>' if sub else ""
        value_color = item.get("value_color", COLORS["text"])
        with col:
            st.markdown(
                f"""
                <div class="f1-kpi-card">
                    <div class="f1-kpi-accent" style="background:{accent};"></div>
                    <div class="f1-kpi-label">{item['label']}</div>
                    <div class="f1-kpi-value" style="color:{value_color};">{item['value']}</div>
                    {sub_html}
                </div>
                """,
                unsafe_allow_html=True,
            )


def render_callout(html_body: str, variant: str = "info") -> None:
    """Render a subtle engineering note callout ('info', 'warn', or 'red')."""
    cls = "f1-callout"
    if variant == "warn":
        cls += " f1-callout-warn"
    elif variant == "red":
        cls += " f1-callout-red"
    st.markdown(f'<div class="{cls}">{html_body}</div>', unsafe_allow_html=True)


def render_footer() -> None:
    """Render a clean, unobtrusive command-centre footer."""
    st.markdown(
        f"""
        <div class="f1-footer">
            <span>{EVENT_INFO['event_name']} · {EVENT_INFO['circuit']}</span>
            <span>Data Source: OpenF1 API (Session {EVENT_INFO['session_key']}) · Historical Race Data</span>
        </div>
        """,
        unsafe_allow_html=True,
    )


def plotly_render(fig, key: Optional[str] = None) -> None:
    """Render a Plotly figure with responsive sizing and clean modebar."""
    st.plotly_chart(
        fig,
        width="stretch",
        theme=None,
        key=key,
        config={
            "displaylogo": False,
            "responsive": True,
            "modeBarButtonsToRemove": ["lasso2d", "select2d"],
        },
    )
