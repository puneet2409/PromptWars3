/**
 * Jest setup — runs after the testing framework is installed in each test environment.
 * Mocks platform-specific modules so component tests do not require a real device.
 */
import '@testing-library/jest-native/extend-expect';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);
