import React, { useState, useEffect } from 'react';
import { 
  SafeAreaView, 
  StatusBar, 
  Text, 
  View, 
  FlatList, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  Image, 
  ActivityIndicator, 
} from 'react-native';
import Colors from '../assets/constants/Colors';
import { auth, db } from '../firebaseConfig';
import { doc, getDoc } from 'firebase/firestore';
import CustomList from '../components/CustomList';


const FavoriteScreen = ({ navigation }) => {
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [favoriteArts, setFavoriteArts] = useState([]);
  const [loading, setLoading] = useState(true);

  const categories = [
    { label: 'All', value: '' },
    { label: 'Liked', value: 'liked' },
    { label: 'Saved', value: 'saved' }
  ];

  useEffect(() => {
    fetchUserFavorites();
  }, []);

 const fetchUserFavorites = async () => {
  try {
    setLoading(true);

    const user = auth.currentUser;
    if (!user) {
      setFavoriteArts([]);
      setLoading(false);
      return;
    }

    
    const userRef = doc(db, 'users', user.uid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      setFavoriteArts([]);
      setLoading(false);
      return;
    }

    const { likes = [], saved = [] } = userSnap.data();
    const artworkMap = {};

    
    for (const artId of likes) {
      const artDoc = await getDoc(doc(db, 'artwork', artId));
      if (artDoc.exists()) {
        artworkMap[artId] = { id: artId, ...artDoc.data(), isLiked: true, isSaved: false };
      }
    }

   
    for (const artId of saved) {
      const artDoc = await getDoc(doc(db, 'artwork', artId));
      if (artDoc.exists()) {
        if (artworkMap[artId]) {
          artworkMap[artId].isSaved = true;
        } else {
          artworkMap[artId] = { id: artId, ...artDoc.data(), isLiked: false, isSaved: true };
        }
      }
    }

    setFavoriteArts(Object.values(artworkMap));
  } catch (error) {
    console.error('Error fetching favorites:', error);
  } finally {
    setLoading(false);
  }
};

  const filteredArtworks = favoriteArts.filter(art => {
    const lower = searchText.toLowerCase();
    const matchesSearch = (
      art.title?.toLowerCase().includes(lower) ||
      art.category?.toLowerCase().includes(lower) ||
      art.description?.toLowerCase().includes(lower)
    );
    const matchesCategory =
      selectedCategory === '' ||
      (selectedCategory === 'liked' && art.isLiked) ||
      (selectedCategory === 'saved' && art.isSaved);

    return matchesSearch && matchesCategory;
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={Colors.background} barStyle={'light-content'} />

     
      <View style={styles.header}>
        <Text style={styles.headerText}>Favorites</Text>
      </View>

      
      <View style={styles.topContainer}>
        
        <View style={styles.searchContainer}>
          <Image 
            source={require('../assets/icons/explore.png')} 
            style={styles.searchIcon} 
          />
          <TextInput 
            placeholder="Search favorites..."
            placeholderTextColor={Colors.textSecondary}
            style={styles.searchInput}
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>

        
        <View style={styles.categoryRow}>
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
        </View>
      </View>

     
      {loading ? (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : filteredArtworks.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No favorites yet ❤️</Text>
        </View>
      ) : (
       <CustomList 
          artwork={filteredArtworks}
          numColumns={2}
          onItemPress={(art) => navigation.navigate('Detail', { art })}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#000'
  },
  headerText: {
    color: Colors.textPrimary,
    fontSize: 22,
    fontWeight: 'bold'
  },
  topContainer: {
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1c1c1c',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 8,
  },
  searchIcon: {
    width: 20,
    height: 20,
    tintColor: Colors.textSecondary,
    marginRight: 8
  },
  searchInput: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: 15
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 8,
  },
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
  categoryBoxSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  categoryText: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
  categoryTextSelected: {
    color: '#fff',
  },
  grid: {
    paddingHorizontal: 16,
    paddingBottom: 16
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: 16
  }
});

export default FavoriteScreen;
