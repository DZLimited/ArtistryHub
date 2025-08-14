import React, { useState, useEffect } from 'react';
import { 
  SafeAreaView, StatusBar, View, Text, StyleSheet, TouchableOpacity, 
  Image, TextInput, ScrollView, Alert, ActivityIndicator 
} from 'react-native';
import Colors from '../assets/constants/Colors';
import { db, auth } from '../firebaseConfig';
import { doc, setDoc } from "firebase/firestore";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { launchImageLibrary } from 'react-native-image-picker';
import RNFS from 'react-native-fs';
import { onAuthStateChanged } from 'firebase/auth';

export default function ProfileSetupScreen({ route, navigation }) {
  const { userId, email } = route.params;
  
  const [name, setName] = useState('');
  const [profession, setProfession] = useState('');
  const [bio, setBio] = useState('');
  const [avatar, setAvatar] = useState(null);
  const [loading, setLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      console.log("Auth state changed:", user ? "User logged in" : "No user");
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  const pickImage = () => {
    launchImageLibrary(
      { mediaType: 'photo', quality: 0.8, maxWidth: 500, maxHeight: 500 }, 
      async (response) => {
        if (response.didCancel) return;
        if (response.errorMessage) {
          Alert.alert('Error', response.errorMessage);
          return;
        }
        if (response.assets && response.assets.length > 0) {
          const uri = response.assets[0].uri;
          try {
            const base64String = await RNFS.readFile(uri, 'base64');
            setAvatar(`data:image/jpeg;base64,${base64String}`);
          } catch (error) {
            console.log("Image conversion error:", error);
            Alert.alert('Error', 'Failed to convert image to base64.');
          }
        }
      }
    );
  };

  const handleFinish = async () => {
    console.log("=== Starting Profile Save Process ===");
    
   
    if (!name || !profession || !bio || !avatar) {
      Alert.alert("Error", "Please fill in all fields and upload an avatar.");
      return;
    }

    
    if (!currentUser) {
      Alert.alert("Error", "You must be logged in to save your profile.");
      return;
    }

  
    if (currentUser.uid !== userId) {
      Alert.alert("Error", "User ID mismatch. Please try logging in again.");
      return;
    }

    setLoading(true);

    try {
      console.log("✓ User authenticated:", currentUser.uid);
      console.log("✓ Validation passed");
      console.log("✓ User ID:", userId);
      console.log("✓ Email:", email);
      
     
      const userData = {
        email,
        name,
        profession,
        bio,
        avatar,
        followers: [],
        following: [],
        likes: [],
        saved: [],
        createdAt: new Date(),
        updatedAt: new Date()
      };

      console.log("✓ Attempting Firestore save...");
      
    
      const userDocRef = doc(db, "users", userId);
      await setDoc(userDocRef, userData, { merge: true });
      
      console.log("✅ Firestore save successful!");

     
      console.log("✓ Attempting AsyncStorage save...");
      await AsyncStorage.setItem("userData", JSON.stringify({
        userId,
        ...userData
      }));
      
      console.log("✅ AsyncStorage save successful!");
      console.log("✅ Profile setup completed successfully!");

     
      Alert.alert("Success", "Profile saved successfully!", [
        {
          text: "Continue",
          onPress: () => {
            navigation.reset({
              index: 0,
              routes: [{ name: 'Tabs' }]
            });
          }
        }
      ]);

    } catch (error) {
      console.log("❌ Error saving profile:", error);
      console.log("❌ Error code:", error.code);
      console.log("❌ Error message:", error.message);
      
      let errorMessage = "Failed to save profile. Please try again.";
      
      if (error.code === 'permission-denied') {
        errorMessage = "Permission denied. Please check Firestore security rules.";
      } else if (error.code === 'unavailable') {
        errorMessage = "Firestore is temporarily unavailable. Please try again.";
      } else if (error.code === 'network-request-failed') {
        errorMessage = "Network error. Please check your internet connection.";
      } else if (error.message && error.message.includes('quota')) {
        errorMessage = "Storage quota exceeded. Please try with a smaller image.";
      }
      
      Alert.alert("Error", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={Colors.background} barStyle="light-content" />
      <Text style={styles.title}>Complete Your Profile</Text>

     
      <Text style={[styles.debugText, {color: currentUser ? 'green' : 'red'}]}>
        Auth Status: {currentUser ? 'Authenticated' : 'Not Authenticated'}
      </Text>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.avatarWrapper}>
          <Image 
            source={avatar ? { uri: avatar } : require('../assets/icons/default.png')} 
            style={styles.avatar} 
          />
          <TouchableOpacity 
            style={styles.penIconContainer}
            onPress={pickImage}
          >
            <Image 
              source={require('../assets/icons/pencil.png')} 
              style={styles.penIcon} 
            />
          </TouchableOpacity>
        </View>

        <TextInput
          style={styles.input}
          placeholder="Full Name"
          placeholderTextColor={Colors.textSecondary}
          value={name}
          onChangeText={setName}
        />

        <TextInput
          style={styles.input}
          placeholder="Profession"
          placeholderTextColor={Colors.textSecondary}
          value={profession}
          onChangeText={setProfession}
        />

        <TextInput
          style={[styles.input, { height: 100, textAlignVertical: 'top' }]}
          placeholder="Short Bio"
          placeholderTextColor={Colors.textSecondary}
          value={bio}
          onChangeText={setBio}
          multiline
        />

        <TouchableOpacity 
          style={[styles.finishBtn, !currentUser && styles.finishBtnDisabled]} 
          onPress={handleFinish}
          disabled={loading || !currentUser}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.finishBtnText}>
              {!currentUser ? 'Please wait...' : 'Finish'}
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background
  },
  title: {
    color: Colors.textPrimary,
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 20
  },
  debugText: {
    textAlign: 'center',
    fontSize: 12,
    marginTop: 5
  },
  content: {
    padding: 16,
    alignItems: 'center'
  },
  avatarWrapper: {
    position: 'relative',
    marginVertical: 20
  },
  avatar: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 2,
    borderColor: Colors.primary
  },
  penIconContainer: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: Colors.primary,
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#FFFF",
    justifyContent: 'center',
    alignItems: 'center'
  },
  penIcon: {
    width: 18,
    height: 18,
    tintColor: '#fff'
  },
  input: {
    backgroundColor: '#1c1c1c',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: Colors.textPrimary,
    fontSize: 15,
    marginBottom: 12,
    width: '100%'
  },
  finishBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    marginTop: 20,
    width: '100%',
    alignItems: 'center'
  },
  finishBtnDisabled: {
    backgroundColor: '#666',
    opacity: 0.5
  },
  finishBtnText: {
    textAlign: 'center',
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold'
  }
});