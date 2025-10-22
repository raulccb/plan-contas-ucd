import {Account, AccountType, ValidationError, CodeSuggestion} from '../types/Account';

export class AccountService {
  static findAccountByCode(accounts: Account[], code: string): Account | null {
    for (const account of accounts) {
      if (account.codigo === code) {
        return account;
      }
      if (account.subcontas) {
        const found = this.findAccountByCode(account.subcontas, code);
        if (found) return found;
      }
    }
    return null;
  }

  static getAllAccounts(accounts: Account[]): Account[] {
    const result: Account[] = [];
    for (const account of accounts) {
      result.push(account);
      if (account.subcontas) {
        result.push(...this.getAllAccounts(account.subcontas));
      }
    }
    return result;
  }

  static codeExists(accounts: Account[], code: string): boolean {
    return this.findAccountByCode(accounts, code) !== null;
  }

  static getCodeParts(code: string): string[] {
    return code.split('.');
  }

  static getParentCode(code: string): string | null {
    const parts = this.getCodeParts(code);
    if (parts.length === 1) return null;
    return parts.slice(0, -1).join('.');
  }

  static getLastSegment(code: string): number {
    const parts = this.getCodeParts(code);
    return parseInt(parts[parts.length - 1], 10);
  }

  static isValidSegment(segment: number): boolean {
    return segment >= 1 && segment <= 999;
  }

  static getMaxChildCode(account: Account): string | null {
    if (!account.subcontas || account.subcontas.length === 0) {
      return null;
    }

    let maxCode = '';
    let maxValue = 0;

    for (const child of account.subcontas) {
      const lastSegment = this.getLastSegment(child.codigo);
      if (lastSegment > maxValue) {
        maxValue = lastSegment;
        maxCode = child.codigo;
      }
    }

    return maxCode;
  }

  static suggestNextCode(
    accounts: Account[],
    parentCode: string | null,
  ): CodeSuggestion {
    if (!parentCode) {
      const rootAccounts = accounts;
      if (rootAccounts.length === 0) {
        return {suggestedCode: '1', shouldChangeParent: false};
      }

      let maxValue = 0;
      for (const account of rootAccounts) {
        const segment = parseInt(account.codigo, 10);
        if (segment > maxValue) {
          maxValue = segment;
        }
      }

      const nextValue = maxValue + 1;
      if (!this.isValidSegment(nextValue)) {
        return {
          suggestedCode: '',
          shouldChangeParent: true,
          message: 'Cannot create more root accounts. Maximum code reached.',
        };
      }

      return {suggestedCode: nextValue.toString(), shouldChangeParent: false};
    }

    const parent = this.findAccountByCode(accounts, parentCode);
    if (!parent) {
      return {
        suggestedCode: '',
        shouldChangeParent: false,
        message: 'Parent account not found.',
      };
    }

    if (!parent.subcontas || parent.subcontas.length === 0) {
      return {
        suggestedCode: `${parentCode}.1`,
        shouldChangeParent: false,
      };
    }

    const maxChildCode = this.getMaxChildCode(parent);
    if (!maxChildCode) {
      return {
        suggestedCode: `${parentCode}.1`,
        shouldChangeParent: false,
      };
    }

    const lastSegment = this.getLastSegment(maxChildCode);
    const nextSegment = lastSegment + 1;

    if (!this.isValidSegment(nextSegment)) {
      const grandParentCode = this.getParentCode(parentCode);

      if (grandParentCode === null) {
        return {
          suggestedCode: '',
          shouldChangeParent: true,
          message:
            'Maximum children reached (999). Cannot suggest higher parent level.',
        };
      }

      const newSuggestion = this.suggestNextCode(accounts, grandParentCode);

      return {
        suggestedCode: newSuggestion.suggestedCode,
        shouldChangeParent: true,
        newParentCode: grandParentCode,
        message: `Parent "${parentCode}" has reached maximum children (999). Suggested new parent: "${grandParentCode}"`,
      };
    }

    return {
      suggestedCode: `${parentCode}.${nextSegment}`,
      shouldChangeParent: false,
    };
  }

