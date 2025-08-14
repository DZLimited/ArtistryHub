import React, { useState, useEffect } from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import Colors from '../assets/constants/Colors';
import { auth, db } from '../firebaseConfig';
import { doc, updateDoc, arrayUnion, arrayRemove, getDoc } from 'firebase/firestore';

export default function OwnArtworkCard({ art, onPress }) {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [savesCount, setSavesCount] = useState(0);

  const uid = auth.currentUser?.uid;

  useEffect(() => {
    if (art.likes) setLikesCount(art.likes.length);
    if (art.saves) setSavesCount(art.saves.length);

    if (uid) {
      setLiked(art.likes?.includes(uid));
      setSaved(art.saves?.includes(uid));
    }
  }, [art, uid]);

  const toggleLike = async () => {
    if (!uid) {
      Alert.alert("Error", "You must be logged in to like artworks.");
      return;
    }

    try {
      const artRef = doc(db, "artwork", art.id);
      if (liked) {
        await updateDoc(artRef, { likes: arrayRemove(uid) });
        setLikesCount(prev => prev - 1);
      } else {
        await updateDoc(artRef, { likes: arrayUnion(uid) });
        setLikesCount(prev => prev + 1);
      }
      setLiked(prev => !prev);
    } catch (err) {
      console.error("Error updating likes:", err);
      Alert.alert("Error", "Could not update likes.");
    }
  };

  const toggleSave = async () => {
    if (!uid) {
      Alert.alert("Error", "You must be logged in to save artworks.");
      return;
    }

    try {
      const artRef = doc(db, "artwork", art.id);
      if (saved) {
        await updateDoc(artRef, { saves: arrayRemove(uid) });
        setSavesCount(prev => prev - 1);
      } else {
        await updateDoc(artRef, { saves: arrayUnion(uid) });
        setSavesCount(prev => prev + 1);
      }
      setSaved(prev => !prev);
    } catch (err) {
      console.error("Error updating saves:", err);
      Alert.alert("Error", "Could not update saved list.");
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
        
        
        <View style={styles.statsRow}>
          <TouchableOpacity style={styles.statBox} onPress={toggleLike}>
            <Image 
              source={liked 
                ? require('../assets/icons/like.png')  
                : require('../assets/icons/heart.png')
              } 
              style={styles.icon}
            />
            <Text style={styles.statText}>{likesCount}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.statBox} onPress={toggleSave}>
            <Image 
              source={saved 
                ? require('../assets/icons/bookmark.png')  
                : require('../assets/icons/save-outline.png')
              } 
              style={styles.icon}
            />
            <Text style={styles.statText}>{savesCount}</Text>
          </TouchableOpacity>

          <View style={styles.ratingBox}>
            <Image source={require('../assets/icons/star.png')} style={styles.starIcon} />
            <Text style={styles.rating}>{art.rating || 0}</Text>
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
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10
  },
  statBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 18
  },
  icon: {
    width: 20,
    height: 20,
    tintColor: Colors.primary,
    marginRight: 5
  },
  statText: {
    color: '#fff',
    fontSize: 13
  },
  ratingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 'auto'
  },
  starIcon: {
    width: 16,
    height: 16,
    tintColor: Colors.primary
  },
  rating: {
    marginLeft: 4,
    fontSize: 13,
    color: '#fff'
  }
});
