import React, {
  createContext,
  useState,
  useContext,
  ReactNode,
  useEffect,
} from 'react';
import {Account} from '../types/Account';
import {StorageService} from '../services/StorageService';
import {AccountService} from '../services/AccountService';

interface AccountContextType {
  accounts: Account[];
  loading: boolean;
  addAccount: (account: Account, parentCode: string | null) => Promise<void>;
  deleteAccount: (code: string) => Promise<void>;
  refreshAccounts: () => Promise<void>;
}

const AccountContext = createContext<AccountContextType | undefined>(
  undefined,
);

export const AccountProvider: React.FC<{children: ReactNode}> = ({
  children,
}) => {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAccounts = async () => {
    try {
      setLoading(true);
      const loadedAccounts = await StorageService.loadAccounts();
      setAccounts(loadedAccounts);
    } catch (error) {
      console.error('Failed to load accounts:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAccounts();
  }, []);

  const addAccount = async (
    account: Account,
    parentCode: string | null,
  ): Promise<void> => {
    const updatedAccounts = AccountService.addAccount(
      accounts,
      account,
      parentCode,
    );
    setAccounts(updatedAccounts);
    await StorageService.saveAccounts(updatedAccounts);
  };

  const deleteAccount = async (code: string): Promise<void> => {
    const updatedAccounts = AccountService.deleteAccount(accounts, code);
    setAccounts(updatedAccounts);
    await StorageService.saveAccounts(updatedAccounts);
  };

  const refreshAccounts = async (): Promise<void> => {
    await loadAccounts();
  };

  return (
    <AccountContext.Provider
      value={{
        accounts,
        loading,
        addAccount,
        deleteAccount,
        refreshAccounts,
      }}>
      {children}
    </AccountContext.Provider>
  );
};

export const useAccounts = (): AccountContextType => {
  const context = useContext(AccountContext);
  if (!context) {
    throw new Error('useAccounts must be used within AccountProvider');
  }
  return context;
};
