import React, { useState, useEffect } from 'react';
import { ScrollView, View, StyleSheet, Dimensions } from 'react-native';
import ArtworkCard from './ArtworkCard';
import Colors from '../assets/constants/Colors';
import OwnArtworkCard from './OwnArtworkCard';


const CustomList = ({ artwork, numColumns = 2, onItemPress, ownCard = false }) => { 
  const [columns, setColumns] = useState([]);
  const screenWidth = Dimensions.get('window').width;
  const columnWidth = (screenWidth - 32) / numColumns;

  useEffect(() => {
    const newColumns = Array.from({ length: numColumns }, () => []);
    const columnHeights = Array(numColumns).fill(0);

    artwork.forEach((item) => {
      const shortestColumnIndex = columnHeights.indexOf(Math.min(...columnHeights));
      newColumns[shortestColumnIndex].push(item);
      const estimatedHeight = 250 + Math.random() * 100;
      columnHeights[shortestColumnIndex] += estimatedHeight;
    });

    setColumns(newColumns);
  }, [artwork, numColumns]);

  return (
    <ScrollView 
      style={styles.container}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.contentContainer}
    >
      <View style={styles.masonryContainer}>
        {columns.map((column, columnIndex) => (
          <View key={columnIndex} style={[styles.column, { width: columnWidth }]}>
            {column.map((item) => (
             (
              ownCard ? (
                 <OwnArtworkCard
                key={item.id}
                art={item} 
                onPress={() => onItemPress && onItemPress(item)} 
              />
              ) :
              (
                 <ArtworkCard
                key={item.id}
                art={item} 
                onPress={() => onItemPress && onItemPress(item)} 
              />
              )
             )
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background, 
    
    
  },
  contentContainer: {
    flexGrow: 1,
    paddingBottom: 20,
    paddingBottom: 100,
  },
  masonryContainer: {
    flex: 1,
    flexDirection: 'row',
    paddingHorizontal: 8,
    paddingTop: 8,
  },
  column: {
    flex: 1,
    paddingHorizontal: 6, 
  },
});

export default CustomList;