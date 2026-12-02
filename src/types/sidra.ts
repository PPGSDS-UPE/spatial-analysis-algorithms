export type SidraResearch = {
  id: string;
  nome: string;
  agregados?: Array<{ id: string; nome: string }>;
};

export type SidraTable = {
  id: string;
  name: string;
};

export type SidraNamedItem = {
  id: string;
  nome: string;
};

export type SidraMetadata = {
  tabela_id: string;
  tabela_nome: string;
  periodo?: {
    disponibilidade?: string[] | string;
  };
  variaveis?: SidraNamedItem[];
  niveis_territoriais?: SidraNamedItem[];
};

export type SidraQueryParams = {
  table_code: string;
  territorial_level: string;
  ibge_territorial_code?: string;
  variable?: string;
  period: string;
};

export type SidraQueryResult = {
  data: Array<Record<string, unknown>>;
  count?: number;
  source_url?: string;
  api_url?: string;
  table_code?: string;
};
