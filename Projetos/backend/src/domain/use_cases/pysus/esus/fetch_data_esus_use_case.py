import ftplib
import tempfile
import threading
import time
import uuid
from datetime import date
import pandas as pd
from pathlib import Path
from collections import Counter
from typing import List, Dict, Optional, Any
from dbfread import DBF
from pyreaddbc import dbc2dbf
from src.infrastructure.shared import data_utils
from src.domain.processors.case_filters import CaseFilters, apply_case_filters, count_distributions

FTP_HOST = "ftp.datasus.gov.br"
FTP_BASE_PATH = "/dissemin/publicos/ESUSNOTIFICA/DADOS"
# Dados consolidados ficam em FINAIS; os mais recentes, ainda em revisão, em PRELIM
FTP_SUBFOLDERS = ["FINAIS", "PRELIM"]
LOCAL_DIR = Path(tempfile.gettempdir()) / "esus_notifica"
_DOWNLOAD_LOCK = threading.Lock()
_MISSING_FILES: Dict[str, float] = {}
MISSING_FILE_RECHECK_SECONDS = 6 * 60 * 60

# Códigos dos arquivos DCCR do FTP -> rótulos do e-SUS (ver case_filters.py).
# Raça: 3 = Parda e 4 = Amarela (confere com o Censo e com o boletim de Iguaracy-PE 2026).
# Escolaridade: 7 = Não se aplica (é o único código usado para crianças menores de 7 anos).
ESUS_CODE_LABELS: Dict[str, Dict[str, str]] = {
    "CS_RACA": {"1": "Branca", "2": "Preta", "3": "Parda", "4": "Amarela", "5": "Indigena", "9": "Ignorado"},
    "CS_ESCOL_N": {
        "1": "Nenhuma", "2": "EF Incompleto", "3": "EF Completo", "4": "EM Incompleto",
        "5": "EM Completo", "6": "Superior", "7": "Nao se aplica", "9": "Ignorado",
    },
}

