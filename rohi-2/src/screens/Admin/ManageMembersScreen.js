import React, { useState } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, Image, StyleSheet, SafeAreaView, Platform, StatusBar } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons'; 
import { groupsData, otherMembersData } from '../../data/mockData';

export default function ManageMembersScreen({ navigation }) {
  const [searchText, setSearchText] = useState('');

  let allChurchMembers = [...otherMembersData];
  Object.values(groupsData).forEach(group => {
    if (group.members) {
      allChurchMembers = [...allChurchMembers, ...group.members];
    }
  });

  const uniqueMembers = [...new Map(allChurchMembers.map(item => [item.id, item])).values()];

  const filteredMembers = uniqueMembers.filter(item => 
    item.name.toLowerCase().includes(searchText.toLowerCase()) || 
    (item.phone && item.phone.includes(searchText))
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#FFF" />
        </TouchableOpacity>
        <View>
          <Text style={styles.screenTitle}>Global Database</Text>
          <Text style={styles.subTitle}>Manage All Members</Text>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <MaterialCommunityIcons name="magnify" size={24} color="#888" />
          <TextInput 
            style={styles.searchInput} 
            placeholder="Search by name or number..." 
            placeholderTextColor="#666"
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>
      </View>

      <FlatList 
        data={filteredMembers}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={styles.memberRow} 
            // 1. Row Click: View Profile (Passing isAdmin flag so the profile knows to show the edit button)
            onPress={() => navigation.navigate('MemberDetail', { member: item, isAdmin: true })}
          >
            <Image source={{ uri: item.photo }} style={styles.avatar} />
            <View style={{ flex: 1 }}>
              <Text style={styles.memberName}>{item.name}</Text>
              <Text style={styles.memberRole}>{item.role}</Text>
            </View>
            
            {/* 2. Pen Icon Click: Quick Edit */}
            <TouchableOpacity 
              style={styles.editIconBtn}
              onPress={() => navigation.navigate('AdminEditMember', { member: item })}
            >
              <MaterialCommunityIcons name="pencil-outline" size={24} color="#e67e22" />
            </TouchableOpacity>
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('AdminAddMember')}>
        <MaterialCommunityIcons name="plus" size={30} color="#FFF" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 10, marginTop: 10 },
  backButton: { marginRight: 15 },
  screenTitle: { fontSize: 24, fontWeight: 'bold', color: '#FFF' },
  subTitle: { color: '#e67e22', fontSize: 14, marginTop: 2 },
  searchContainer: { paddingHorizontal: 20, paddingBottom: 15 },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1A1A1A', padding: 12, borderRadius: 10 },
  searchInput: { flex: 1, marginLeft: 10, color: '#FFF', fontSize: 16 },
  listContent: { paddingHorizontal: 20, paddingBottom: 100 },
  memberRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1A1A1A', padding: 15, borderRadius: 12, marginBottom: 10 },
  avatar: { width: 50, height: 50, borderRadius: 25, marginRight: 15, backgroundColor: '#444' },
  memberName: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  memberRole: { color: '#888', fontSize: 13, marginTop: 2 },
  editIconBtn: { padding: 5 }, // Added some padding to make it easier to tap
  fab: { position: 'absolute', bottom: 30, right: 30, width: 60, height: 60, borderRadius: 30, backgroundColor: '#e67e22', justifyContent: 'center', alignItems: 'center', elevation: 8, shadowColor: '#000', shadowOpacity: 0.3, shadowOffset: { width: 0, height: 4 }, shadowRadius: 5 }
});