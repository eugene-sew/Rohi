import { useState, useEffect, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, SafeAreaView,
  Platform, StatusBar, ScrollView, ActivityIndicator, Image, Alert,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { membersAPI, followupsAPI } from '../../services/api';
import ErrorState from '../../components/ErrorState';

export default function VisitationListScreen({ route, navigation }) {
  const { groupId, groupName } = route.params ?? {};

  const [pendingVisits, setPendingVisits] = useState([]);
  const [completedVisits, setCompletedVisits] = useState([]);
  const [allMembers, setAllMembers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [membersRes, fuRes] = await Promise.all([
        membersAPI.list(groupId ? { group: groupId } : {}),
        followupsAPI.list({ group: groupId, method: 'visit' }),
      ]);
      setAllMembers(membersRes.data);
      const all = fuRes.data ?? [];
      setPendingVisits(all.filter(f => f.status === 'pending' || f.status === 'in_progress'));
      setCompletedVisits(all.filter(f => f.status === 'completed'));
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, [groupId]);

  useEffect(() => { load(); }, [load]);

  const handleLogVisit = (followup) => {
    navigation.navigate('FollowUpReport', {
      followupId: followup.id,
      memberId: followup.member,
      memberName: followup.member_name,
      memberPhone: followup.member_phone,
      method: 'Visit',
      groupId,
      onDone: load,
    });
  };

  const handleAddMember = (member) => {
    // Create a new pending visit follow-up for this member
    followupsAPI.create({
      member: member.id,
      method: 'visit',
      priority: 'medium',
      reason: 'Missed Sunday service',
    }).then(res => {
      setPendingVisits(prev => [res.data, ...prev]);
    }).catch(err => {
      Alert.alert('Error', err.message ?? 'Could not create follow-up.');
    });
  };

  const showMemberPicker = () => {
    // Filter out members already in the queue
    const queuedIds = new Set([
      ...pendingVisits.map(f => f.member),
      ...completedVisits.map(f => f.member),
    ]);
    const available = allMembers.filter(m => !queuedIds.has(m.id));
    if (available.length === 0) {
      Alert.alert('All members added', 'All group members are already in the visitation queue.');
      return;
    }
    // Simple picker using Alert (ActionSheet style)
    Alert.alert(
      'Add Member to Visitation',
      'Select a member:',
      [
        ...available.slice(0, 6).map(m => ({ text: m.name, onPress: () => handleAddMember(m) })),
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <Header navigation={navigation} groupName={groupName} />
        <View style={styles.center}><ActivityIndicator size="large" color="#e67e22" /></View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <Header navigation={navigation} groupName={groupName} />
        <ErrorState error={error} onRetry={load} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header navigation={navigation} groupName={groupName} />

      <View style={[styles.infoBanner, { backgroundColor: '#e67e22' }]}>
        <MaterialCommunityIcons name="walk" size={24} color="#FFF" />
        <Text style={styles.infoText}>Visit members who missed Sunday service.</Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={[styles.statNumber, { color: '#e74c3c' }]}>{pendingVisits.length}</Text>
          <Text style={styles.statLabel}>Pending</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statNumber, { color: '#2ecc71' }]}>{completedVisits.length}</Text>
          <Text style={styles.statLabel}>Done</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sectionHeader}>To Be Visited</Text>
        {pendingVisits.length === 0 ? (
          <Text style={styles.emptyText}>No pending visitations. Tap + to add a member.</Text>
        ) : (
          pendingVisits.map(item => (
            <View key={item.id} style={styles.card}>
              <View style={[styles.avatar, styles.avatarPlaceholder]}>
                <MaterialCommunityIcons name="account" size={22} color="#555" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.member_name}</Text>
                <Text style={styles.subtext}>{item.reason || 'Awaiting Visit'}</Text>
              </View>
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: '#e67e22' }]}
                onPress={() => handleLogVisit(item)}
              >
                <Text style={styles.btnText}>Log Visit</Text>
              </TouchableOpacity>
            </View>
          ))
        )}

        {completedVisits.length > 0 && (
          <>
            <View style={styles.divider} />
            <Text style={styles.sectionHeader}>Completed Visitations</Text>
            {completedVisits.map(item => (
              <View key={item.id} style={[styles.card, { opacity: 0.6 }]}>
                <View style={[styles.avatar, styles.avatarPlaceholder]}>
                  <MaterialCommunityIcons name="account" size={22} color="#555" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{item.member_name}</Text>
                  <Text style={styles.subtext}>Visitation Logged</Text>
                </View>
                <MaterialCommunityIcons name="check-circle" size={24} color="#2ecc71" />
              </View>
            ))}
          </>
        )}
      </ScrollView>

      <TouchableOpacity style={styles.fab} onPress={showMemberPicker}>
        <MaterialCommunityIcons name="plus" size={32} color="#FFF" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const Header = ({ navigation, groupName }) => (
  <View style={styles.header}>
    <TouchableOpacity onPress={() => navigation.goBack()}>
      <MaterialCommunityIcons name="arrow-left" size={24} color="#FFF" />
    </TouchableOpacity>
    <View style={{ marginLeft: 15 }}>
      <Text style={styles.screenTitle}>Visitations</Text>
      {groupName && <Text style={styles.subTitle}>{groupName}</Text>}
    </View>
    <View style={{ flex: 1 }} />
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 20 },
  screenTitle: { fontSize: 22, fontWeight: 'bold', color: '#FFF' },
  subTitle: { color: '#1abc9c', fontSize: 13, marginTop: 2 },
  infoBanner: { flexDirection: 'row', padding: 15, marginHorizontal: 20, borderRadius: 12, alignItems: 'center', marginBottom: 20 },
  infoText: { marginLeft: 15, flex: 1, fontSize: 14, fontWeight: 'bold', color: '#FFF', lineHeight: 20 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', backgroundColor: '#1A1A1A', marginHorizontal: 20, padding: 15, borderRadius: 12, marginBottom: 10 },
  statBox: { alignItems: 'center' },
  statNumber: { fontSize: 20, fontWeight: 'bold' },
  statLabel: { color: '#888', fontSize: 12, marginTop: 4, textTransform: 'uppercase' },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 100 },
  sectionHeader: { color: '#FFF', fontSize: 13, fontWeight: 'bold', textTransform: 'uppercase', marginVertical: 15, letterSpacing: 1 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1A1A1A', padding: 15, borderRadius: 15, marginBottom: 12 },
  avatar: { width: 45, height: 45, borderRadius: 22.5, marginRight: 15, backgroundColor: '#2A2A2A' },
  avatarPlaceholder: { justifyContent: 'center', alignItems: 'center' },
  name: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  subtext: { color: '#666', fontSize: 12, marginTop: 2 },
  actionBtn: { paddingVertical: 8, paddingHorizontal: 15, borderRadius: 8 },
  btnText: { color: '#FFF', fontWeight: 'bold', fontSize: 13 },
  emptyText: { color: '#555', fontSize: 14, textAlign: 'center', marginVertical: 20 },
  divider: { height: 1, backgroundColor: '#333', marginVertical: 10 },
  fab: {
    position: 'absolute', bottom: 30, right: 20, width: 60, height: 60, borderRadius: 30,
    backgroundColor: '#e67e22', justifyContent: 'center', alignItems: 'center',
    elevation: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 5,
  },
});
