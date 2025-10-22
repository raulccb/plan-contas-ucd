import AsyncStorage from '@react-native-async-storage/async-storage';
import {Account} from '../types/Account';

const STORAGE_KEY = '@plano_de_contas';

export class StorageService {
  static async saveAccounts(accounts: Account[]): Promise<void> {
    try {
      const jsonValue = JSON.stringify(accounts);
      await AsyncStorage.setItem(STORAGE_KEY, jsonValue);
    } catch (error) {
      console.error('Error saving accounts:', error);
      throw new Error('Failed to save accounts');
    }
  }

  static async loadAccounts(): Promise<Account[]> {
    try {
      const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
      return jsonValue != null ? JSON.parse(jsonValue) : [];
    } catch (error) {
      console.error('Error loading accounts:', error);
      return [];
    }
  }

  static async clearAccounts(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing accounts:', error);
      throw new Error('Failed to clear accounts');
    }
  }
}
