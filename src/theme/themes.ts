import {Theme} from '../types/Theme';

export const lightTheme: Theme = {
  dark: false,
  colors: {
    primary: '#007AFF',
    background: '#F2F2F7',
    card: '#FFFFFF',
    text: '#000000',
    textSecondary: '#6B6B6B',
    border: '#C6C6C8',
    notification: '#FF3B30',
    error: '#FF3B30',
    success: '#34C759',
    warning: '#FF9500',
    receita: '#34C759',
    despesa: '#FF3B30',
    searchBackground: '#E5E5EA',
    buttonPrimary: '#007AFF',
    buttonText: '#FFFFFF',
    inputBackground: '#FFFFFF',
    inputBorder: '#C6C6C8',
    shadow: '#000000',
  },
};

export const darkTheme: Theme = {
  dark: true,
  colors: {
    primary: '#0A84FF',
    background: '#000000',
    card: '#1C1C1E',
    text: '#FFFFFF',
    textSecondary: '#AEAEB2',
    border: '#38383A',
    notification: '#FF453A',
    error: '#FF453A',
    success: '#32D74B',
    warning: '#FF9F0A',
    receita: '#32D74B',
    despesa: '#FF453A',
    searchBackground: '#38383A',
    buttonPrimary: '#0A84FF',
    buttonText: '#FFFFFF',
    inputBackground: '#1C1C1E',
    inputBorder: '#38383A',
    shadow: '#FFFFFF',
  },
};
