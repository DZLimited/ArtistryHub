import React, { useState, useEffect } from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import Colors from '../assets/constants/Colors';
import { auth, db } from '../firebaseConfig';
import { doc, updateDoc, arrayUnion, arrayRemove, getDoc } from 'firebase/firestore';

export default function ArtworkCard({ art, onPress }) {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [avgRating, setAvgRating] = useState(0);

  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const uid = auth.currentUser?.uid;
        if (!uid || !art?.id) return;

        
        const userDocRef = doc(db, "users", uid);
        const userSnap = await getDoc(userDocRef);
        
        if (userSnap.exists()) {
          const userData = userSnap.data();
          setLiked(userData.likes?.includes(art.id) || false);
          setSaved(userData.saved?.includes(art.id) || false);
        }

        
        const artworkDocRef = doc(db, "artwork", art.id);
        const artworkSnap = await getDoc(artworkDocRef);
        
        if (artworkSnap.exists()) {
          const artworkData = artworkSnap.data();
          setAvgRating(artworkData.averageRating || 0);
        } else {
          setAvgRating(0);
        }

      } catch (err) {
        console.error("Error loading card data:", err);
      }
    };

    fetchData();
  }, [art?.id]);

  const toggleLike = async () => {
    const uid = auth.currentUser?.uid;
    if (!uid) {
      Alert.alert("Error", "You must be logged in to like artworks.");
      return;
    }

    
    setLiked(prev => !prev);

    try {
      const userRef = doc(db, "users", uid);
      if (liked) {
        await updateDoc(userRef, {
          likes: arrayRemove(art.id)
        });
      } else {
        await updateDoc(userRef, {
          likes: arrayUnion(art.id)
        });
      }
    } catch (err) {
      console.error("Error updating likes:", err);
      Alert.alert("Error", "Could not update likes.");
     
      setLiked(prev => !prev);
    }
  };

  const toggleSave = async () => {
    const uid = auth.currentUser?.uid;
    if (!uid) {
      Alert.alert("Error", "You must be logged in to save artworks.");
      return;
    }

   
    setSaved(prev => !prev);

    try {
      const userRef = doc(db, "users", uid);
      if (saved) {
        await updateDoc(userRef, {
          saved: arrayRemove(art.id)
        });
      } else {
        await updateDoc(userRef, {
          saved: arrayUnion(art.id)
        });
      }
    } catch (err) {
      console.error("Error updating saved list:", err);
      Alert.alert("Error", "Could not update saved list.");
      
      setSaved(prev => !prev);
    }
  };

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
     
      <Image 
        source={{ uri: art.imageUrl }} 
        style={styles.image} 
      /> 

      
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>{art.title}</Text>
        <Text style={styles.category} numberOfLines={1}>{art.category}</Text>
        
        <View style={styles.likeRating}>
          <View style={styles.ratingRow}>
            <Image source={require('../assets/icons/star.png')} style={styles.starIcon} />
            <Text style={styles.rating}>{avgRating > 0 ? avgRating.toFixed(1) : '0.0'}</Text>
          </View>
          <View style={{flexDirection: 'row'}}>
            <TouchableOpacity style={styles.like} onPress={toggleLike}>
              <Image 
                source={
                  liked 
                    ? require('../assets/icons/like.png')  
                    : require('../assets/icons/heart.png') 
                } 
                style={styles.likeIcon}
              />
            </TouchableOpacity>
            <TouchableOpacity style={styles.save} onPress={toggleSave}>
              <Image 
                source={
                  saved 
                    ? require('../assets/icons/bookmark.png')  
                    : require('../assets/icons/save-outline.png') 
                } 
                style={styles.likeIcon}
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1A1A1A',
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6
  },
  image: {
    width: '100%',
    height: 220,
    resizeMode: 'cover'
  },
  info: {
    paddingHorizontal: 12,
    paddingVertical: 10
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff'
  },
  category: {
    fontSize: 13,
    color: '#aaa',
    marginTop: 2
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8
  },
  likeRating:{
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  rating: {
    marginLeft: 4,
    fontSize: 13,
    color: '#fff'
  },
  starIcon: {
    width: 16,
    height: 16,
    tintColor: Colors.primary
  },
  likeIcon: {
    width: 20,
    height: 20,
    tintColor: Colors.primary,
  },
  like:{
    alignItems: 'center',
    marginTop: 8,
    marginRight: 5
  },
  save:{
    alignItems: 'center',
    marginTop: 8,
    marginLeft: 5
  }
});