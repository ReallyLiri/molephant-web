# molephant

```sh
yarn install
yarn dev
yarn deploy
```

`yarn deploy` installs the function dependencies and runs `firebase deploy`, which lints, builds and publishes hosting, Cloud Functions, Firestore rules/indexes and Storage rules for the `molephant-web` project. Run `yarn firebase login` once first.

Firebase console prerequisites: enable the Google sign-in provider in Authentication, create the Firestore database, and enable Storage.

Image generation runs in the `generateImage` Cloud Function (`functions/`), which needs the Blaze plan. `yarn deploy` installs its dependencies and deploys it with everything else. One-time setup:

```sh
yarn firebase functions:secrets:set OPENAI_API_KEY
```
