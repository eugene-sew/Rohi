import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  SafeAreaView, 
  ScrollView, 
  Platform, 
  StatusBar,
  Image,
  Alert 
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { groupsData } from '../../data/mockData';

export default function ManageGroupsScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState('Bacenta');

  // Convert our groups object into an array for the list
  const allGroups = Object.keys(groupsData).map(key => ({
    id: key,
    ...groupsData[key]
  }));

  // Filter groups based on the active tab
  const filteredGroups = allGroups.filter(group => group.type === activeTab);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.screenTitle}>Manage Groups</Text>
        {/* Added a blank view to keep the title perfectly centered since we moved the + button */}
        <View style={{ width: 24 }} /> 
      </View>

      {/* Toggle Switch for Bacenta vs Basonta */}
      <View style={styles.toggleWrapper}>
        <View style={styles.toggleContainer}>
          <TouchableOpacity 
            style={[styles.toggleBtn, activeTab === 'Bacenta' && styles.activeBtn]} 
            onPress={() => setActiveTab('Bacenta')}
          >
            <Text style={[styles.toggleText, activeTab === 'Bacenta' && styles.activeText]}>Bacentas</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.toggleBtn, activeTab === 'Basonta' && styles.activeBtn]} 
            onPress={() => setActiveTab('Basonta')}
          >
            <Text style={[styles.toggleText, activeTab === 'Basonta' && styles.activeText]}>Basontas</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sectionLabel}>Active {activeTab}s</Text>
        
        {filteredGroups.map((group) => (
          <TouchableOpacity 
            key={group.id} 
            style={styles.groupCard}
            // 1. Row Click: View Group Details
            onPress={() => navigation.navigate('GroupDetail', { group, isAdmin: true })}
          >
            <View style={[styles.typeIndicator, { backgroundColor: group.type === 'Bacenta' ? '#1abc9c' : '#3498db' }]} />
            <View style={styles.groupInfo}>
              <Text style={styles.groupName}>{group.groupName}</Text>
              <Text style={styles.leaderName}>Leader: {group.leader}</Text>
            </View>
            
            {/* 2. Pen Icon Click: Quick Edit */}
            <TouchableOpacity 
              style={styles.editIconBtn}
              onPress={() => navigation.navigate('AdminEditGroup', { group })}
            >
              <MaterialCommunityIcons name="pencil-outline" size={24} color="#e67e22" />
            </TouchableOpacity>
          </TouchableOpacity>
        ))}

        {filteredGroups.length === 0 && (
          <Text style={{color: '#888', textAlign: 'center', marginTop: 20}}>No {activeTab}s found.</Text>
        )}

        <TouchableOpacity style={styles.archiveBtn}>
          <Text style={styles.archiveBtnText}>View Archived Groups</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* NEW: Floating Action Button to Add Group */}
      <TouchableOpacity 
        style={styles.fab} 
        onPress={() => navigation.navigate('AdminAddGroup')}
      >
        <MaterialCommunityIcons name="plus" size={30} color="#FFF" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, borderBottomWidth: 1, borderBottomColor: '#1A1A1A' },
  screenTitle: { fontSize: 20, fontWeight: 'bold', color: '#FFF' },
  
  // Toggle Styles
  toggleWrapper: { alignItems: 'center', marginTop: 15, marginBottom: 5 },
  toggleContainer: { flexDirection: 'row', backgroundColor: '#1A1A1A', borderRadius: 20, padding: 4, width: '80%' },
  toggleBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 18 },
  activeBtn: { backgroundColor: '#d35400' }, 
  toggleText: { color: '#888', fontWeight: '600', fontSize: 14 },
  activeText: { color: '#FFF', fontWeight: 'bold' },

  scrollContent: { padding: 20, paddingBottom: 100 }, // Added padding so FAB doesn't block last item
  sectionLabel: { color: '#888', fontSize: 12, fontWeight: 'bold', marginBottom: 15, textTransform: 'uppercase', letterSpacing: 1 },
  groupCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1A1A1A', padding: 15, borderRadius: 15, marginBottom: 12 },
  typeIndicator: { width: 4, height: 30, borderRadius: 2, marginRight: 15 },
  groupInfo: { flex: 1 },
  groupName: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  leaderName: { color: '#888', fontSize: 13, marginTop: 2 },
  editIconBtn: { padding: 5 },
  archiveBtn: { marginTop: 20, padding: 15, alignItems: 'center' },
  archiveBtnText: { color: '#666', fontSize: 14, fontWeight: '600' },
  
  // FAB Styles
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#e67e22',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 5,
  }
});