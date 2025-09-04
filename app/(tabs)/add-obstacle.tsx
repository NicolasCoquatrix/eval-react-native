import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Obstacle } from '../../types/obstacle';

export default function AddObstacleScreen() {
  const safeAreaInsets = useSafeAreaInsets();

  const router = useRouter();

  const [description, setDescription] = useState('');
  const [latitude, setLatitude] = useState<string>('');
  const [longitude, setLongitude] = useState<string>('');
  const [loadingLocation, setLoadingLocation] = useState(false);

  const handleGetCurrentLocation = async () => {
    try {
      setLoadingLocation(true);

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        if (Platform.OS === 'web') {
          window.alert('Permission refusée : La localisation est requise.');
        } else {
          Alert.alert('Permission refusée', 'La localisation est requise.');
        }

        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      setLatitude(location.coords.latitude.toString());
      setLongitude(location.coords.longitude.toString());
    } catch (error) {
      console.error('Impossible de récupérer la localisation :', error);

      if (Platform.OS === 'web') {
        window.alert('Impossible de récupérer la localisation.');
      } else {
        Alert.alert('Erreur', 'Impossible de récupérer la localisation.');
      }
    } finally {
      setLoadingLocation(false);
    }
  };

  const handleSave = async () => {
    if (!description.trim()) {
      if (Platform.OS === 'web') {
        window.alert('Veuillez entrer une description.');
      } else {
        Alert.alert('Erreur', 'Veuillez entrer une description.');
      }
      return;
    }

    const newObstacle: Obstacle = {
      description,
      latitude: latitude ? parseFloat(latitude) : undefined,
      longitude: longitude ? parseFloat(longitude) : undefined,
    };

    try {
      const existingData = await AsyncStorage.getItem('obstacles');
      const obstacles: Obstacle[] = existingData ? JSON.parse(existingData) : [];

      const updated = [...obstacles, newObstacle];
      await AsyncStorage.setItem('obstacles', JSON.stringify(updated));

      setDescription('');
      setLatitude('');
      setLongitude('');
      router.replace('/');
    } catch (error) {
      console.error('Impossible d\'enregistrer cet obstacle :', error);

      if (Platform.OS === 'web') {
        window.alert('Impossible d\'enregistrer cet obstacle.');
      } else {
        Alert.alert('Erreur', 'Impossible d\'enregistrer cet obstacle.');
      }
    }
  };

  return (
    <>
      <View style={[styles.header, { paddingTop: safeAreaInsets.top + 20 }]}>
        <Ionicons name="construct" size={70} color="#FFFFFF"/>
      </View>

      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
       <View>
          <Text style={styles.title}>Ajouter un obstacle</Text>

          <Text style={styles.label}>Description de l&apos;obstacle</Text>
          <TextInput
            style={styles.input}
            value={description}
            onChangeText={setDescription}
            placeholder="Ex: Feu tricolore à démonter"
          />

          <Text style={styles.label}>Coordonnées GPS (optionnel)</Text>
          <TextInput
            style={styles.input}
            value={latitude}
            onChangeText={setLatitude}
            keyboardType="numeric"
            placeholder="Latitude"
          />
          <TextInput
            style={styles.input}
            value={longitude}
            onChangeText={setLongitude}
            keyboardType="numeric"
            placeholder="Longitude"
          />

          <TouchableOpacity style={styles.button} onPress={handleGetCurrentLocation} disabled={loadingLocation} >
            <Ionicons name="location" size={24} color="#FFFFFF"/>
            <Text style={styles.buttonText}>Utiliser ma position actuelle</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.button} onPress={handleSave}>
          <Ionicons name="add-circle" size={24} color="#FFFFFF"/>
          <Text style={styles.buttonText}>Enregistrer l&apos;obstacle</Text>
        </TouchableOpacity>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#6AA267',
    padding: 20,
    alignItems: 'center',
  },
  container: {
    flex: 1,
    padding: 15,
    backgroundColor: '#F3F7F2',
  },
  scrollContent: {
    justifyContent: 'space-between',
    flex: 1,
    paddingBottom: 30,
  },
  title: {
    fontSize: 25,
    marginVertical: 10,
    fontWeight: 'bold',
  },
  label: {
    marginTop: 12,
    marginBottom: 4,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderColor: '#aaa',
    borderRadius: 5,
    padding: 10,
    marginBottom: 10,
  },
  button: {
    backgroundColor: '#6AA267',
    padding: 10,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    marginStart: 5,
    color: '#FFFFFF',
    fontSize: 18,
  },
});
