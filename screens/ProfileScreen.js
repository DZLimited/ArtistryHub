import React, { useState, useCallback } from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from 'react-native';
import Colors from '../assets/constants/Colors';
import CustomList from '../components/CustomList';
import { auth, db } from '../firebaseConfig';
import { signOut } from 'firebase/auth';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { useFocusEffect } from '@react-navigation/native';

export default function UserProfileScreen({ navigation }) {
  const [userData, setUserData] = useState(null);
  const [myArtworks, setMyArtworks] = useState([]);
  const [loading, setLoading] = useState(true);

  const handleLogout = () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to log out?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Logout",
          style: "destructive",
          onPress: async () => {
            try {
              await signOut(auth);
              navigation.reset({
                index: 0,
                routes: [{ name: 'Login' }]
              });
            } catch (error) {
              console.error("Logout error:", error);
            }
          }
        }
      ]
    );
  };

  const fetchData = async () => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    setLoading(true);

    try {
     
      const userDoc = await getDoc(doc(db, "users", uid));
      if (userDoc.exists()) {
        setUserData(userDoc.data());
      }

    
      const artworksRef = collection(db, "artwork");
      const q = query(artworksRef, where("artistId", "==", uid));
      const snapshot = await getDocs(q);

      const artworks = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMyArtworks(artworks);

    } catch (error) {
      console.error("Error loading profile:", error);
    } finally {
      setLoading(false);
    }
  };

  
  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [])
  );

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: Colors.background }}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!userData) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: Colors.background }}>
        <Text style={{ color: Colors.textPrimary }}>No user data found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      
      <View style={styles.logoutContainer}>
        <TouchableOpacity onPress={handleLogout}>
          <Image source={require('../assets/icons/logout.png')} style={styles.logout} />
        </TouchableOpacity>
      </View>

      
      <View style={styles.header}>
        <Image source={{ uri: userData.avatar }} style={styles.avatar} />
        <Text style={styles.name}>{userData.name}</Text>
        <Text style={styles.profession}>{userData.profession}</Text>
        <Text style={styles.bio}>{userData.bio}</Text>

        <TouchableOpacity style={styles.editButton} onPress={() => navigation.navigate('UpdateProfile', userData)}>
          <Text style={styles.editText}>Edit Profile</Text>
        </TouchableOpacity>

        <View style={styles.followSection}>
          <View style={styles.followBox}>
            <Text style={styles.followNumber}>
              {Array.isArray(userData.following) ? userData.following.length : 0}
            </Text>
            <Text style={styles.followLabel}>Following</Text>
          </View>
          <View style={styles.followBox}>
            <Text style={styles.followNumber}>
              {Array.isArray(userData.followers) ? userData.followers.length : 0}
            </Text>
            <Text style={styles.followLabel}>Followers</Text>
          </View>
        </View>
      </View>

      
      <View style={styles.artSection}>
        <Text style={styles.sectionTitle}>My Artworks</Text>
        <CustomList
          artwork={myArtworks}
          numColumns={2}
          ownCard={true}
          onItemPress={(art) => navigation.navigate('Detail', { art })}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212' },
  logoutContainer: {
    padding: 16,
    alignItems: 'flex-end'
  },
  logout: {
    tintColor: Colors.secondary,
    width: 30,
    height: 30,
  },
  header: { alignItems: 'center', paddingVertical: 20, borderBottomWidth: 1, borderBottomColor: '#333' },
  avatar: { width: 100, height: 100, borderRadius: 50, borderWidth: 2, borderColor: Colors.primary },
  name: { fontSize: 20, fontWeight: 'bold', color: '#fff', marginTop: 10 },
  profession: { fontSize: 15, fontWeight: '600', color: Colors.textSecondary, marginTop: 10 },
  bio: { fontSize: 14, color: '#cac6c6', textAlign: 'center', paddingHorizontal: 20, marginTop: 5 },
  editButton: { backgroundColor: Colors.secondary, paddingVertical: 8, paddingHorizontal: 16, borderRadius: 12, marginTop: 10 },
  editText: { color: '#fff', fontWeight: '600' },
  artSection: { padding: 14 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#fff', marginBottom: 10 },
  followSection: { flexDirection: 'row', justifyContent: 'center', marginTop: 15, gap: 40 },
  followBox: { alignItems: 'center' },
  followNumber: { fontSize: 18, fontWeight: 'bold', color: Colors.textPrimary },
  followLabel: { fontSize: 14, color: Colors.textSecondary }
});