class FetchDataEsusUseCase:
    """
    Busca dados do e-SUS Notifica no FTP do DATASUS.
    Ex.: 'DCCR' = Doença de Chagas Crônica (arquivos DCCRBRAA.dbc, nacionais por ano).
    """

    def execute(self, disease_code: str, years: List[int], states: Optional[List[str]] = None, filters: Optional[CaseFilters] = None) -> Optional[Dict[str, Any]]:
        try:
            print(f"Buscando arquivos no e-SUS Notifica para o agravo '{disease_code}'...")
            total_counts = Counter()
            distribution_counts: Dict[str, Counter] = {}
            column_names: Optional[List[str]] = None

            by_diagnosis = filters is not None and filters.by_diagnosis_year()
            # Cada arquivo anual traz as notificações do ano. Por ano de diagnóstico, um caso diagnosticado
            # em Y pode ter sido notificado em Y ou depois: lê os arquivos de Y em diante e filtra ANO_DIAG.
            file_years = sorted({fy for y in years for fy in range(y, date.today().year + 1)}) if by_diagnosis else years

            for year in file_years:
                print(f"Processando lote para o ano: {year}...")

                dbc_path = self._download_file(disease_code, year)
                if dbc_path is None:
                    continue

                df = self._read_dbc(dbc_path)
                if column_names is None and not df.empty:
                    column_names = df.columns.tolist()
                    print(f"-> Cabeçalho capturado: {column_names[:5]}...")

                if by_diagnosis and "ANO_DIAG" in df.columns:
                    df = df[pd.to_numeric(df["ANO_DIAG"], errors="coerce").isin(years)]
                if df.empty:
                    continue

                # No e-SUS as colunas ID_* trazem nomes; os códigos IBGE (6 dígitos) ficam nas CD_*
                municipality_col = next((col for col in ["CD_MN_RESI", "CD_MUNICIP"] if col in df.columns), None)
                if not municipality_col:
                    continue

                filtered_df = data_utils.filter_dataframe_by_states(df, states, municipality_col)
                filtered_df = apply_case_filters(filtered_df, filters)
                filtered_df = filtered_df.dropna(subset=[municipality_col])

                partial_counts = filtered_df[municipality_col].value_counts()
                for variable, counts in count_distributions(filtered_df).items():
                    distribution_counts.setdefault(variable, Counter()).update(counts)
                total_counts.update(partial_counts.to_dict())

            if not total_counts:
                print("Nenhum registro encontrado após o processamento.")
                return {
                    "summary": [],
                    "columns": column_names if column_names else []
                }

            summary_list = [{"municipality_code": code, "total_cases": count} for code, count in total_counts.items()]
            print(f"Resumo final do e-SUS gerado para {len(summary_list)} municípios.")

            return {
                "summary": summary_list,
                "columns": column_names if column_names else [],
                "distributions": {variable: dict(counts) for variable, counts in distribution_counts.items()}
            }

        except Exception as e:
            print(f"Ocorreu um erro durante a busca de dados do e-SUS Notifica: {e}")
            return None

    def _download_file(self, disease_code: str, year: int) -> Optional[Path]:
        file_name = f"{disease_code.upper()}BR{str(year)[-2:]}.dbc"
        local_path = LOCAL_DIR / file_name
        LOCAL_DIR.mkdir(parents=True, exist_ok=True)

        # Requisições simultâneas do mesmo arquivo: só uma baixa, as demais esperam e reaproveitam
        with _DOWNLOAD_LOCK:
            if local_path.exists():
                print(f" -> Usando arquivo já baixado: {local_path}")
                return local_path

            # Arquivo já procurado e inexistente há pouco (ex.: ano corrente ainda não publicado)
            checked_at = _MISSING_FILES.get(file_name)
            if checked_at is not None and time.monotonic() - checked_at < MISSING_FILE_RECHECK_SECONDS:
                return None

            # Baixa para um arquivo temporário e renomeia no fim, para nunca expor um .dbc incompleto
            partial_path = local_path.with_suffix(".dbc.part")
            ftp = ftplib.FTP(FTP_HOST, timeout=120)
            try:
                ftp.login()
                ftp.voidcmd("TYPE I")  # SIZE só é aceito em modo binário
                for subfolder in FTP_SUBFOLDERS:
                    remote_path = f"{FTP_BASE_PATH}/{subfolder}/{file_name}"
                    try:
                        ftp.size(remote_path)
                    except ftplib.error_perm:
                        continue

                    with open(partial_path, "wb") as local_file:
                        ftp.retrbinary(f"RETR {remote_path}", local_file.write)
                    partial_path.replace(local_path)
                    print(f" -> Dados baixados de {subfolder}: {local_path}")
                    return local_path
            finally:
                partial_path.unlink(missing_ok=True)
                ftp.quit()

            _MISSING_FILES[file_name] = time.monotonic()

        print(f" -> Arquivo {file_name} não encontrado no FTP.")
        return None

    @staticmethod
    def _read_dbc(dbc_path: Path) -> pd.DataFrame:
        # Nome único por leitura: requisições simultâneas não disputam o mesmo .dbf temporário
        dbf_path = dbc_path.with_name(f"{dbc_path.stem}_{uuid.uuid4().hex}.dbf")
        dbc2dbf(str(dbc_path), str(dbf_path))
        try:
            df = pd.DataFrame(iter(DBF(str(dbf_path), encoding="iso-8859-1")))
        finally:
            dbf_path.unlink(missing_ok=True)

        # Campos vazios do DBF vêm como espaços; converte para nulo.
        # Só valores de texto: colunas de data (DT_*) chegam como datetime.date e ficam como estão
        for col in df.columns:
            if df[col].dtype == "object":
                df[col] = df[col].map(lambda value: (value.strip() or pd.NA) if isinstance(value, str) else value)

        # Os códigos numéricos do e-SUS diferem dos do SINAN (ex.: raça 3 = Parda aqui, Amarela no SINAN).
        # Converte para os rótulos do e-SUS, que os filtros já entendem; valores já em texto ficam como estão.
        for col, labels in ESUS_CODE_LABELS.items():
            if col in df.columns:
                df[col] = df[col].map(lambda value: labels.get(str(value), value) if pd.notna(value) else value)

        return df
