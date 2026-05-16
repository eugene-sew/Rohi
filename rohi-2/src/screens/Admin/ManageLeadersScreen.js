import React, { useState } from 'react';
import { 
  View, Text, TouchableOpacity, StyleSheet, SafeAreaView, 
  Platform, StatusBar, FlatList, Image, TextInput 
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons'; 
import { groupsData } from '../../data/mockData';

export default function ManageLeadersScreen({ navigation }) {
  const [searchQuery, setSearchQuery] = useState('');

  // Compiles leaders and their groups from the mockData dynamically
  const compileLeadersData = () => {
    const leadersMap = {};

    Object.keys(groupsData).forEach(key => {
      const group = groupsData[key];
      const leaderName = group.leader;
      
      if (!leadersMap[leaderName]) {
        // Find the leader's profile photo from the group members list
        const leaderProfile = group.members.find(m => m.name === leaderName);
        leadersMap[leaderName] = {
          id: leaderName, 
          name: leaderName,
          photo: leaderProfile ? leaderProfile.photo : 'https://upload.wikimedia.org/wikipedia/commons/7/7c/Profile_avatar_placeholder_large.png',
          groups: []
        };
      }

      leadersMap[leaderName].groups.push({
        id: group.id,
        name: group.groupName,
        type: group.type,
        dbKey: key 
      });
    });

    // Return sorted alphabetically by name
    return Object.values(leadersMap).sort((a, b) => a.name.localeCompare(b.name));
  };

  const leadersList = compileLeadersData().filter(leader => 
    leader.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={28} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Manage Leaders</Text>
        <View style={{ width: 28 }} />
      </View>

      {/* 🔍 Search Bar Added */}
      <View style={styles.searchSection}>
        <View style={styles.searchBar}>
          <MaterialCommunityIcons name="magnify" size={22} color="#666" />
          <TextInput 
            style={styles.searchInput}
            placeholder="Search leaders..."
            placeholderTextColor="#666"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      <FlatList 
        data={leadersList}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={styles.card}
            onPress={() => navigation.navigate('GroupDetail', { leaderName: item.name, isAdmin: true })}
          >
            <View style={styles.cardHeader}>
              <Image source={{ uri: item.photo }} style={styles.avatar} />
              <View style={styles.leaderInfo}>
                <Text style={styles.leaderName}>{item.name}</Text>
                <Text style={styles.roleText}>
                  Managing {item.groups.length} {item.groups.length === 1 ? 'Group' : 'Groups'}
                </Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={24} color="#444" />
            </View>

            {/* Cleaned up Badges */}
            <View style={styles.badgesContainer}>
              {item.groups.map(group => (
                <View 
                  key={group.id} 
                  style={[
                    styles.groupBadge, 
                    { backgroundColor: group.type === 'Bacenta' ? 'rgba(26, 188, 156, 0.1)' : 'rgba(52, 152, 219, 0.1)' }
                  ]}
                >
                  <MaterialCommunityIcons 
                    name={group.type === 'Bacenta' ? "home-group" : "airplane-takeoff"} 
                    size={14} 
                    color={group.type === 'Bacenta' ? "#1abc9c" : "#3498db"} 
                    style={{ marginRight: 4 }}
                  />
                  <Text style={[styles.badgeText, { color: group.type === 'Bacenta' ? "#1abc9c" : "#3498db" }]}>
                    {group.name}
                  </Text>
                </View>
              ))}
            </View>
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity 
        style={styles.fab} 
        onPress={() => navigation.navigate('SelectMember', { actionType: 'promoteLeader' })}
      >
        <MaterialCommunityIcons name="account-plus" size={28} color="#FFF" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, borderBottomWidth: 1, borderBottomColor: '#1A1A1A' },
  backBtn: { padding: 5, marginLeft: -5 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#FFF' },
  
  // Search Bar Styles
  searchSection: { paddingHorizontal: 20, marginTop: 15 },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1A1A1A', paddingHorizontal: 15, paddingVertical: Platform.OS === 'ios' ? 12 : 8, borderRadius: 12, borderWidth: 1, borderColor: '#333' },
  searchInput: { flex: 1, color: '#FFF', marginLeft: 10, fontSize: 16 },

  listContent: { padding: 20, paddingBottom: 100 },
  card: { backgroundColor: '#1A1A1A', borderRadius: 20, padding: 16, marginBottom: 15, borderWidth: 1, borderColor: '#333' },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  avatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#333', marginRight: 15 },
  leaderInfo: { flex: 1 },
  leaderName: { color: '#FFF', fontSize: 17, fontWeight: 'bold', marginBottom: 2 },
  roleText: { color: '#888', fontSize: 12, fontWeight: '500' },

  badgesContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  groupBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  badgeText: { fontSize: 11, fontWeight: 'bold' },

  fab: { position: 'absolute', bottom: 30, right: 30, width: 60, height: 60, borderRadius: 30, backgroundColor: '#e67e22', justifyContent: 'center', alignItems: 'center', elevation: 8 }
});