import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import Colors from '../assets/constants/Colors';

export default function ArtistCard({ artist, onPress, defaultAvatar }) {
  const formatFollowers = (num) => {
    if (num >= 1_000_000) {
      return (num / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M';
    } else if (num >= 1_000) {
      return (num / 1_000).toFixed(1).replace(/\.0$/, '') + 'K';
    }
    return num.toString();
  };

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      
      <Image 
        source={artist.avatar ? { uri: artist.avatar } : defaultAvatar} 
        style={styles.avatar} 
      />

      
      <Text style={styles.name} numberOfLines={1}>{artist.name}</Text>
      <Text style={styles.profession} numberOfLines={1}>{artist.profession}</Text>

      
      <Text style={styles.followers}>
        {formatFollowers(artist.followers.length)} Followers
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1A1A1A',
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    width: 140,
    marginBottom: 16,
    marginHorizontal: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: Colors.primary
  },
  name: { fontSize: 16, fontWeight: 'bold', color: Colors.textPrimary },
  profession: { fontSize: 13, color: Colors.textSecondary, marginBottom: 6 },
  followers: { fontSize: 12, color: '#aaa' }
});
