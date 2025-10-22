# Plano de Contas App

A React Native mobile application for managing hierarchical chart of accounts (Plano de Contas) with TypeScript, built without Expo.

## Features

- ✅ Hierarchical account structure with unlimited nesting levels
- ✅ Add and delete accounts with validation rules
- ✅ Smart code generation (largest child + 1 logic)
- ✅ Search functionality by name or code
- ✅ Dark and light theme support
- ✅ Local data persistence using AsyncStorage
- ✅ Comprehensive unit tests
- ✅ TypeScript for type safety

## Business Rules

1. **Code Generation**: When creating a child account, the system suggests the next available code (parent.maxChild+1)
2. **Code Segments**: Each code segment must be between 1 and 999 (e.g., 1.2.999 is valid, 1.2.1000 is not)
3. **Maximum Children**: If a parent reaches 999 children, the system suggests using the grandparent level
4. **No Duplicate Codes**: All account codes must be unique
5. **Type Consistency**: Child accounts must have the same type (Receita/Despesa) as their parent
6. **Transaction Accounts**: Accounts that accept transactions (aceita_lancamentos = true) cannot have children
7. **Parent Accounts**: Only accounts that don't accept transactions can be parents
8. **Delete Validation**: Cannot delete accounts that have children

## Prerequisites

### For Development

- **Node.js** 18 or higher
- **npm** or **yarn**
- **Xcode** 14+ (macOS only, for iOS development)
  - Command Line Tools installed
  - CocoaPods (`sudo gem install cocoapods`)
- **Android Studio** (for Android development)
  - Android SDK Platform 33 or higher
  - Android SDK Build-Tools
  - Android Emulator or physical device
- **JDK** 11 or newer (for Android)

## Installation

### 1. Install Dependencies

```bash
npm install
# or
yarn install
```

### 2. iOS Setup (macOS only)

```bash
cd ios
pod install
cd ..
```

### 3. Android Setup

Ensure you have Android Studio installed with the required SDK components.

## Running the App

### iOS

```bash
npm run ios
# or
yarn ios
```

To run on a specific simulator:

```bash
npx react-native run-ios --simulator="iPhone 15 Pro"
```

### Android

Start Android Emulator from Android Studio, then:

```bash
npm run android
# or
yarn android
```

### Start Metro Bundler

In a separate terminal:

```bash
npm start
# or
yarn start
```

## Running Tests

Run all unit tests:

```bash
npm test
# or
yarn test
```

Run tests in watch mode:

```bash
npm test -- --watch
```

Run tests with coverage:

```bash
npm test -- --coverage
```

## Project Structure

```
PlanoDeContasApp/
├── src/
│   ├── components/          # Reusable UI components
│   │   └── AccountItem.tsx  # Account list item with delete
│   ├── context/             # React Context providers
│   │   ├── AccountContext.tsx
│   │   └── ThemeContext.tsx
│   ├── data/                # Initial seed data
│   │   └── seedData.ts
│   ├── navigation/          # Navigation configuration
│   │   ├── AppNavigator.tsx
│   │   └── types.ts
│   ├── screens/             # App screens
│   │   ├── HomeScreen.tsx
│   │   └── AddAccountScreen.tsx
│   ├── services/            # Business logic
│   │   ├── AccountService.ts
│   │   └── StorageService.ts
│   ├── theme/               # Theme definitions
│   │   └── themes.ts
│   ├── types/               # TypeScript type definitions
│   │   ├── Account.ts
│   │   └── Theme.ts
│   └── __tests__/           # Unit tests
│       ├── AccountService.test.ts
│       └── StorageService.test.ts
├── android/                 # Android native code
├── ios/                     # iOS native code
├── App.tsx                  # Root component
├── index.js                 # Entry point
└── package.json
```

## Usage

### Home Screen

- View all accounts in a hierarchical tree structure
- Search accounts by name or code
- Toggle between dark and light themes
- Expand/collapse accounts with children
- Delete accounts (only those without children)

### Add Account Screen

1. **Select Parent Account** (optional): Choose a parent or leave as root level
2. **Account Code**: System suggests the next code, but you can modify it
3. **Account Name**: Enter the account name
4. **Account Type**: Select Receita or Despesa (locked to parent's type if parent selected)
5. **Accept Transactions**: Toggle whether this account can accept transactions

### Code Suggestion Examples

**Scenario 1**: Parent "1.2" has children up to "1.2.5"
- Suggested code: "1.2.6"

**Scenario 2**: Parent "1.2" has reached maximum (1.2.999)
- System suggests changing parent to "1" and suggests "1.3" (or next available)

## Technologies Used

- **React Native** 0.73.6
- **TypeScript** 5.3.3
- **React Navigation** 6.x (Stack Navigator)
- **AsyncStorage** for local persistence
- **Jest** for unit testing
- **React Native Testing Library** for component testing

## Development Notes

- This is a bare React Native project (no Expo)
- The app stores all data locally on the device
- No backend or cloud sync is implemented
- All validation rules are enforced client-side
- The app supports both iOS and Android platforms

## Troubleshooting

### iOS Build Issues

```bash
cd ios
pod deintegrate
pod install
cd ..
```

### Android Build Issues

```bash
cd android
./gradlew clean
cd ..
```

### Metro Bundler Cache

```bash
npm start -- --reset-cache
```

## License

This project is for educational/demonstration purposes.
