import React, { useEffect, useState, useCallback } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ScrollView,
  ActivityIndicator
} from 'react-native';
import Colors from '../assets/constants/Colors';
import ArtworkCard from '../components/ArtworkCard';
import { auth, db } from '../firebaseConfig';
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
  updateDoc,
  arrayUnion,
  arrayRemove
} from 'firebase/firestore';

export default function UserProfileScreen({ route, navigation }) {
  const { author } = route?.params || {};
  const currentUser = auth.currentUser;

  const [artworks, setArtworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followers, setFollowers] = useState(author?.followers || 0);

  
  const resolveImageSource = (img) => {
    if (!img) return null;
    if (typeof img === 'number') return img;
    if (typeof img === 'string') {
      if (img.startsWith('data:') || img.startsWith('http')) return { uri: img };
      return { uri: `data:image/jpeg;base64,${img}` };
    }
    return null;
  };

  
  const fetchArtworks = useCallback(async () => {
    if (!author?.uid && !author?.id) {
      setLoading(false);
      return;
    }
    try {
      const q = query(
        collection(db, 'artwork'),
        where('artistId', '==', author.uid || author.id)
      );
      const snap = await getDocs(q);
      const list = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setArtworks(list);
    } catch (err) {
      console.warn('Error fetching artworks:', err);
    } finally {
      setLoading(false);
    }
  }, [author]);

  
  const checkFollowStatus = useCallback(async () => {
    if (!currentUser || !author?.id) return;
    try {
      const currentUserRef = doc(db, 'users', currentUser.uid);
      const currentSnap = await getDoc(currentUserRef);
      if (currentSnap.exists()) {
        const followingList = currentSnap.data()?.following || [];
        setIsFollowing(followingList.includes(author.id));
      }
    } catch (err) {
      console.warn('Error checking follow status:', err);
    }
  }, [author, currentUser]);

  
  const toggleFollow = async () => {
    if (!currentUser || !author?.id) return;

    const currentUserRef = doc(db, 'users', currentUser.uid);
    const authorRef = doc(db, 'users', author.id);

    try {
      if (isFollowing) {
        
        await updateDoc(currentUserRef, {
          following: arrayRemove(author.id)
        });
        await updateDoc(authorRef, {
          followers: arrayRemove(currentUser.uid)
        });
        setFollowers(prev => Math.max(0, prev - 1));
        setIsFollowing(false);
      } else {
      
        await updateDoc(currentUserRef, {
          following: arrayUnion(author.id)
        });
        await updateDoc(authorRef, {
          followers: arrayUnion(currentUser.uid)
        });
        setFollowers(prev => prev + 1);
        setIsFollowing(true);
      }
    } catch (err) {
      console.warn('Error toggling follow:', err);
    }
  };

  useEffect(() => {
    fetchArtworks();
    checkFollowStatus();
    setFollowers(Array.isArray(author?.followers) ? author.followers.length : author?.followers || 0);
  }, [fetchArtworks, checkFollowStatus, author]);

  const renderArtwork = ({ item }) => (
    <TouchableOpacity
      onPress={() => navigation.navigate('Detail', { art: item })}
      style={styles.artworkWrapper}
      activeOpacity={0.9}
    >
      <ArtworkCard art={item} />
    </TouchableOpacity>
  );

  if (!author) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={{ color: Colors.textPrimary, textAlign: 'center', marginTop: 20 }}>
          Artist not found.
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 36 }}>
       
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtn}>
            <Image
              source={require('../assets/icons/back.png')}
              style={[styles.headerIcon, { tintColor: Colors.primary }]}
            />
          </TouchableOpacity>
        </View>

        
        <View style={styles.top}>
          <Image
            source={
              resolveImageSource(author.avatar) || require('../assets/images/Dani2.jpg')
            }
            style={styles.avatar}
          />
          <Text style={styles.name}>{author.name || 'Unknown Artist'}</Text>
          {author.role ? <Text style={styles.role}>{author.role}</Text> : null}
          {author.bio ? <Text style={styles.bio}>{author.bio}</Text> : null}

          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statNumber}>
                {followers >= 1000 ? (followers / 1000).toFixed(1) + 'K' : followers}
              </Text>
              <Text style={styles.statLabel}>Followers</Text>
            </View>

            <View style={styles.stat}>
              <Text style={styles.statNumber}>{artworks.length}</Text>
              <Text style={styles.statLabel}>Artworks</Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={toggleFollow}
            style={[styles.followBtn, isFollowing && styles.following]}
            activeOpacity={0.9}
          >
            <Text style={[styles.followText, isFollowing && styles.followingText]}>
              {isFollowing ? 'Following' : 'Follow'}
            </Text>
          </TouchableOpacity>
        </View>

        
        <View style={styles.gallery}>
          <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#fff', margin: 10 }}>Artworks</Text>
          {loading ? (
            <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 20 }} />
          ) : (
            <FlatList
              data={artworks}
              keyExtractor={item => item.id}
              numColumns={2}
              columnWrapperStyle={styles.column}
              renderItem={renderArtwork}
              ListEmptyComponent={
                <Text style={styles.emptyText}>No artworks yet</Text>
              }
              scrollEnabled={false}
            />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingTop: 6,
    paddingBottom: 8
  },
  iconBtn: { padding: 8 },
  headerIcon: { width: 22, height: 22, resizeMode: 'contain' },

  top: { alignItems: 'center', paddingHorizontal: 20, paddingTop: 6 },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: '#222',
    marginTop: 6
  },
  name: { color: Colors.textPrimary, fontSize: 26, fontWeight: '700', marginTop: 12 },
  role: { color: Colors.textSecondary, fontSize: 16, marginTop: 6 },
  bio: { color: Colors.textSecondary, textAlign: 'center', marginTop: 10, paddingHorizontal: 12, lineHeight: 20 },

  statsRow: { flexDirection: 'row', marginTop: 16, justifyContent: 'center', width: '80%' },
  stat: { alignItems: 'center', marginHorizontal: 16 },
  statNumber: { color: Colors.textPrimary, fontSize: 20, fontWeight: '700' },
  statLabel: { color: Colors.textSecondary, fontSize: 13 },

  followBtn: {
    marginTop: 18,
    backgroundColor: Colors.primary,
    paddingHorizontal: 36,
    paddingVertical: 12,
    borderRadius: 30
  },
  followText: { color: '#fff', fontSize: 16, fontWeight: '600' },

  following: {
    backgroundColor: '#222',
    borderWidth: 1,
    borderColor: Colors.textSecondary
  },
  followingText: { color: Colors.textPrimary },

  gallery: { marginTop: 20, paddingHorizontal: 8 },
  column: { justifyContent: 'space-between', paddingHorizontal: 12, marginBottom: 12 },
  artworkWrapper: { flex: 1, marginHorizontal: 6 },
  emptyText: { color: Colors.textSecondary, textAlign: 'center', marginTop: 20 }
});
