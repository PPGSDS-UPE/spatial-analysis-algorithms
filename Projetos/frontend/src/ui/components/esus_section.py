import streamlit as st
import pandas as pd
from typing import Dict, Any

# Imports dos serviços
from src.services.api_services import (
    fetch_esus_variables,
    fetch_esus_data,
    fetch_prevalence_chart
)

from src.ui.components.case_filters_section import display_case_filters
from src.ui.components.case_charts_section import display_chart_options, display_prevalence_charts
from src.ui.components.prevalence_map_section import display_prevalence_map_tab

# Anos publicados no FTP do e-SUS Notifica (FINAIS: 2023; PRELIM: 2024-2025)
ESUS_MIN_YEAR = 2023
ESUS_MAX_YEAR = 2025
# Por ano de diagnóstico, os arquivos trazem diagnósticos antigos; 2001 é o 1º ano com população estimada (IBGE)
ESUS_MIN_DIAGNOSIS_YEAR = 2001
YEAR_BASIS_OPTIONS = {"Notificação": "notificacao", "Diagnóstico": "diagnostico"}

def display_esus_query_section():

    # ==============================================================================
    # 1. CARREGAMENTO INICIAL E VARIÁVEIS
    # ==============================================================================
    variables_data = fetch_esus_variables()

    if not variables_data:
        st.error("Could not load e-SUS variables from the API. Check the systems list.")
        return

    st.header("System e-SUS Notifica")
    st.subheader("Doença de Chagas Crônica e outros agravos notificados no e-SUS")

    variables_df = pd.DataFrame(variables_data['variables'])
    variables_df.columns = ["Code", "Disease/Condition Name"]
    disease_codes = dict(zip(variables_df['Disease/Condition Name'], variables_df['Code']))

    with st.expander("Available Variables (Diseases)"):
        st.dataframe(variables_df, use_container_width=True, hide_index=True)

    st.caption(
        "Fonte: FTP DATASUS/e-SUS Notifica. Dados de 2024 em diante são preliminares. "
        "Os casos são contados pelo município de residência."
    )

    st.markdown("---")

    # ==============================================================================
    # 2. FILTROS UNIFICADOS (Contexto Global)
    # ==============================================================================
    st.header("Parâmetros de Análise (Global)")
    st.markdown("Selecione a Doença, Ano e Estado abaixo para visualizar a Tabela ou o Mapa.")

    with st.container():
        col_global_1, col_global_2, col_global_3 = st.columns(3)

        with col_global_1:
            selected_disease_label = st.selectbox(
                "Select Disease/Condition",
                options=list(disease_codes.keys()),
                key="esus_global_disease"
            )
            disease_code = disease_codes[selected_disease_label]

        with col_global_2:
            year_basis_label = st.radio(
                "Contar casos pelo ano de",
                options=list(YEAR_BASIS_OPTIONS.keys()),
                key="esus_year_basis",
                horizontal=True,
                help="Notificação: casos notificados no ano (arquivo anual do e-SUS). "
                     "Diagnóstico: casos com ano de diagnóstico (ANO_DIAG) igual ao ano escolhido, "
                     "notificados nesse ano ou depois. É o critério dos boletins epidemiológicos "
                     "(ex.: boletim de Iguaracy-PE 2026) e permite consultar diagnósticos antigos."
            )
            year_basis = YEAR_BASIS_OPTIONS[year_basis_label]
            by_diagnosis = year_basis == "diagnostico"
            global_year = st.number_input(
                "Year",
                min_value=ESUS_MIN_DIAGNOSIS_YEAR if by_diagnosis else ESUS_MIN_YEAR,
                max_value=ESUS_MAX_YEAR, value=ESUS_MIN_YEAR,
                step=1, key="esus_global_year"
            )

        with col_global_3:
            global_state = st.text_input(
                "State (UF)",
                value="PE", max_chars=2,
                help="Enter one UF (Ex: PE).",
                key="esus_global_state"
            ).upper()

        case_filters, filters_description = display_case_filters("esus", global_state)
        if by_diagnosis:
            case_filters["year_basis"] = year_basis
            filters_description = " | ".join(filter(None, [filters_description, "por ano de diagnóstico"]))

    st.markdown("---")

    # ==============================================================================
    # 3. SISTEMA DE ABAS
    # ==============================================================================
    tab_data, tab_charts, tab_map = st.tabs(
        ["📊 Dados Detalhados (Tabela)", "📈 Gráficos", "🗺️ Mapa de Prevalência"]
    )

    # --------------------------------------------------------------------------
    # ABA 1: TABELA DE DADOS
    # --------------------------------------------------------------------------
    with tab_data:
        st.subheader(f"Tabela: {selected_disease_label}")

        if st.button("Carregar Dados e-SUS", key="btn_esus_table"):

            params: Dict[str, Any] = {
                "disease_code": disease_code,
                "years": [global_year],
                "states": [global_state] if global_state else None,
                **case_filters
            }

            st.info(f"Buscando dados: {disease_code}, Ano: {global_year}, Estado: {global_state}"
                    + (f" | Filtros: {filters_description}" if filters_description else ""))

            with st.spinner("Fetching e-SUS data..."):
                data = fetch_esus_data(params)

                data_to_display = data.get('summary_by_municipality') if isinstance(data, dict) else None
                metadata = data.get('metadata', {}) if isinstance(data, dict) else {}

                total_records = metadata.get('total_records_found', 0)
                columns_list = metadata.get('columns', [])

                if data_to_display:

                    st.success(f"✅ {total_records} records found for {selected_disease_label}!")
                    st.dataframe(pd.DataFrame(data_to_display), use_container_width=True)

                    if columns_list:
                        with st.expander(f"Show {len(columns_list)} available data columns"):
                            columns_df = pd.DataFrame(columns_list, columns=["Column Name"])
                            st.dataframe(columns_df, use_container_width=True, hide_index=True)

                elif data is not None and total_records == 0:
                    st.info(f"ℹ️ No records found for {selected_disease_label} in {global_state} ({global_year}).")
                else:
                    st.error("Data fetching failed. Check API response.")

    # --------------------------------------------------------------------------
    # ABA 2: GRÁFICOS (métrica do mapa comparada entre os valores marcados nos filtros)
    # --------------------------------------------------------------------------
    with tab_charts:
        st.subheader("Comparação entre Grupos")

        chart_metric, chart_type, generate_chart = display_chart_options("esus")

        if generate_chart:
            if not global_state or len(global_state) != 2:
                st.warning("⚠️ Para gerar o gráfico, preencha o campo 'State (UF)' nos filtros acima.")
            else:
                with st.spinner(f"Generating chart for {selected_disease_label} ({chart_metric}) in {global_state}..."):

                    chart_data = fetch_prevalence_chart(
                        state_abbr=global_state,
                        year=global_year,
                        disease_code=disease_code,
                        source="esus",
                        filters=case_filters
                    )

                if chart_data:
                    display_prevalence_charts(
                        chart_data, chart_metric, chart_type,
                        caption=f"{selected_disease_label} | {global_state} | {global_year}"
                                + (f" — Filtros: {filters_description}" if filters_description else "")
                    )
                else:
                    st.error(f"Failed to generate chart for {selected_disease_label}.")

    # --------------------------------------------------------------------------
    # ABA 3: MAPA DE PREVALÊNCIA
    # --------------------------------------------------------------------------
    with tab_map:
        display_prevalence_map_tab(
            key_prefix="esus",
            source="esus",
            disease_code=disease_code,
            disease_label=selected_disease_label,
            state=global_state,
            year=global_year,
            case_filters=case_filters,
            filters_description=filters_description,
        )
