import React, { useState } from 'react';
import { 
  View, Text, StyleSheet, SafeAreaView, ScrollView, 
  Image, TouchableOpacity, Platform, StatusBar 
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { groupsData } from '../../data/mockData';

export default function GroupDetailScreen({ route, navigation }) {
  const { group, leaderName, isAdmin } = route.params || {};

  let leaderGroups = [];
  
  if (group) {
    leaderGroups = [group];
  } else if (leaderName) {
    leaderGroups = Object.keys(groupsData)
      .filter(key => groupsData[key].leader === leaderName)
      .map(key => ({ dbKey: key, ...groupsData[key] }));
  }

  if (leaderGroups.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: 20 }}>
          <MaterialCommunityIcons name="arrow-left" size={28} color="#FFF" />
        </TouchableOpacity>
        <Text style={{ color: '#ff4d6d', textAlign: 'center', marginTop: 50, fontSize: 16 }}>
          Could not load group data.
        </Text>
      </SafeAreaView>
    );
  }

  const [selectedIndex, setSelectedIndex] = useState(0);
  const activeGroup = leaderGroups[selectedIndex];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialCommunityIcons name="arrow-left" size={28} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{leaderName ? `${leaderName}'s Groups` : 'Group Details'}</Text>
        <View style={{ width: 28 }} />
      </View>

      {leaderGroups.length > 1 && (
        <View style={styles.toggleWrapper}>
          <View style={styles.toggleContainer}>
            {leaderGroups.map((g, index) => (
              <TouchableOpacity 
                key={g.id}
                style={[styles.toggleBtn, selectedIndex === index && styles.activeToggleBtn]}
                onPress={() => setSelectedIndex(index)}
              >
                <Text style={[styles.toggleText, selectedIndex === index && styles.activeToggleText]}>
                  {g.type}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Image source={{ uri: activeGroup.photo }} style={styles.heroImage} />

        <View style={styles.infoSection}>
          <Text style={styles.groupName}>{activeGroup.groupName}</Text>
          <Text style={styles.leaderName}>Leader: {activeGroup.leader}</Text>
          
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{activeGroup.members.length}</Text>
              <Text style={styles.statLabel}>Total Members</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{activeGroup.stats.sunday.attendance}</Text>
              <Text style={styles.statLabel}>Avg Sunday</Text>
            </View>
          </View>
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity 
            style={styles.actionBtn}
            onPress={() => navigation.navigate('AdminEditGroup', { group: activeGroup })}
          >
            <MaterialCommunityIcons name="pencil" size={20} color="#e67e22" />
            <Text style={styles.actionBtnText}>Edit Group</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionBtn}
            onPress={() => navigation.navigate('ServiceHistory', { groupType: activeGroup.dbKey || activeGroup.id, isAdmin: true })}
          >
            <MaterialCommunityIcons name="history" size={20} color="#1abc9c" />
            <Text style={[styles.actionBtnText, { color: '#1abc9c' }]}>History</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Current Roster</Text>
        {activeGroup.members.map(member => (
          <TouchableOpacity 
            key={member.id} 
            style={styles.memberCard}
            onPress={() => navigation.navigate('MemberDetail', { member, isAdmin: true })}
          >
            <Image source={{ uri: member.photo }} style={styles.avatar} />
            <View style={{ flex: 1 }}>
              <Text style={styles.memberName}>{member.name}</Text>
              <Text style={styles.memberRole}>{member.role}</Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={24} color="#555" />
          </TouchableOpacity>
        ))}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, borderBottomWidth: 1, borderBottomColor: '#1A1A1A' },
  backBtn: { padding: 5, marginLeft: -5 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#FFF' },
  
  toggleWrapper: { alignItems: 'center', marginTop: 15, marginBottom: 5 },
  toggleContainer: { flexDirection: 'row', backgroundColor: '#1A1A1A', borderRadius: 20, padding: 4, width: '80%' },
  toggleBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 16 },
  activeToggleBtn: { backgroundColor: '#e67e22' }, 
  toggleText: { color: '#888', fontWeight: '600', fontSize: 13 },
  activeToggleText: { color: '#FFF', fontWeight: 'bold' },

  scrollContent: { padding: 20, paddingBottom: 40 },
  heroImage: { width: '100%', height: 200, borderRadius: 16, marginBottom: 20 },
  
  infoSection: { marginBottom: 25 },
  groupName: { fontSize: 26, fontWeight: 'bold', color: '#FFF', marginBottom: 5 },
  leaderName: { fontSize: 16, color: '#888', marginBottom: 20 },
  
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#1A1A1A', padding: 20, borderRadius: 16 },
  statBox: { alignItems: 'center', flex: 1 },
  statValue: { fontSize: 22, fontWeight: 'bold', color: '#FFF', marginBottom: 4 },
  statLabel: { fontSize: 12, color: '#888', textTransform: 'uppercase', letterSpacing: 1 },

  actionRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 30 },
  actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#1A1A1A', padding: 15, borderRadius: 12, marginHorizontal: 5, borderWidth: 1, borderColor: '#333' },
  actionBtnText: { color: '#e67e22', fontSize: 14, fontWeight: 'bold', marginLeft: 8 },

  sectionTitle: { color: '#888', fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 15 },
  memberCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1A1A1A', padding: 12, borderRadius: 12, marginBottom: 10 },
  avatar: { width: 46, height: 46, borderRadius: 23, backgroundColor: '#333', marginRight: 15 },
  memberName: { color: '#FFF', fontSize: 16, fontWeight: 'bold', marginBottom: 2 },
  memberRole: { color: '#888', fontSize: 13 },
});