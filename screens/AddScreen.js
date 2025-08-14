import React, { useState } from 'react';
import { 
  SafeAreaView, 
  StatusBar, 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Image, 
  TextInput, 
  ScrollView, 
  Alert,
  Modal,
  FlatList
} from 'react-native';
import Colors from '../assets/constants/Colors';
import { db, auth } from '../firebaseConfig';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { launchImageLibrary } from 'react-native-image-picker';
import RNFS from 'react-native-fs';

const categories = [
  { label: 'Digital Painting', value: 'digital_painting' },
  { label: 'Photography', value: 'photography' },
  { label: 'Nature', value: 'nature' },
  { label: 'Sketch', value: 'sketch' },
  { label: '3D Art', value: '3d_art' },
  { label: 'Other', value: 'other' }
];

export default function AddScreen({ navigation }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);

  const handleSave = async () => {
    if (!title || !description || !image || !category) {
      Alert.alert('Error', 'Please fill all fields & upload an image.');
      return;
    }

    setLoading(true);

    try {
      const uid = auth.currentUser.uid;
     
      await addDoc(collection(db, 'artwork'), {
        title,
        category,
        description,
        imageUrl: image,
        artistId: uid,
        createdAt: serverTimestamp(),
      });

      Alert.alert("Success", "Artwork uploaded successfully!");
      
      
      setTitle('');
      setCategory('');
      setDescription('');
      setImage(null);

      navigation.goBack();

    } catch (error) {
      console.error("Error uploading artwork:", error);
      Alert.alert("Error", "Failed to upload artwork.");
    } finally {
      setLoading(false);
    }
  };

  const pickImage = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.6,
        maxWidth: 800,
        maxHeight: 800,
      },
      async (response) => {
        if (response.didCancel) return;
        if (response.errorMessage) {
          Alert.alert('Error', response.errorMessage);
          return;
        }
        if (response.assets && response.assets.length > 0) {
          const uri = response.assets[0].uri;
          try {
            const base64String = await RNFS.readFile(uri, 'base64');
            setImage(`data:image/jpeg;base64,${base64String}`);
          } catch (error) {
            Alert.alert('Error:', 'Failed to convert image to base64.');
          }
        }
      }
    );
  };

  const selectCategory = (selectedCategory) => {
    setCategory(selectedCategory.value);
    setShowCategoryModal(false);
  };

  const getCategoryLabel = (value) => {
    const cat = categories.find(c => c.value === value);
    return cat ? cat.label : 'Select Category';
  };

  const renderCategoryItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.categoryItem}
      onPress={() => selectCategory(item)}
      activeOpacity={0.7}
    >
      <Text style={styles.categoryItemText}>{item.label}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={Colors.background} barStyle="light-content" />

     
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.headerButton}>Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add Artwork</Text>
        <TouchableOpacity onPress={handleSave} disabled={loading}>
          <Text style={[styles.headerButton, loading && { opacity: 0.6 }]}>
            {loading ? 'Uploading...' : 'Save'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView 
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        
        <TouchableOpacity 
          style={styles.imageBox}
          onPress={pickImage}
          disabled={loading}
        >
          {image ? (
            <Image source={{ uri: image }} style={styles.imagePreview} />
          ) : (
            <View style={styles.imagePlaceholderContainer}>
              <Text style={styles.imagePlaceholder}>📸</Text>
              <Text style={styles.imagePlaceholderText}>Tap to Upload Image</Text>
            </View>
          )}
        </TouchableOpacity>

        
        <TextInput
          style={styles.input}
          placeholder="Artwork Title"
          placeholderTextColor={Colors.textSecondary}
          value={title}
          onChangeText={setTitle}
          editable={!loading}
        />

       
        <TouchableOpacity 
          style={styles.categoryPicker}
          onPress={() => setShowCategoryModal(true)}
          disabled={loading}
        >
          <Text style={[
            styles.categoryPickerText,
            !category && styles.categoryPickerPlaceholder
          ]}>
            {getCategoryLabel(category)}
          </Text>
          <Text style={styles.dropdownArrow}>▼</Text>
        </TouchableOpacity>

       
        <TextInput
          style={[styles.input, styles.descriptionInput]}
          placeholder="Write a short description..."
          placeholderTextColor={Colors.textSecondary}
          value={description}
          onChangeText={setDescription}
          multiline
          editable={!loading}
          textAlignVertical="top"
        />

      
        <TouchableOpacity 
          style={[styles.saveBtn, loading && styles.saveBtnDisabled]} 
          onPress={handleSave} 
          disabled={loading}
          activeOpacity={0.8}
        >
          <Text style={styles.saveBtnText}>
            {loading ? 'Uploading...' : 'Save Artwork'}
          </Text>
          {!loading && <Text style={styles.saveBtnEmoji}>🎨</Text>}
        </TouchableOpacity>

        <View style={styles.bottomPadding} />
      </ScrollView>

    
      <Modal
        visible={showCategoryModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowCategoryModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Category</Text>
              <TouchableOpacity 
                onPress={() => setShowCategoryModal(false)}
                style={styles.closeButton}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>
            
            <FlatList
              data={categories}
              renderItem={renderCategoryItem}
              keyExtractor={(item) => item.value}
              showsVerticalScrollIndicator={false}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: Colors.background 
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: Colors.background,
    borderBottomWidth: 1,
    borderBottomColor: '#333'
  },
  headerTitle: { 
    color: Colors.textPrimary, 
    fontSize: 20, 
    fontWeight: 'bold' 
  },
  headerButton: { 
    color: Colors.primary, 
    fontSize: 16,
    fontWeight: '600'
  },
  content: { 
    padding: 16,
    flexGrow: 1
  },
  imageBox: {
    backgroundColor: '#1c1c1c',
    height: 240,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#333',
    borderStyle: 'dashed'
  },
  imagePlaceholderContainer: {
    alignItems: 'center',
    justifyContent: 'center'
  },
  imagePlaceholder: { 
    fontSize: 40,
    marginBottom: 8
  },
  imagePlaceholderText: {
    color: Colors.textSecondary, 
    fontSize: 16,
    fontWeight: '500'
  },
  imagePreview: { 
    width: '100%', 
    height: '100%', 
    borderRadius: 14
  },
  input: {
    backgroundColor: '#1c1c1c',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: Colors.textPrimary,
    fontSize: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#333'
  },
  descriptionInput: {
    height: 100,
    paddingTop: 14
  },
 
  categoryPicker: {
    backgroundColor: '#1c1c1c',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#333',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  categoryPickerText: {
    color: Colors.textPrimary,
    fontSize: 16,
    flex: 1
  },
  categoryPickerPlaceholder: {
    color: Colors.textSecondary
  },
  dropdownArrow: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: 'bold'
  },
 
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20
  },
  modalContainer: {
    backgroundColor: '#1c1c1c',
    borderRadius: 16,
    width: '100%',
    maxWidth: 350,
    maxHeight: 400,
    borderWidth: 1,
    borderColor: '#333'
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#333'
  },
  modalTitle: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: 'bold'
  },
  closeButton: {
    padding: 4
  },
  closeButtonText: {
    color: Colors.primary,
    fontSize: 18,
    fontWeight: 'bold'
  },
  categoryItem: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a2a'
  },
  categoryItemText: {
    color: Colors.textPrimary,
    fontSize: 16
  },
  saveBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6
  },
  saveBtnDisabled: {
    backgroundColor: '#666',
    shadowOpacity: 0
  },
  saveBtnText: { 
    textAlign: 'center', 
    color: '#fff', 
    fontSize: 18, 
    fontWeight: 'bold',
    marginRight: 8
  },
  saveBtnEmoji: {
    fontSize: 18
  },
  bottomPadding: {
    height: 20
  }
});