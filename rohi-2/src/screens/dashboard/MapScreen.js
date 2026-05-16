import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, SafeAreaView, Text, Platform, StatusBar } from 'react-native';
import MapView, { Marker } from 'react-native-maps'; // Removed Callout to ensure stability
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { groupsData } from '../../data/mockData';

export default function MapScreen({ navigation }) {
  const [allMembers, setAllMembers] = useState([]);

  useEffect(() => {
    // Flatten all members from all groups in mockData into a single array
    let combinedMembers = [];
    
    Object.values(groupsData).forEach(group => {
      if (group.members) {
        const membersWithGroupInfo = group.members.map(member => ({
          ...member,
          groupName: group.groupName // Tag them with their group
        }));
        combinedMembers = [...combinedMembers, ...membersWithGroupInfo];
      }
    });

    // Filter out anyone who doesn't have coordinates in the mockData yet
    const membersWithLocations = combinedMembers.filter(m => m.lat && m.lng);
    setAllMembers(membersWithLocations);
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={28} color="#121212" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Global Member Map</Text>
        <View style={{ width: 28 }} />
      </View>

      <MapView 
        style={styles.map}
        initialRegion={{
          latitude: -37.7750, // Centered on Melbourne's West
          longitude: 144.8350,
          latitudeDelta: 0.15, 
          longitudeDelta: 0.15,
        }}
      >
        {allMembers.map((member, index) => (
          <Marker 
            key={index}
            coordinate={{ latitude: member.lat, longitude: member.lng }}
            title={member.name}
            description={`${member.groupName} • Tap for profile`}
            onCalloutPress={() => navigation.navigate('MemberDetail', { member })}
          />
        ))}
      </MapView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 15, backgroundColor: '#FFF', borderBottomWidth: 1, borderColor: '#EEE', zIndex: 10 },
  backBtn: { padding: 5 },
  headerTitle: { color: '#121212', fontSize: 18, fontWeight: 'bold' },
  map: { flex: 1 }
});