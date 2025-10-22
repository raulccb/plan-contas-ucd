export type AccountType = 'Receita' | 'Despesa';

export interface Account {
  codigo: string;
  nome: string;
  tipo: AccountType;
  aceita_lancamentos: boolean;
  subcontas?: Account[];
}

export interface AccountFormData {
  codigo: string;
  nome: string;
  tipo: AccountType;
  aceita_lancamentos: boolean;
  parent?: string;
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface CodeSuggestion {
  suggestedCode: string;
  shouldChangeParent: boolean;
  newParentCode?: string;
  message?: string;
}
