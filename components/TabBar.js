import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet, Image } from 'react-native';

export default function TabBar({ state, descriptors, navigation }) {
  return (
    <View style={styles.tabContainer}>
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const label =
          options.tabBarLabel !== undefined
            ? options.tabBarLabel
            : options.title !== undefined
            ? options.title
            : route.name;

        const isFocused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        
        if (label === 'Add') {
          return (
            <TouchableOpacity
              key={label}
              onPress={onPress}
              style={styles.addButton}
            >
              <Image
                source={require('../assets/icons/add.png')}
                style={styles.addIcon}
              />
            </TouchableOpacity>
          );
        }

        
        const iconSource =
          label === 'Home'
            ? require('../assets/icons/home.png')
            : label === 'Artists'
            ? require('../assets/icons/group.png')
            : label === 'Favorites'
            ? require('../assets/icons/favorite.png')
            : label === 'History'
            ? require('../assets/icons/user.png')
            : require('../assets/icons/user.png');

       
        return (
          <TouchableOpacity
            key={label}
            onPress={onPress}
            style={styles.tabButton}
          >
            <Image
              source={iconSource}
              style={[
                styles.icon,
                { tintColor: isFocused ? '#FF3B30' : '#ccc' },
              ]}
            />
            <Text
              style={{
                color: isFocused ? '#FF3B30' : '#ccc',
                fontSize: 12,
              }}
            >
              {label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#111',
    borderRadius: 20,
    margin: 10,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'space-around',
    height: 70,
    position: 'absolute',
    bottom: 10,
    left: 10,
    right: 10,
  },
  tabButton: { alignItems: 'center', flex: 1 },
  icon: {
    width: 22,
    height: 22,
    resizeMode: 'contain',
  },
  addButton: {
    width: 60,
    height: 60,
    backgroundColor: '#FF3B30',
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 35,
  },
  addIcon: {
    width: 28,
    height: 28,
    resizeMode: 'contain',
    tintColor: '#fff',
  },
});
