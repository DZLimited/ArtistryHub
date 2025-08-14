import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Text,
  TouchableOpacity,
  Image,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import Colors from '../assets/constants/Colors';
import { db } from '../firebaseConfig';
import { doc, getDoc, updateDoc, increment } from 'firebase/firestore';
import { auth } from '../firebaseConfig'; 

export default function DetailViewScreen({ route, navigation }) {
  const art = route?.params?.art || route?.params?.artwork || null;

  const [artist, setArtist] = useState(null);
  const [loadingArtist, setLoadingArtist] = useState(true);
  const [myRating, setMyRating] = useState(0);
  const [avgRating, setAvgRating] = useState(0);
  const [ratingCount, setRatingCount] = useState(0);

  const resolveImageSource = (img) => {
    if (!img) return null;
    if (typeof img === 'number') return img;
    if (typeof img === 'string') {
      if (img.startsWith('data:') || img.startsWith('http')) return { uri: img };
      return { uri: `data:image/jpeg;base64,${img}` };
    }
    return null;
  };

  const artworkImage = useMemo(
    () => resolveImageSource(art?.imageUrl || art?.image),
    [art]
  );


  useEffect(() => {
    let mounted = true;
    const run = async () => {
      if (!art?.artistId) {
        setLoadingArtist(false);
        return;
      }
      try {
        const artistRef = doc(db, 'users', art.artistId);
        const snap = await getDoc(artistRef);
        if (mounted) {
          setArtist(snap.exists() ? snap.data() : null);
        }
      } catch (e) {
        console.warn('Error fetching artist:', e);
      } finally {
        if (mounted) setLoadingArtist(false);
      }
    };
    run();
    return () => { mounted = false; };
  }, [art]);

 
  useEffect(() => {
    if (!art?.id) return;
    
    const fetchRatings = async () => {
      try {
        const artRef = doc(db, 'artwork', art.id);
        const snap = await getDoc(artRef);
        
        if (snap.exists()) {
          const data = snap.data();
          
         
          setAvgRating(data.averageRating || 0);
          setRatingCount(data.ratingCount || 0);
          
         
          if (auth.currentUser) {
            const currentUserId = auth.currentUser.uid;
            const ratingsMap = data.ratings || {};
            const userRating = ratingsMap[currentUserId] || 0;
            
            console.log('Current user rating:', userRating); 
            setMyRating(userRating);
          }
        }
      } catch (e) {
        console.warn('Error fetching ratings:', e);
      }
    };
    
    fetchRatings();
  }, [art?.id]); 
 
  const submitRating = async (value) => {
    if (!art?.id || !auth.currentUser) return;

    setMyRating(value); 

    try {
      const artRef = doc(db, 'artwork', art.id);
      const snap = await getDoc(artRef);

      if (!snap.exists()) return;

      const data = snap.data();
      const currentUserId = auth.currentUser.uid;

      
      const ratingsMap = data.ratings || {}; 
      const oldRating = ratingsMap[currentUserId] || 0;

 
      ratingsMap[currentUserId] = value;

      
      const allRatings = Object.values(ratingsMap);
      const newCount = allRatings.length;
      const newAvg = allRatings.reduce((sum, r) => sum + r, 0) / newCount;

      
      await updateDoc(artRef, {
        ratings: ratingsMap,
        averageRating: newAvg,
        ratingCount: newCount
      });

     
      setAvgRating(newAvg);
      setRatingCount(newCount);

      console.log('Rating updated successfully:', value); 

    } catch (e) {
      console.warn('Error submitting rating:', e);
     
      setMyRating(oldRating);
    }
  };

  const formatFollowers = (followers) => {
    if (Array.isArray(followers)) return followers.length;
    if (typeof followers === 'number') return followers;
    return 0;
  };

  if (!art) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar backgroundColor={Colors.background} barStyle="light-content" />
        <View style={styles.centered}>
          <Text style={styles.emptyText}>No artwork details found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={Colors.background} barStyle="light-content" />
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
       
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconButton}>
            <Image source={require('../assets/icons/back.png')} style={styles.backIcon} />
          </TouchableOpacity>
        </View>

        
        {artworkImage ? (
          <Image source={artworkImage} style={styles.artImage} />
        ) : (
          <View style={[styles.artImage, styles.artImagePlaceholder]}>
            <Text style={{ color: Colors.textSecondary }}>No Image</Text>
          </View>
        )}

       
        <View style={[styles.section, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
          <View>
            <Text style={styles.title}>{art.title}</Text>
            <Text style={styles.category}>{art.category}</Text>
          </View>
          <View style={styles.overallRating}>
            <Image source={require('../assets/icons/star.png')} style={styles.overallStarIcon} />
            <Text style={styles.overallRatingText}>{avgRating.toFixed(1)} ({ratingCount})</Text>
          </View>
        </View>

       
        <View style={styles.section}>
          <Text style={styles.sectionHeading}>
            Rate this Artwork
          </Text>
          <View style={{ flexDirection: 'row', marginTop: 5 }}>
            {[1, 2, 3, 4, 5].map((star) => (
              <TouchableOpacity key={star} onPress={() => submitRating(star)}>
                <Image
                  source={require('../assets/icons/star.png')}
                  style={{
                    width: 26,
                    height: 26,
                    tintColor: star <= myRating ? Colors.primary : Colors.textSecondary,
                    marginHorizontal: 3
                  }}
                />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        
        <View style={styles.section}>
          <Text style={styles.sectionHeading}>Artist</Text>
          {loadingArtist ? (
            <ActivityIndicator size="small" color={Colors.primary} />
          ) : artist ? (
            <TouchableOpacity
              style={styles.authorRow}
              onPress={() =>
                navigation.navigate('Author', {
                  author: { id: art.artistId, ...artist }
                })
              }
            >
              <Image
                source={resolveImageSource(artist.avatar) || require('../assets/icons/default.png')}
                style={styles.authorAvatar}
              />
              <View>
                <Text style={styles.authorName}>{artist.name || 'Unknown Artist'}</Text>
                <Text style={styles.authorFollowers}>
                  <Text style={{ color: Colors.primary }}>Fans:</Text> {formatFollowers(artist.followers)}
                </Text>
              </View>
            </TouchableOpacity>
          ) : (
            <Text style={{ color: Colors.textSecondary }}>Artist info not available.</Text>
          )}
        </View>

       
        <View style={[styles.section, { marginBottom: 30 }]}>
          <Text style={styles.sectionHeading}>About</Text>
          <Text style={styles.aboutText}>{art.description || '————'}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { color: Colors.textPrimary, fontSize: 16 },

  headerRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingTop: 8 },
  iconButton: { padding: 8 },
  backIcon: { width: 22, height: 22, tintColor: Colors.primary },

  artImage: { width: '92%', height: 420, borderRadius: 25, alignSelf: 'center', resizeMode: 'cover' },
  artImagePlaceholder: { backgroundColor: '#222', justifyContent: 'center', alignItems: 'center' },

  section: { marginHorizontal: 15, marginTop: 15 },
  sectionHeading: { color: Colors.textPrimary, fontSize: 18, fontWeight: 'bold' },

  title: { color: Colors.textPrimary, fontSize: 24, fontWeight: 'bold' },
  category: { color: Colors.textSecondary, fontSize: 16 },

  overallRating: { flexDirection: 'row', alignItems: 'center' },
  overallRatingText: { color: Colors.textPrimary, paddingLeft: 5, fontSize: 18, fontWeight: '600' },
  overallStarIcon: { width: 20, height: 20, tintColor: Colors.primary },

  authorRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  authorAvatar: { width: 44, height: 44, borderRadius: 22, marginRight: 10, borderWidth: 1.5, borderColor: Colors.primary },
  authorName: { color: Colors.textPrimary, fontSize: 16, fontWeight: '500' },
  authorFollowers: { color: Colors.textPrimary, fontSize: 14 },

  aboutText: { color: Colors.textSecondary, fontSize: 15, lineHeight: 22 },
});