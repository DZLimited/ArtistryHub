import React, { useEffect, useState } from 'react';
import { SafeAreaView, StatusBar, Text, View, StyleSheet, Image, TextInput, FlatList, ActivityIndicator } from 'react-native';
import Colors from '../assets/constants/Colors';
import ArtistCard from '../components/ArtistCard';
import { db, auth } from '../firebaseConfig';
import { collection, onSnapshot } from 'firebase/firestore';

const dAvatar = require('../assets/icons/default.png'); 

const ArtistsScreen = ({ navigation }) => {
  const [artists, setArtists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    const currentUserId = auth.currentUser?.uid;
    const unsubscribe = onSnapshot(collection(db, 'users'), (snapshot) => {
      const users = [];
      snapshot.forEach(doc => {
        if (doc.id !== currentUserId) {
          const data = doc.data();
          users.push({
            id: doc.id,
            name: data.name || 'Unknown',
            profession: data.profession || '---',
            avatar: data.avatar || null, 
            followers: Array.isArray(data.followers) ? data.followers : [],
          });
        }
      });
      setArtists(users);
      setLoading(false);
    }, (error) => {
      console.error('Error fetching users:', error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredArtists = artists.filter(artist => {
    const lower = searchText.toLowerCase();
    return artist.name.toLowerCase().includes(lower) ||
           artist.profession.toLowerCase().includes(lower);
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={Colors.background} barStyle={'light-content'} />

     
      <View style={styles.header}>
        <Text style={styles.headerText}>Artists</Text>
      </View>

     
      <View style={styles.searchContainer}>
        <Image 
          source={require('../assets/icons/explore.png')} 
          style={styles.searchIcon} 
        />
        <TextInput 
          placeholder="Search Artists.."
          placeholderTextColor={Colors.textSecondary}
          style={styles.searchInput}
          value={searchText}
          onChangeText={setSearchText}
        />
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          data={filteredArtists}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.cardWrapper}>
              <ArtistCard 
                artist={item}
                defaultAvatar={dAvatar}
                onPress={() => navigation.navigate('Author', { author: item })}
              />
            </View>
          )}
          numColumns={2}
          contentContainerStyle={styles.grid}
          columnWrapperStyle={styles.columnWrapper}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={{ padding: 20 }}>
              <Text style={{ color: Colors.textSecondary, textAlign: 'center' }}>No artists found.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#000'
  },
  headerText: { color: Colors.textPrimary, fontSize: 22, fontWeight: 'bold' },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1c1c1c',
    marginHorizontal: 16,
    marginVertical: 10,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8
  },
  searchIcon: { width: 20, height: 20, tintColor: Colors.textSecondary, marginRight: 8 },
  searchInput: { flex: 1, color: Colors.textPrimary, fontSize: 15 },
  grid: { paddingHorizontal: 14, paddingBottom: 16 },
  columnWrapper: { justifyContent: 'space-between', paddingHorizontal: 10 },
  cardWrapper: { flex: 1, margin: 8, maxWidth: '48%' }
});

export default ArtistsScreen;
