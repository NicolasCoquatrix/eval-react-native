import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Obstacle } from '../../types/obstacle';

export default function HomeScreen() {
  const safeAreaInsets = useSafeAreaInsets();

  const [obstacles, setObstacles] = useState([]);

  useEffect(() => {
    loadObstacles();
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadObstacles();
    }, [])
  );

  const loadObstacles = async () => {
    try {
      const data = await AsyncStorage.getItem('obstacles');
      if (data !== null) {
        setObstacles(JSON.parse(data));
      }
    } catch (error) {
      console.error('Erreur de chargement des obstacles :', error);

      if (Platform.OS === 'web') {
        window.alert('Erreur de chargement des obstacles.');
      } else {
        Alert.alert('Erreur', 'Erreur de chargement des obstacles.');
      }
    }
  };

  const deleteObstacle = async (indexToDelete: number) => {
    const updated = obstacles.filter((_, index) => index !== indexToDelete);
    setObstacles(updated);
    await AsyncStorage.setItem('obstacles', JSON.stringify(updated));
  };

  const renderObstacle = ({ item, index }: { item: Obstacle; index: number }) => (
    <View key={index} style={styles.obstacleItem}>
      <View style={styles.obstacleContent}>
        <View style={styles.obstacleInfos}>
          <Ionicons name="construct" size={24} color="#6AA267" />
          <Text style={styles.obstacleText}>{item.description}</Text>
        </View>
        {item.latitude && item.longitude && (
          <View style={styles.obstacleInfos}>
            <Ionicons name="location" size={24} color="#6AA267" />
            <Text style={styles.locationText}>{`${item.latitude}, ${item.longitude}`}</Text>
          </View>
        )}
      </View>

      <TouchableOpacity onPress={() => confirmDelete(index)} style={styles.deleteButton}>
        <Ionicons name="trash-outline" size={20} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );

  const confirmDelete = (index: number) => {
    if (Platform.OS === 'web') {
      const confirmed = window.confirm('Supprimer cet obstacle ?');
      if (confirmed) {
        deleteObstacle(index);
      }
    } else {
      Alert.alert(
        'Confirmation',
        'Supprimer cet obstacle ?',
        [
          { text: 'Annuler', style: 'cancel' },
          { text: 'Supprimer', style: 'destructive', onPress: () => deleteObstacle(index) },
        ],
        { cancelable: true }
      );
    }
  };

  const usefulContacts = [
    { name: 'Responsable', phone: '06 12 34 56 78' },
    { name: 'Police', phone: '17' },
    { name: 'Urgences', phone: '18 / 15 / 112' },
  ];

  return (
    <>
      <View style={[styles.header, { paddingTop: safeAreaInsets.top + 20 }]}>
        <Ionicons name="trail-sign" size={70} color="#FFFFFF"/>
      </View>

      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        <View>
          <Text style={styles.title}>Obstacles à venir</Text>

          <View style={styles.obstacleList}>
            {obstacles.length === 0 ? (
              <Text style={styles.empty}>Aucun obstacle enregistré.</Text>
            ) : (
              obstacles.map((item, index) => renderObstacle({ item, index }))
            )}
          </View>
        </View>

        <View>
          <Text style={styles.title}>Contacts utiles</Text>
            <View>
              {usefulContacts.map((contact, index) => (
                <View key={index} style={styles.contactItem}>
                  <Text style={styles.contactTitle}>{contact.name} : </Text>
                  <Text style={styles.contactText}>{contact.phone}</Text>
                </View>
              ))}
            </View>
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#6AA267',
    paddingBottom: 20,
    alignItems: 'center',
  },
  container: {
    flex: 1,
    padding: 15,
    backgroundColor: '#F3F7F2',
  },
  scrollContent: {
    justifyContent: 'space-between',
    flexGrow: 1,
    paddingBottom: 30,
  },
  title: {
    fontSize: 25,
    marginVertical: 10,
    fontWeight: 'bold',
  },
  obstacleList : {
    justifyContent: 'space-between',
  },
  obstacleItem: {
    backgroundColor: '#CDE0CC',
    padding: 12,
    marginVertical: 5,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  obstacleContent: {
    flex: 1,
    flexShrink: 1,
  },
  obstacleInfos: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  obstacleText: {
    fontSize: 16,
    fontWeight: 'bold',
    flexShrink: 1,
    flexWrap: 'wrap',
  },
  locationText: {
    fontSize: 16,
    marginVertical: 2,
  },
  deleteButton: {
    marginLeft: 10,
    backgroundColor: '#6AA267',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  deleteButtonText: {
    color: '#6AA267',
  },
  contactItem: {
    backgroundColor: '#CDE0CC',
    padding: 10,
    borderRadius: 10,
    marginVertical: 5,
    flexDirection: 'row',
  },
  contactTitle: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  contactText: {
    fontSize: 15,
  },
  empty: {
    fontStyle: 'italic',
    color: '#999999',
    marginVertical: 10,
  },
});
