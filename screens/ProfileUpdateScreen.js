import React, { useState } from 'react';
import { 
  SafeAreaView, 
  StatusBar, 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Image, 
  TextInput, 
  ScrollView, 
  Alert 
} from 'react-native';
import Colors from '../assets/constants/Colors';
import { db } from '../firebaseConfig';
import { doc, updateDoc } from 'firebase/firestore';
import { auth } from '../firebaseConfig';
import { launchImageLibrary } from 'react-native-image-picker';
import RNFS from 'react-native-fs';

export default function ProfileUpdateScreen({ route, navigation }) {
  const user = route.params; 

  const [name, setName] = useState(user.name || '');
  const [email, setEmail] = useState(user.email || '');
  const [bio, setBio] = useState(user.bio || '');
  const [avatar, setAvatar] = useState(user.avatar || '');
  const [profession, setProfession] = useState(user.profession || '');
  const [loading, setLoading] = useState(false);

 
 const pickImage = () => {
     launchImageLibrary(
       {
         mediaType: 'photo',
         quality: 1,
       },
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
             Alert.alert('Error', 'Failed to convert image to base64.');
           }
         }
       }
     );
   };


  const handleSave = async () => {
    const uid = auth.currentUser?.uid;
    if (!uid) {
      Alert.alert("Error", "You must be logged in to update your profile.");
      return;
    }

    setLoading(true);
    try {
      const userRef = doc(db, "users", uid);
      await updateDoc(userRef, {
        name,
        email,
        bio,
        avatar,
        profession,
        updatedAt: new Date()
      });

      Alert.alert("Success", "Profile updated successfully!");
      navigation.goBack();
    } catch (error) {
      console.error("Error updating profile:", error);
      Alert.alert("Error", "Could not update profile.");
    }
    setLoading(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={Colors.background} barStyle="light-content" />

     
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{padding: 8}}>
          <Image
            source={require('../assets/icons/back.png')}
            style={{ width: 22, height: 22, tintColor: Colors.primary }}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <TouchableOpacity onPress={handleSave} disabled={loading}>
          <Text style={styles.headerButton}>{loading ? "Saving..." : "Save"}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
     
        <TouchableOpacity style={styles.avatarContainer} onPress={pickImage}>
          {avatar ? (
            <Image source={{ uri: avatar }} style={styles.avatar} />
          ) : (
            <Image source={require('../assets/icons/user.png')} style={[styles.avatar, { tintColor: '#888' }]} />
          )}
          <View style={styles.editIcon}>
            <Image
              source={require('../assets/icons/pencil.png')} 
              style={{ width: 16, height: 16, tintColor: '#fff' }}
            />
          </View>
        </TouchableOpacity>

        
        <TextInput
          style={styles.input}
          placeholder="Full Name"
          placeholderTextColor={Colors.textSecondary}
          value={name}
          onChangeText={setName}
        />

       
        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor={Colors.textSecondary}
          value={email}
          onChangeText={setEmail}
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
          placeholder="Bio"
          placeholderTextColor={Colors.textSecondary}
          value={bio}
          onChangeText={setBio}
          multiline
        />

       
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={loading}>
          <Text style={styles.saveBtnText}>{loading ? "Saving..." : "Save Changes"}</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 14, backgroundColor: Colors.background
  },
  headerTitle: { color: Colors.textPrimary, fontSize: 20, fontWeight: 'bold' },
  headerButton: { color: Colors.primary, fontSize: 16 },
  avatarContainer: { alignSelf: 'center', marginBottom: 20 },
  avatar: { width: 100, height: 100, borderRadius: 50, borderWidth: 2, borderColor: Colors.primary },
  editIcon: {
    position: 'absolute', bottom: 0, right: 0, backgroundColor: Colors.primary,
    borderRadius: 12, padding: 4, borderWidth: 2, borderColor: Colors.background
  },
  content: { padding: 16 },
  input: {
    backgroundColor: '#1c1c1c', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12,
    color: Colors.textPrimary, fontSize: 15, marginBottom: 12
  },
  saveBtn: { backgroundColor: Colors.primary, borderRadius: 12, paddingVertical: 14, marginTop: 20 },
  saveBtnText: { textAlign: 'center', color: '#fff', fontSize: 16, fontWeight: 'bold' }
});
