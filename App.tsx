import React from 'react';
import {ThemeProvider} from './src/context/ThemeContext';
import {AccountProvider} from './src/context/AccountContext';
import {AppNavigator} from './src/navigation/AppNavigator';

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AccountProvider>
        <AppNavigator />
      </AccountProvider>
    </ThemeProvider>
  );
};

export default App;