  static validateAccount(
    accounts: Account[],
    codigo: string,
    nome: string,
    tipo: AccountType,
    aceita_lancamentos: boolean,
    parentCode: string | null,
  ): ValidationError[] {
    const errors: ValidationError[] = [];

    if (!codigo.trim()) {
      errors.push({field: 'codigo', message: 'Code is required'});
    }

    if (!nome.trim()) {
      errors.push({field: 'nome', message: 'Name is required'});
    }

    if (this.codeExists(accounts, codigo)) {
      errors.push({field: 'codigo', message: 'Code already exists'});
    }

    const codeParts = this.getCodeParts(codigo);
    for (const part of codeParts) {
      const segment = parseInt(part, 10);
      if (isNaN(segment) || !this.isValidSegment(segment)) {
        errors.push({
          field: 'codigo',
          message: 'Each code segment must be between 1 and 999',
        });
        break;
      }
    }

    if (parentCode) {
      const parent = this.findAccountByCode(accounts, parentCode);
      if (!parent) {
        errors.push({field: 'parent', message: 'Parent account not found'});
      } else {
        if (parent.aceita_lancamentos) {
          errors.push({
            field: 'parent',
            message: 'Parent account accepts transactions and cannot have children',
          });
        }

        if (parent.tipo !== tipo) {
          errors.push({
            field: 'tipo',
            message: `Account type must match parent type: ${parent.tipo}`,
          });
        }

        const expectedPrefix = `${parentCode}.`;
        if (!codigo.startsWith(expectedPrefix)) {
          errors.push({
            field: 'codigo',
            message: `Code must start with "${expectedPrefix}" for this parent`,
          });
        }
      }
    }

    return errors;
  }

  static addAccount(
    accounts: Account[],
    newAccount: Account,
    parentCode: string | null,
  ): Account[] {
    if (!parentCode) {
      return [...accounts, newAccount];
    }

    const addToParent = (accountList: Account[]): Account[] => {
      return accountList.map(account => {
        if (account.codigo === parentCode) {
          return {
            ...account,
            subcontas: [...(account.subcontas || []), newAccount],
          };
        }
        if (account.subcontas) {
          return {
            ...account,
            subcontas: addToParent(account.subcontas),
          };
        }
        return account;
      });
    };

    return addToParent(accounts);
  }

  static deleteAccount(accounts: Account[], code: string): Account[] {
    return accounts
      .filter(account => account.codigo !== code)
      .map(account => {
        if (account.subcontas) {
          return {
            ...account,
            subcontas: this.deleteAccount(account.subcontas, code),
          };
        }
        return account;
      });
  }

  static searchAccounts(accounts: Account[], searchTerm: string): Account[] {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return accounts;

    const matchesSearch = (account: Account): boolean => {
      return (
        account.nome.toLowerCase().includes(term) ||
        account.codigo.toLowerCase().includes(term)
      );
    };

    const filterAccounts = (accountList: Account[]): Account[] => {
      const filtered: Account[] = [];

      for (const account of accountList) {
        const matches = matchesSearch(account);
        const filteredSubcontas = account.subcontas
          ? filterAccounts(account.subcontas)
          : [];

        if (matches || filteredSubcontas.length > 0) {
          filtered.push({
            ...account,
            subcontas: filteredSubcontas.length > 0 ? filteredSubcontas : account.subcontas,
          });
        }
      }

      return filtered;
    };

    return filterAccounts(accounts);
  }

  static canDeleteAccount(accounts: Account[], code: string): {canDelete: boolean; reason?: string} {
    const account = this.findAccountByCode(accounts, code);
    
    if (!account) {
      return {canDelete: false, reason: 'Account not found'};
    }

    if (account.subcontas && account.subcontas.length > 0) {
      return {
        canDelete: false,
        reason: 'Cannot delete account with sub-accounts. Delete children first.',
      };
    }

    return {canDelete: true};
  }
}
