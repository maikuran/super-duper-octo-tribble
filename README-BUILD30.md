# Build 30 — Eclipsor signature art and GitHub account saves


- Eclipsor receives its signature eclipse armor, crown, wing veins, orbiting shards, and crescent tail.
- Player account profiles and encrypted account saves are stored separately in IndexedDB.
- The account identity uses PBKDF2-SHA-256 and AES-GCM. Game-state JSON is encrypted before it is written to GitHub.
- The account UUID, KDF salt, and encrypted verifier are stored in IndexedDB (`MedievalvilleAccounts`, `profiles`). Encrypted save envelopes are stored in `accountSaves`.
- GitHub target: `maikuran/medievalbase`; account index: `accounts/{accountName}.json`; save: `players/{accountId}/save.json`.
- Manual save / “今すぐGitHubへ保存” creates a GitHub Contents API commit. Silent autosaves remain local in IndexedDB.
- Fine-grained PAT requirements: select the target repository and grant Contents: Read and write. The token remains only in page memory and must be re-entered after reopening.
- Build16 account repair adds an optional remembered login for this device using a non-extractable CryptoKey in an IndexedDB `sessions` store. Password and PAT are never stored. Logout removes only the remembered session, not the profile or player save.
- On a fresh device, connect GitHub first, then enter the same account name and passphrase to retrieve the encrypted account index and save.
- Use HTTPS or localhost because Web Crypto is required.

A successful local save is not itself a GitHub commit. GitHub commit status is shown separately in the account panel.
