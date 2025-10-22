import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  StatusBar,
} from 'react-native';
import {useTheme} from '../context/ThemeContext';
import {useAccounts} from '../context/AccountContext';
import {AccountService} from '../services/AccountService';
import {Account, AccountType} from '../types/Account';
import {StackNavigationProp} from '@react-navigation/stack';
import {RootStackParamList} from '../navigation/types';

type AddAccountScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'AddAccount'
>;

interface AddAccountScreenProps {
  navigation: AddAccountScreenNavigationProp;
}

export const AddAccountScreen: React.FC<AddAccountScreenProps> = ({
  navigation,
}) => {
  const {theme, isDark} = useTheme();
  const {accounts, addAccount} = useAccounts();

  const [codigo, setCodigo] = useState('');
  const [nome, setNome] = useState('');
  const [tipo, setTipo] = useState<AccountType>('Receita');
  const [aceitaLancamentos, setAceitaLancamentos] = useState(false);
  const [parentCode, setParentCode] = useState<string | null>(null);
  const [suggestedParent, setSuggestedParent] = useState<string>('');

  const allAccounts = AccountService.getAllAccounts(accounts);
  const parentableAccounts = allAccounts.filter(acc => !acc.aceita_lancamentos);

  useEffect(() => {
    const suggestion = AccountService.suggestNextCode(accounts, parentCode);

    if (suggestion.shouldChangeParent && suggestion.newParentCode) {
      Alert.alert(
        'Parent Change Suggested',
        suggestion.message ||
          `Parent "${parentCode}" has reached maximum children. Consider using parent "${suggestion.newParentCode}"`,
        [
          {text: 'Keep Current', style: 'cancel'},
          {
            text: 'Change Parent',
            onPress: () => {
              setParentCode(suggestion.newParentCode || null);
              setSuggestedParent(suggestion.newParentCode || '');
            },
          },
        ],
      );
    }

    if (suggestion.suggestedCode) {
      setCodigo(suggestion.suggestedCode);
    }
  }, [parentCode, accounts]);

  const handleSubmit = async () => {
    const errors = AccountService.validateAccount(
      accounts,
      codigo,
      nome,
      tipo,
      aceitaLancamentos,
      parentCode,
    );

    if (errors.length > 0) {
      Alert.alert('Validation Error', errors.map(e => e.message).join('\n'));
      return;
    }

    const newAccount: Account = {
      codigo,
      nome,
      tipo,
      aceita_lancamentos: aceitaLancamentos,
      subcontas: [],
    };

    try {
      await addAccount(newAccount, parentCode);
      Alert.alert('Success', 'Account created successfully', [
        {text: 'OK', onPress: () => navigation.goBack()},
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to create account');
    }
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    header: {
      backgroundColor: theme.colors.card,
      paddingTop: 50,
      paddingBottom: 16,
      paddingHorizontal: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
      flexDirection: 'row',
      alignItems: 'center',
    },
    backButton: {
      padding: 8,
      marginRight: 12,
    },
    backButtonText: {
      fontSize: 18,
      color: theme.colors.primary,
    },
    headerTitle: {
      fontSize: 20,
      fontWeight: '600',
      color: theme.colors.text,
    },
    content: {
      flex: 1,
      padding: 16,
    },
    section: {
      marginBottom: 24,
    },
    label: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.colors.text,
      marginBottom: 8,
    },
    input: {
      backgroundColor: theme.colors.inputBackground,
      borderWidth: 1,
      borderColor: theme.colors.inputBorder,
      borderRadius: 8,
      paddingHorizontal: 12,
      paddingVertical: 10,
      fontSize: 16,
      color: theme.colors.text,
    },
    pickerContainer: {
      backgroundColor: theme.colors.inputBackground,
      borderWidth: 1,
      borderColor: theme.colors.inputBorder,
      borderRadius: 8,
      overflow: 'hidden',
    },
    pickerButton: {
      paddingHorizontal: 12,
      paddingVertical: 12,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    pickerButtonText: {
      fontSize: 16,
      color: theme.colors.text,
    },
    pickerOptions: {
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
    },
    pickerOption: {
      paddingHorizontal: 12,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    pickerOptionText: {
      fontSize: 14,
      color: theme.colors.text,
    },
    typeButtons: {
      flexDirection: 'row',
      gap: 12,
    },
    typeButton: {
      flex: 1,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 8,
      borderWidth: 2,
      borderColor: theme.colors.border,
      alignItems: 'center',
    },
    typeButtonActive: {
      borderColor: theme.colors.primary,
      backgroundColor: theme.colors.primary + '20',
    },
    typeButtonText: {
      fontSize: 16,
      color: theme.colors.text,
      fontWeight: '500',
    },
    checkboxContainer: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    checkbox: {
      width: 24,
      height: 24,
      borderRadius: 4,
      borderWidth: 2,
      borderColor: theme.colors.border,
      marginRight: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    checkboxActive: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },
    checkboxText: {
      color: theme.colors.buttonText,
      fontSize: 16,
      fontWeight: 'bold',
    },
    checkboxLabel: {
      fontSize: 16,
      color: theme.colors.text,
    },
    submitButton: {
      backgroundColor: theme.colors.buttonPrimary,
      borderRadius: 10,
      padding: 16,
      alignItems: 'center',
      marginTop: 24,
    },
    submitButtonText: {
      color: theme.colors.buttonText,
      fontSize: 18,
      fontWeight: '600',
    },
    hint: {
      fontSize: 12,
      color: theme.colors.textSecondary,
      marginTop: 4,
    },
  });

  const [showParentPicker, setShowParentPicker] = useState(false);

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={theme.colors.card}
      />
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add New Account</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.label}>Parent Account (Optional)</Text>
          <View style={styles.pickerContainer}>
            <TouchableOpacity
              style={styles.pickerButton}
              onPress={() => setShowParentPicker(!showParentPicker)}>
              <Text style={styles.pickerButtonText}>
                {parentCode || 'None (Root Level)'}
              </Text>
              <Text>{showParentPicker ? '▲' : '▼'}</Text>
            </TouchableOpacity>
            {showParentPicker && (
              <View style={styles.pickerOptions}>
                <TouchableOpacity
                  style={styles.pickerOption}
                  onPress={() => {
                    setParentCode(null);
                    setSuggestedParent('');
                    setShowParentPicker(false);
                  }}>
                  <Text style={styles.pickerOptionText}>
                    None (Root Level)
                  </Text>
                </TouchableOpacity>
                {parentableAccounts.map(acc => (
                  <TouchableOpacity
                    key={acc.codigo}
                    style={styles.pickerOption}
                    onPress={() => {
                      setParentCode(acc.codigo);
                      setSuggestedParent(acc.codigo);
                      setTipo(acc.tipo);
                      setShowParentPicker(false);
                    }}>
                    <Text style={styles.pickerOptionText}>
                      {acc.codigo} - {acc.nome}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
          <Text style={styles.hint}>
            Select a parent account or leave as root level
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Account Code</Text>
          <TextInput
            style={styles.input}
            value={codigo}
            onChangeText={setCodigo}
            placeholder="e.g., 1.2.3"
            placeholderTextColor={theme.colors.textSecondary}
          />
          <Text style={styles.hint}>
            Suggested based on parent. Each segment must be 1-999.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Account Name</Text>
          <TextInput
            style={styles.input}
            value={nome}
            onChangeText={setNome}
            placeholder="Enter account name"
            placeholderTextColor={theme.colors.textSecondary}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Account Type</Text>
          <View style={styles.typeButtons}>
            <TouchableOpacity
              style={[
                styles.typeButton,
                tipo === 'Receita' && styles.typeButtonActive,
              ]}
              onPress={() => setTipo('Receita')}
              disabled={!!parentCode}>
              <Text style={styles.typeButtonText}>Receita</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.typeButton,
                tipo === 'Despesa' && styles.typeButtonActive,
              ]}
              onPress={() => setTipo('Despesa')}
              disabled={!!parentCode}>
              <Text style={styles.typeButtonText}>Despesa</Text>
            </TouchableOpacity>
          </View>
          {parentCode && (
            <Text style={styles.hint}>
              Type is locked to match parent account
            </Text>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Accept Transactions</Text>
          <TouchableOpacity
            style={styles.checkboxContainer}
            onPress={() => setAceitaLancamentos(!aceitaLancamentos)}>
            <View
              style={[
                styles.checkbox,
                aceitaLancamentos && styles.checkboxActive,
              ]}>
              {aceitaLancamentos && (
                <Text style={styles.checkboxText}>✓</Text>
              )}
            </View>
            <Text style={styles.checkboxLabel}>
              This account can accept transactions
            </Text>
          </TouchableOpacity>
          <Text style={styles.hint}>
            Accounts that accept transactions cannot have children
          </Text>
        </View>

        <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
          <Text style={styles.submitButtonText}>Create Account</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};
