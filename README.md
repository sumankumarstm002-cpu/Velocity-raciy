# Velocity Racing (milestone 1)

## Get the APK (no Android SDK needed)
1. Create a GitHub repository and upload everything in this folder, including `.github` (easiest from a computer).
2. Open Actions > Build APK and wait for the run to finish.
3. Download `velocity-racing-debug-apk`, unzip it, and open the APK on the phone. Allow installs from that source.

## Develop
`npm install`, then `npm run dev`. `npm run build` writes `dist/`.

## Local Android build (Node 20, JDK 17, Android SDK)
`npm run build && npx cap add android`, copy `android-overrides/MainActivity.java` over the generated one, set `android:screenOrientation="sensorLandscape"` on the activity, then `npx cap sync android` and `cd android && ./gradlew assembleDebug`.

## Release APK
Run `./gradlew assembleRelease`, then sign with `apksigner` using your own keystore. Never commit the keystore.

## Status
Implemented, not yet run on a device: Alpine circuit, drift, nitro, three cameras, touch and keyboard input, lap timer, saved best lap, quality toggle.

To do: AI opponents, race modes, countdown, garage, car selection, settings menu, GLB models, recorded audio, shadows and post-processing, three more tracks, typing and splitting `game.ts`, app icon and splash screen.
