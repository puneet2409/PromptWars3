# Security Policy

## Threat model

Shadow runs entirely on a user's Android device. It collects no PII, has no accounts, and makes no network requests at runtime. The threat surface is therefore restricted to:

1. **Bad input.** Malformed or adversarial values reaching the calculator. Mitigated by `utils/inputValidation.ts`, which never throws and always clamps to safe bounds.
2. **Stored data integrity.** Corrupted `AsyncStorage` JSON. Mitigated by defensive `JSON.parse` in `utils/tracking.ts:loadHistory` — corrupt or non-array values resolve to `[]` rather than crashing.
3. **Supply chain.** Third-party packages. Mitigated by minimal dependencies (Expo, React Native, AsyncStorage, safe-area-context, expo-router, expo-status-bar) and pinned versions in `package.json`.

## Architecture decisions that contribute to security

- **Zero permissions** in `app.json`. The app has no `INTERNET`, no `ACCESS_NETWORK_STATE`, no `READ_EXTERNAL_STORAGE`, no `CAMERA`, no `LOCATION`. Android's manifest will declare an empty permission set.
- **No network code path.** There is no `fetch`, no `XMLHttpRequest`, no `WebSocket`, no analytics SDK, no crash reporter. A grep for these terms in the codebase returns nothing.
- **No `eval` or dynamic code.** ESLint blocks `no-eval` and `no-implied-eval`. The `@typescript-eslint/no-explicit-any` rule keeps types honest.
- **Storage scope.** Only the rolling 52-week snapshot history is persisted. Snapshots are aggregate kg CO₂ values per category — they are not reverse-mappable to individual habits or PII.
- **Input validation.** All user input passes through `utils/inputValidation.ts` validators that return a typed `ValidationResult<T>` rather than throwing. Out-of-range values are clamped to `LIMITS` (defined in `constants/limits.ts`), and non-finite values are rejected.

## Reporting a vulnerability

This is a competition submission and is not under active maintenance. If you spot a security issue in the code, please open an issue on the GitHub repository with the details.
