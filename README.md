# ArtistryHub 🎨

ArtistryHub is a React Native CLI mobile application for artists to showcase their artworks, view other artists' works, save favorites, and rate them. 
It uses Firebase for authentication, storage, and Firestore database.

## 📌 Features

- **User Authentication** (Signup/Login via Firebase)
- **Upload Artworks** with image picker
- **View Artworks** in grid layout
- **Search Artworks** by category, rating, or title
- **Save Favorite Artworks** for later viewing
- **Rate and Review Artworks** with modal pop-up
- **Profile Management** with user details
- **Other User Profiles** with ratings

## 🛠 Tech Stack

- **Frontend:** React Native CLI, JavaScript
- **Backend:** Firebase (Firestore, Authentication, Storage)
- **Libraries:** 
  - `@react-navigation/native`
  - `react-native-image-picker`
  - `firebase`
  - `react-native-vector-icons`
  - `react-native-gesture-handler`
  - `react-native-reanimated`

## 📂 Project Structure

```
ArtistryHub/
│── android/               # Native Android project files
│── ios/                   # Native iOS project files
├── assets/                # Images, icons, constants
├── components/            # Reusable components (ArtworkCard, CustomList, etc.)
├── screens/               # App screens (HomeScreen, DetailViewScreen, etc.)
├── navigation/            # Navigation setup
├── firebaseConfig.js      # Firebase configuration
│── App.js                 # Entry point
│── package.json           # Project dependencies
```

## 🔧 Installation & Setup

1. **Clone the Repository**
```sh
git clone https://github.com/yourusername/ArtistryHub.git
cd ArtistryHub
```

2. **Install Dependencies**
```sh
npm install
```

3. **Install Pods for iOS (if using macOS)**
```sh
cd ios && pod install && cd ..
```

4. **Firebase Setup**
   - Create a Firebase project in [Firebase Console](https://console.firebase.google.com/)
   - Enable **Authentication**, **Cloud Firestore**, and **Storage**
   - Download `google-services.json` (for Android) and `GoogleService-Info.plist` (for iOS)
   - Place them in the correct directories:
     - Android: `/android/app/google-services.json`
     - iOS: `/ios/GoogleService-Info.plist`
   - Update `firebaseConfig.js` with your Firebase credentials.

5. **Run the App**
```sh
npx react-native run-android   # For Android
npx react-native run-ios       # For iOS (Mac required)
```

## 📱 Screens Overview

- **HomeScreen:** Displays artworks in a masonry grid with search.
- **DetailViewScreen:** Shows artwork details and allows rating.
- **FavoritesScreen:** Displays saved artworks.
- **UploadScreen:** Allows uploading of new artwork with image picker.
- **ProfileScreen:** Displays and edits user profile.
- **OtherUserProfile:** Shows other artists' uploaded works.

## 🚀 Future Improvements

- Add real-time chat between artists
- Implement push notifications
- Add categories & filters
- Support for video artworks

## 📄 License

This project is licensed under the MIT License - feel free to use and modify.

---
💡 *Developed with ❤️ for the art community*
