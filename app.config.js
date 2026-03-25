module.exports = {
  expo: {
    name: "KidsPlayground",
    slug: "kids-playground",
    scheme: "kids-playground",
    version: "1.0.0",
    platforms: ["ios", "android"],
    orientation: "portrait",
    icon: "./assets/icon.png",
    userInterfaceStyle: "light",
    splash: {
      image: "./assets/splash-icon.png",
      resizeMode: "contain",
      backgroundColor: "#ffffff",
    },
    android: {
      package: "com.kids-playground.app",
      permissions: ["ACCESS_FINE_LOCATION", "ACCESS_COARSE_LOCATION"],
      adaptiveIcon: {
        backgroundColor: "#E6F4FE",
        foregroundImage: "./assets/android-icon-foreground.png",
        backgroundImage: "./assets/android-icon-background.png",
        monochromeImage: "./assets/android-icon-monochrome.png",
      },
      predictiveBackGestureEnabled: false,
    },
    ios: {
      bundleIdentifier: "com.kids-playground.app",
      supportsTablet: true,
      infoPlist: {
        NSLocationWhenInUseUsageDescription:
          "Pour afficher les aires près de vous",
        NSPhotoLibraryUsageDescription:
          "Pour ajouter des photos d'aires de jeux",
        NSCameraUsageDescription: "Pour photographier une aire de jeux",
      },
    },
    web: {
      bundler: "metro",
      favicon: "./assets/favicon.png",
    },
    plugins: [
      [
        "react-native-maps",
        {
          googleMapsApiKey: process.env.EXPO_PUBLIC_MAPS_API_KEY,
        },
      ],
      "expo-router",
      "expo-location",
      "expo-image-picker",
    ],
  },
};
