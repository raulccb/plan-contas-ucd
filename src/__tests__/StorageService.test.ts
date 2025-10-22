import {StorageService} from '../services/StorageService';
import {Account} from '../types/Account';
import AsyncStorage from '@react-native-async-storage/async-storage';

describe('StorageService', () => {
  beforeEach(() => {
    AsyncStorage.clear();
  });

  const mockAccounts: Account[] = [
    {
      codigo: '1',
      nome: 'Receitas',
      tipo: 'Receita',
      aceita_lancamentos: false,
    },
  ];

  describe('saveAccounts', () => {
    it('should save accounts to storage', async () => {
      await StorageService.saveAccounts(mockAccounts);
      const stored = await AsyncStorage.getItem('@plano_de_contas');
      expect(stored).toBeTruthy();
      expect(JSON.parse(stored!)).toEqual(mockAccounts);
    });
  });

  describe('loadAccounts', () => {
    it('should load accounts from storage', async () => {
      await AsyncStorage.setItem(
        '@plano_de_contas',
        JSON.stringify(mockAccounts),
      );
      const result = await StorageService.loadAccounts();
      expect(result).toEqual(mockAccounts);
    });

    it('should return empty array when no data', async () => {
      const result = await StorageService.loadAccounts();
      expect(result).toEqual([]);
    });
  });

  describe('clearAccounts', () => {
    it('should clear accounts from storage', async () => {
      await AsyncStorage.setItem(
        '@plano_de_contas',
        JSON.stringify(mockAccounts),
      );
      await StorageService.clearAccounts();
      const stored = await AsyncStorage.getItem('@plano_de_contas');
      expect(stored).toBeNull();
    });
  });
});
