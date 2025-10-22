import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import {Account} from '../types/Account';
import {useTheme} from '../context/ThemeContext';
import {useAccounts} from '../context/AccountContext';
import {AccountService} from '../services/AccountService';

interface AccountItemProps {
  account: Account;
  level: number;
}

export const AccountItem: React.FC<AccountItemProps> = ({account, level}) => {
  const {theme} = useTheme();
  const {accounts, deleteAccount} = useAccounts();
  const [expanded, setExpanded] = useState(false);

  const hasChildren = account.subcontas && account.subcontas.length > 0;

  const handleDelete = () => {
    const {canDelete, reason} = AccountService.canDeleteAccount(
      accounts,
      account.codigo,
    );

    if (!canDelete) {
      Alert.alert('Cannot Delete', reason || 'Unknown error');
      return;
    }

    Alert.alert(
      'Confirm Delete',
      `Are you sure you want to delete "${account.nome}" (${account.codigo})?`,
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteAccount(account.codigo),
        },
      ],
    );
  };

  const styles = StyleSheet.create({
    container: {
      marginLeft: level * 20,
      marginVertical: 4,
    },
    accountCard: {
      backgroundColor: theme.colors.card,
      borderRadius: 8,
      padding: 12,
      borderLeftWidth: 4,
      borderLeftColor:
        account.tipo === 'Receita'
          ? theme.colors.receita
          : theme.colors.despesa,
      shadowColor: theme.colors.shadow,
      shadowOffset: {width: 0, height: 1},
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 2,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    accountInfo: {
      flex: 1,
    },
    accountCode: {
      fontSize: 12,
      color: theme.colors.textSecondary,
      fontWeight: '600',
    },
    accountName: {
      fontSize: 16,
      color: theme.colors.text,
      fontWeight: '500',
      marginTop: 4,
    },
    accountType: {
      fontSize: 12,
      color:
        account.tipo === 'Receita'
          ? theme.colors.receita
          : theme.colors.despesa,
      marginTop: 2,
    },
    badges: {
      flexDirection: 'row',
      marginTop: 6,
      gap: 6,
    },
    badge: {
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 4,
      backgroundColor: theme.colors.primary + '20',
    },
    badgeText: {
      fontSize: 10,
      color: theme.colors.primary,
      fontWeight: '600',
    },
    actions: {
      flexDirection: 'row',
      gap: 8,
    },
    deleteButton: {
      padding: 8,
    },
    deleteText: {
      color: theme.colors.error,
      fontSize: 14,
      fontWeight: '600',
    },
    expandButton: {
      padding: 8,
    },
    expandText: {
      color: theme.colors.primary,
      fontSize: 14,
      fontWeight: '600',
    },
  });

  return (
    <View style={styles.container}>
      <View style={styles.accountCard}>
        <View style={styles.header}>
          <View style={styles.accountInfo}>
            <Text style={styles.accountCode}>{account.codigo}</Text>
            <Text style={styles.accountName}>{account.nome}</Text>
            <Text style={styles.accountType}>{account.tipo}</Text>
            <View style={styles.badges}>
              {account.aceita_lancamentos && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>Accepts Transactions</Text>
                </View>
              )}
              {hasChildren && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    {account.subcontas?.length} children
                  </Text>
                </View>
              )}
            </View>
          </View>
          <View style={styles.actions}>
            {hasChildren && (
              <TouchableOpacity
                style={styles.expandButton}
                onPress={() => setExpanded(!expanded)}>
                <Text style={styles.expandText}>
                  {expanded ? '▼' : '►'}
                </Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
              <Text style={styles.deleteText}>🗑</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {expanded && hasChildren && (
        <View>
          {account.subcontas?.map(subAccount => (
            <AccountItem
              key={subAccount.codigo}
              account={subAccount}
              level={level + 1}
            />
          ))}
        </View>
      )}
    </View>
  );
};
