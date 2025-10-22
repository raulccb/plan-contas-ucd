# Plano de Contas - React Native App

## Project Overview

A complete React Native mobile application for managing hierarchical chart of accounts (Plano de Contas) built with TypeScript, without Expo. The app runs on iOS and Android platforms and stores all data locally on the device using AsyncStorage.

## Current State

**Status**: Complete and ready for local development
**Last Updated**: October 22, 2025
**Test Status**: All 35 unit tests passing ✅

## Key Features Implemented

### Core Functionality
- ✅ Hierarchical account structure with unlimited nesting levels
- ✅ Add new accounts with smart code generation
- ✅ Delete accounts with validation (cannot delete accounts with children)
- ✅ Search functionality by account name or code
- ✅ Dark and light theme support with toggle
- ✅ Local data persistence using AsyncStorage
- ✅ Full TypeScript type safety

### Business Logic Rules
1. **Code Generation**: Automatic suggestion of next code (largest child + 1)
2. **Code Segments**: Each segment must be 1-999 (e.g., 1.2.999 valid, 1.2.1000 invalid)
3. **Maximum Children Handling**: When parent reaches 999 children, suggests grandparent level
4. **Duplicate Prevention**: All account codes must be unique
5. **Type Consistency**: Children must match parent's type (Receita/Despesa)
6. **Transaction Accounts**: Accounts with `aceita_lancamentos=true` cannot have children
7. **Parent Validation**: Only accounts without `aceita_lancamentos` can be parents
8. **Delete Protection**: Cannot delete accounts that have sub-accounts

## Project Structure

```
PlanoDeContasApp/
├── src/
│   ├── components/          # Reusable UI components
│   │   └── AccountItem.tsx  # Hierarchical account display with delete
│   ├── context/             # React Context providers
│   │   ├── AccountContext.tsx  # Account data management
│   │   └── ThemeContext.tsx    # Theme management
│   ├── data/
│   │   └── seedData.ts      # Initial sample accounts
│   ├── navigation/
│   │   ├── AppNavigator.tsx # React Navigation stack
│   │   └── types.ts         # Navigation type definitions
│   ├── screens/
│   │   ├── HomeScreen.tsx   # Main list view with search
│   │   └── AddAccountScreen.tsx  # Add new account form
│   ├── services/
│   │   ├── AccountService.ts   # Business logic & validation
│   │   └── StorageService.ts   # AsyncStorage wrapper
│   ├── theme/
│   │   └── themes.ts        # Dark and light theme definitions
│   ├── types/
│   │   ├── Account.ts       # Account type definitions
│   │   └── Theme.ts         # Theme type definitions
│   └── __tests__/
│       ├── AccountService.test.ts  # Business logic tests
│       └── StorageService.test.ts  # Storage tests
├── App.tsx                  # Root component
├── index.js                 # Entry point
└── package.json
```

## Technologies Used

- **React Native** 0.73.6 (bare project, no Expo)
- **TypeScript** 5.3.3
- **React Navigation** 6.x (Stack Navigator)
- **AsyncStorage** for local data persistence
- **Jest** + React Native Testing Library for unit tests
- **React Native Vector Icons** for UI icons

## Development Setup

**⚠️ Important**: This is a bare React Native project that requires native development tools to build and run. Replit can only run the unit tests.

### Prerequisites
- Node.js 18+
- Xcode 14+ (macOS, for iOS)
- Android Studio (for Android)
- CocoaPods (iOS dependencies)
- JDK 11+ (Android)

### Local Setup Instructions

1. **Clone/Download** the project files to your local machine

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **iOS Setup** (macOS only):
   ```bash
   cd ios
   pod install
   cd ..
   ```

4. **Run on iOS**:
   ```bash
   npm run ios
   ```

5. **Run on Android**:
   ```bash
   npm run android
   ```

6. **Run tests**:
   ```bash
   npm test
   ```

## Testing

- **Unit Tests**: 35 tests covering all business logic
- **Test Coverage**: AccountService (validation, code generation, search, delete)
- **Test Coverage**: StorageService (save, load, clear)
- **All Tests Passing**: ✅

### Test Scenarios Covered
- Code generation for various parent levels
- Maximum children (999) handling with parent change suggestion
- Validation rules enforcement
- Duplicate code detection
- Type consistency validation
- Delete validation (prevents deleting accounts with children)
- Search functionality (case-insensitive, by name and code)

## Known Limitations

1. **No Backend**: All data is stored locally on the device
2. **No Cloud Sync**: Data is not synchronized across devices
3. **No Export/Import**: Future enhancement to export/import account data
4. **No Account Editing**: Currently only supports add and delete (edit can be added later)
5. **Cannot Run in Replit**: Requires Xcode/Android Studio for native builds

## Recent Changes

### October 22, 2025
- Initial project creation with complete feature set
- Implemented all business logic and validation rules
- Created comprehensive unit test suite (35 tests)
- Fixed critical bug in delete validation (AccountItem now passes correct accounts array)
- Added dark/light theme support
- Documented project structure and setup instructions

## User Preferences

None documented yet.

## Architecture Decisions

1. **Context API**: Used React Context for global state (accounts, theme) instead of Redux for simplicity
2. **AsyncStorage**: Chosen for local persistence as it's the standard for React Native
3. **Service Layer**: Separated business logic into AccountService for testability and reusability
4. **Validation**: All validation rules centralized in AccountService.validateAccount
5. **Code Generation**: Implemented smart code suggestion with fallback to grandparent when max reached
6. **React Navigation**: Used Stack Navigator for simple two-screen navigation

## Future Enhancements

- Account editing functionality
- Data export/import (JSON format)
- Account reordering/reorganization
- Transaction history tracking
- Data backup to cloud storage
- Account usage analytics
- Bulk operations (move multiple accounts)
