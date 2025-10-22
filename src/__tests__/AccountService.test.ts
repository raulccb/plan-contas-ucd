import {AccountService} from '../services/AccountService';
import {Account, AccountType} from '../types/Account';

describe('AccountService', () => {
  const mockAccounts: Account[] = [
    {
      codigo: '1',
      nome: 'Receitas',
      tipo: 'Receita',
      aceita_lancamentos: false,
      subcontas: [
        {
          codigo: '1.1',
          nome: 'Taxa condominial',
          tipo: 'Receita',
          aceita_lancamentos: true,
        },
        {
          codigo: '1.2',
          nome: 'Reserva',
          tipo: 'Receita',
          aceita_lancamentos: false,
          subcontas: [
            {
              codigo: '1.2.1',
              nome: 'Reserva A',
              tipo: 'Receita',
              aceita_lancamentos: true,
            },
            {
              codigo: '1.2.5',
              nome: 'Reserva E',
              tipo: 'Receita',
              aceita_lancamentos: true,
            },
          ],
        },
      ],
    },
    {
      codigo: '2',
      nome: 'Despesas',
      tipo: 'Despesa',
      aceita_lancamentos: false,
    },
  ];

  describe('findAccountByCode', () => {
    it('should find root level account', () => {
      const result = AccountService.findAccountByCode(mockAccounts, '1');
      expect(result).not.toBeNull();
      expect(result?.nome).toBe('Receitas');
    });

    it('should find nested account', () => {
      const result = AccountService.findAccountByCode(mockAccounts, '1.2.1');
      expect(result).not.toBeNull();
      expect(result?.nome).toBe('Reserva A');
    });

    it('should return null for non-existent account', () => {
      const result = AccountService.findAccountByCode(mockAccounts, '999');
      expect(result).toBeNull();
    });
  });

  describe('codeExists', () => {
    it('should return true for existing code', () => {
      expect(AccountService.codeExists(mockAccounts, '1.2.1')).toBe(true);
    });

    it('should return false for non-existing code', () => {
      expect(AccountService.codeExists(mockAccounts, '3')).toBe(false);
    });
  });

  describe('getCodeParts', () => {
    it('should split code into parts', () => {
      expect(AccountService.getCodeParts('1.2.3')).toEqual(['1', '2', '3']);
      expect(AccountService.getCodeParts('1')).toEqual(['1']);
    });
  });

  describe('getParentCode', () => {
    it('should return parent code', () => {
      expect(AccountService.getParentCode('1.2.3')).toBe('1.2');
      expect(AccountService.getParentCode('1.2')).toBe('1');
    });

    it('should return null for root level', () => {
      expect(AccountService.getParentCode('1')).toBeNull();
    });
  });

  describe('getLastSegment', () => {
    it('should return last segment as number', () => {
      expect(AccountService.getLastSegment('1.2.5')).toBe(5);
      expect(AccountService.getLastSegment('1')).toBe(1);
    });
  });

  describe('isValidSegment', () => {
    it('should validate segment range', () => {
      expect(AccountService.isValidSegment(1)).toBe(true);
      expect(AccountService.isValidSegment(999)).toBe(true);
      expect(AccountService.isValidSegment(500)).toBe(true);
      expect(AccountService.isValidSegment(0)).toBe(false);
      expect(AccountService.isValidSegment(1000)).toBe(false);
    });
  });

  describe('suggestNextCode - Scenario 1', () => {
    it('should suggest next child code when parent has children', () => {
      const result = AccountService.suggestNextCode(mockAccounts, '1.2');
      expect(result.suggestedCode).toBe('1.2.6');
      expect(result.shouldChangeParent).toBe(false);
    });

    it('should suggest first child when parent has no children', () => {
      const result = AccountService.suggestNextCode(mockAccounts, '2');
      expect(result.suggestedCode).toBe('2.1');
      expect(result.shouldChangeParent).toBe(false);
    });
  });

  describe('suggestNextCode - Scenario 2', () => {
    it('should suggest changing parent when max children reached', () => {
      const accountsWith999: Account[] = [
        {
          codigo: '1',
          nome: 'Receitas',
          tipo: 'Receita',
          aceita_lancamentos: false,
          subcontas: [
            {
              codigo: '1.2',
              nome: 'Reserva',
              tipo: 'Receita',
              aceita_lancamentos: false,
              subcontas: [
                {
                  codigo: '1.2.999',
                  nome: 'Last',
                  tipo: 'Receita',
                  aceita_lancamentos: true,
                },
              ],
            },
          ],
        },
      ];

      const result = AccountService.suggestNextCode(accountsWith999, '1.2');
      expect(result.shouldChangeParent).toBe(true);
      expect(result.newParentCode).toBe('1');
      expect(result.message).toContain('999');
    });
  });

  describe('suggestNextCode - Root level', () => {
    it('should suggest next root code', () => {
      const result = AccountService.suggestNextCode(mockAccounts, null);
      expect(result.suggestedCode).toBe('3');
      expect(result.shouldChangeParent).toBe(false);
    });

    it('should suggest 1 for empty accounts', () => {
      const result = AccountService.suggestNextCode([], null);
      expect(result.suggestedCode).toBe('1');
    });
  });

  describe('validateAccount', () => {
    it('should validate required fields', () => {
      const errors = AccountService.validateAccount(
        mockAccounts,
        '',
        '',
        'Receita',
        false,
        null,
      );
      expect(errors.length).toBeGreaterThan(0);
      expect(errors.some(e => e.field === 'codigo')).toBe(true);
      expect(errors.some(e => e.field === 'nome')).toBe(true);
    });

    it('should reject duplicate codes', () => {
      const errors = AccountService.validateAccount(
        mockAccounts,
        '1.2.1',
        'Duplicate',
        'Receita',
        false,
        '1.2',
      );
      expect(errors.some(e => e.message.includes('already exists'))).toBe(true);
    });

    it('should reject invalid segment values', () => {
      const errors = AccountService.validateAccount(
        mockAccounts,
        '1.1000',
        'Test',
        'Receita',
        false,
        '1',
      );
      expect(errors.some(e => e.message.includes('1 and 999'))).toBe(true);
    });

    it('should enforce same type as parent', () => {
      const errors = AccountService.validateAccount(
        mockAccounts,
        '1.99',
        'Test',
        'Despesa',
        false,
        '1',
      );
      expect(errors.some(e => e.field === 'tipo')).toBe(true);
    });

    it('should reject parent that accepts transactions', () => {
      const errors = AccountService.validateAccount(
        mockAccounts,
        '1.1.1',
        'Test',
        'Receita',
        false,
        '1.1',
      );
      expect(
        errors.some(e => e.message.includes('accepts transactions')),
      ).toBe(true);
    });

    it('should enforce code prefix matches parent', () => {
      const errors = AccountService.validateAccount(
        mockAccounts,
        '2.1',
        'Test',
        'Receita',
        false,
        '1',
      );
      expect(errors.some(e => e.message.includes('must start with'))).toBe(
        true,
      );
    });
  });

  describe('addAccount', () => {
    it('should add root level account', () => {
      const newAccount: Account = {
        codigo: '3',
        nome: 'New Root',
        tipo: 'Receita',
        aceita_lancamentos: false,
      };
      const result = AccountService.addAccount(mockAccounts, newAccount, null);
      expect(result.length).toBe(3);
      expect(result[2].codigo).toBe('3');
    });

    it('should add child account', () => {
      const newAccount: Account = {
        codigo: '1.3',
        nome: 'New Child',
        tipo: 'Receita',
        aceita_lancamentos: true,
      };
      const result = AccountService.addAccount(mockAccounts, newAccount, '1');
      const parent = AccountService.findAccountByCode(result, '1');
      expect(parent?.subcontas?.length).toBe(3);
    });
  });

  describe('deleteAccount', () => {
    it('should delete account', () => {
      const result = AccountService.deleteAccount(mockAccounts, '1.1');
      const deleted = AccountService.findAccountByCode(result, '1.1');
      expect(deleted).toBeNull();
    });

    it('should delete nested account', () => {
      const result = AccountService.deleteAccount(mockAccounts, '1.2.1');
      const deleted = AccountService.findAccountByCode(result, '1.2.1');
      expect(deleted).toBeNull();
    });
  });

  describe('canDeleteAccount', () => {
    it('should allow deleting account without children', () => {
      const result = AccountService.canDeleteAccount(mockAccounts, '1.1');
      expect(result.canDelete).toBe(true);
    });

    it('should prevent deleting account with children', () => {
      const result = AccountService.canDeleteAccount(mockAccounts, '1.2');
      expect(result.canDelete).toBe(false);
      expect(result.reason).toContain('sub-accounts');
    });
  });

  describe('searchAccounts', () => {
    it('should find accounts by name', () => {
      const result = AccountService.searchAccounts(mockAccounts, 'condominial');
      expect(result.length).toBeGreaterThan(0);
    });

    it('should find accounts by code', () => {
      const result = AccountService.searchAccounts(mockAccounts, '1.2');
      expect(result.length).toBeGreaterThan(0);
    });

    it('should return all accounts for empty search', () => {
      const result = AccountService.searchAccounts(mockAccounts, '');
      expect(result).toEqual(mockAccounts);
    });

    it('should be case insensitive', () => {
      const result = AccountService.searchAccounts(mockAccounts, 'RECEITAS');
      expect(result.length).toBeGreaterThan(0);
    });
  });
});
