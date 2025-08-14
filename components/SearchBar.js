import React from 'react'
import { Text, View, StyleSheet, TextInput} from 'react-native'

const SearchBar = ({searchText, setSearchText}) => {
  return (
    <View style={styles.container}>
       <Text>🔍</Text>
         <TextInput
        style={styles.input}
        placeholder="Search by title, category, or rating..."
        placeholderTextColor="#9CA3AF"
        value={searchText}
        onChangeText={setSearchText}
      />
    </View>
  )
}

const styles = StyleSheet.create({
     container: {
    marginHorizontal: 16,
    marginVertical: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#1D4ED8', 
  },
  input: {
    marginLeft: 8,
    flex: 1,
    fontSize: 16,
    color: '#1F2937',
  },
})
export default SearchBar
