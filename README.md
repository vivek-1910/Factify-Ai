# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
    npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.

---

## Factify-AI setup

### API keys

The app reads its keys from a `.env` file, which is not committed. Copy the template and fill in your own keys:

```bash
cp .env.example .env
```

| Variable | Used for |
|---|---|
| `EXPO_PUBLIC_COHERE_API_KEY` | Cohere fact-checking (`services/cohereConfig.js`, `app/homescreen/index.jsx`) |
| `EXPO_PUBLIC_YOUTUBE_API_KEY` | YouTube video details and captions (`app/homescreen/index.jsx`) |
| `EXPO_PUBLIC_FIREBASE_API_KEY` | Firebase auth and Firestore (`services/firebaseConfig.js`) |

Restart `npx expo start` after changing `.env`.

### Server (`server/`)

A small Express server with one endpoint, `POST /scrape`, that downloads a web page and checks whether a fact appears in its text. It was deployed on Render from the `vivek-1910/HORCRUX` repo.

```bash
cd server
npm install
npm start   # runs on PORT or 3000
```

Example request:

```bash
curl -X POST http://localhost:3000/scrape -H "Content-Type: application/json" -d '{"url":"https://example.com","fact":"example"}'
```
