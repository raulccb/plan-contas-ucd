import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import {useTheme} from '../context/ThemeContext';
import {useAccounts} from '../context/AccountContext';
import {AccountItem} from '../components/AccountItem';
import {AccountService} from '../services/AccountService';
import {StackNavigationProp} from '@react-navigation/stack';
import {RootStackParamList} from '../navigation/types';

type HomeScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'Home'
>;

interface HomeScreenProps {
  navigation: HomeScreenNavigationProp;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({navigation}) => {
  const {theme, isDark, toggleTheme} = useTheme();
  const {accounts, loading} = useAccounts();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredAccounts = searchTerm
    ? AccountService.searchAccounts(accounts, searchTerm)
    : accounts;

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
    },
    headerTop: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
    },
    title: {
      fontSize: 28,
      fontWeight: 'bold',
      color: theme.colors.text,
    },
    themeButton: {
      padding: 8,
      borderRadius: 8,
      backgroundColor: theme.colors.primary + '20',
    },
    themeButtonText: {
      fontSize: 20,
    },
    searchContainer: {
      backgroundColor: theme.colors.searchBackground,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 8,
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    searchIcon: {
      fontSize: 16,
      marginRight: 8,
      color: theme.colors.textSecondary,
    },
    searchInput: {
      flex: 1,
      fontSize: 16,
      color: theme.colors.text,
      padding: 0,
    },
    addButton: {
      backgroundColor: theme.colors.buttonPrimary,
      borderRadius: 10,
      padding: 14,
      alignItems: 'center',
    },
    addButtonText: {
      color: theme.colors.buttonText,
      fontSize: 16,
      fontWeight: '600',
    },
    content: {
      flex: 1,
      paddingHorizontal: 16,
    },
    listContainer: {
      paddingVertical: 16,
    },
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 60,
    },
    emptyText: {
      fontSize: 16,
      color: theme.colors.textSecondary,
      textAlign: 'center',
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
  });

  if (loading) {
    return (
      <View style={styles.container}>
        <StatusBar
          barStyle={isDark ? 'light-content' : 'dark-content'}
          backgroundColor={theme.colors.background}
        />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={theme.colors.card}
      />
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.title}>Plano de Contas</Text>
          <TouchableOpacity
            style={styles.themeButton}
            onPress={toggleTheme}>
            <Text style={styles.themeButtonText}>
              {isDark ? '☀️' : '🌙'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search by name or code..."
            placeholderTextColor={theme.colors.textSecondary}
            value={searchTerm}
            onChangeText={setSearchTerm}
          />
        </View>

        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('AddAccount')}>
          <Text style={styles.addButtonText}>+ Add Account</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {filteredAccounts.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              {searchTerm
                ? 'No accounts found matching your search'
                : 'No accounts yet.\nTap "Add Account" to create your first account.'}
            </Text>
          </View>
        ) : (
          <FlatList
            data={filteredAccounts}
            renderItem={({item}) => <AccountItem account={item} level={0} />}
            keyExtractor={item => item.codigo}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
    </View>
  );
};
