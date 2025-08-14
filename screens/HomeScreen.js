import React, { useState, useCallback } from 'react';
import { 
  View, 
  StyleSheet, 
  SafeAreaView, 
  ScrollView,
  Text, 
  TextInput, 
  TouchableOpacity,
  Image, 
  StatusBar,
  ActivityIndicator
} from 'react-native';
import Colors from '../assets/constants/Colors';
import CustomList from '../components/CustomList';

import { db } from '../firebaseConfig';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { useFocusEffect } from '@react-navigation/native';

export default function HomeScreen({ navigation }) {
  const [artworks, setArtworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  const categories = [
    { label: 'All', value: '' },
    { label: 'Digital Painting', value: 'digital_painting' },
    { label: 'Photography', value: 'photography' },
    { label: 'Nature', value: 'nature' },
    { label: 'Sketch', value: 'sketch' },
    { label: '3D Art', value: '3d_art' },
    { label: 'Other', value: 'other' },
  ];


  useFocusEffect(
    useCallback(() => {
      setLoading(true);

      const q = query(collection(db, 'artwork'), orderBy('createdAt', 'desc'));
      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const arts = [];
        querySnapshot.forEach(doc => {
          const data = doc.data();
          arts.push({
            id: doc.id,
            ...data,
            rating: data.rating || 0
          });
        });
        setArtworks(arts);
        setLoading(false);
      }, (error) => {
        console.error("Error fetching artworks: ", error);
        setLoading(false);
      });

      
      return () => unsubscribe();
    }, [])
  );

  const filteredArtworks = artworks.filter(art => {
    const lower = searchText.toLowerCase();
    const matchesSearch = (
      art.title?.toLowerCase().includes(lower) ||
      art.category?.toLowerCase().includes(lower) ||
      (art.description && art.description.toLowerCase().includes(lower))
    );
    const matchesCategory = selectedCategory === '' || art.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={Colors.background} barStyle="light-content" />
     
      <View style={styles.header}>
        <Text style={styles.headerText}>Art Gallery</Text>
      </View>

     
      <View style={styles.topContainer}>
        <View style={styles.searchContainer}>
          <Image 
            source={require('../assets/icons/explore.png')} 
            style={styles.searchIcon} 
          />
          <TextInput 
            placeholder="Search artworks, artists..."
            placeholderTextColor={Colors.textSecondary}
            style={styles.searchInput}
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>

        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          contentContainerStyle={styles.categoryRow}
        >
          {categories.map(cat => (
            <TouchableOpacity 
              key={cat.value} 
              style={[
                styles.categoryBox, 
                selectedCategory === cat.value && styles.categoryBoxSelected
              ]}
              onPress={() => setSelectedCategory(cat.value)}
            >
              <Text 
                style={[
                  styles.categoryText,
                  selectedCategory === cat.value && styles.categoryTextSelected
                ]}
              >
                {cat.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 20 }} />
      ) : (
        <CustomList 
          artwork={filteredArtworks}
          numColumns={2}
          onItemPress={(art) => navigation.navigate('Detail', { art })}
        />
      )}
    </SafeAreaView>
  );
}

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
  topContainer: { paddingHorizontal: 16, paddingTop: 10 },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1c1c1c',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 8,
  },
  searchIcon: { width: 20, height: 20, tintColor: Colors.textSecondary, marginRight: 8 },
  searchInput: { flex: 1, color: Colors.textPrimary, fontSize: 15 },
  categoryRow: { flexDirection: 'row', alignItems: 'center', paddingBottom: 8 },
  categoryBox: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 10,
    marginRight: 10,
    borderWidth: 1,
    borderColor: Colors.primary,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryBoxSelected: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  categoryText: { color: Colors.textSecondary, fontSize: 14, fontWeight: '600' },
  categoryTextSelected: { color: '#fff' },
});
