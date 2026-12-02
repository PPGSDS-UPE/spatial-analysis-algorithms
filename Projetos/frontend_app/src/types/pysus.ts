export type PysusSystem = {
  code: string;
  name: string;
};

export type SystemVariable = {
  code: string;
  name: string;
};

export type SystemVariables = {
  informationSystem: string;
  description: string;
  variables: SystemVariable[];
};

export type DataRecord = Record<string, unknown>;
