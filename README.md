# molephant

```sh
yarn install
yarn dev
yarn deploy
```

`yarn deploy` runs `firebase deploy`, which lints, builds and publishes hosting, Firestore rules/indexes and Storage rules for the `molephant-web` project. Run `yarn firebase login` once first.

Firebase console prerequisites: enable the Google sign-in provider in Authentication, create the Firestore database, and enable Storage.
