import { useState, useEffect, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, SafeAreaView,
  Platform, StatusBar, ScrollView, ActivityIndicator, Linking, Alert,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { membersAPI, followupsAPI } from '../../services/api';
import ErrorState from '../../components/ErrorState';

export default function TelepastoringScreen({ route, navigation }) {
  const { groupId, groupName } = route.params ?? {};

  const [pendingCalls, setPendingCalls] = useState([]);
  const [completedCalls, setCompletedCalls] = useState([]);
  const [allMembers, setAllMembers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [membersRes, fuRes] = await Promise.all([
        membersAPI.list(groupId ? { group: groupId } : {}),
        followupsAPI.list({ group: groupId, method: 'call' }),
      ]);
      setAllMembers(membersRes.data);
      const all = fuRes.data ?? [];
      setPendingCalls(all.filter(f => f.status === 'pending' || f.status === 'in_progress'));
      setCompletedCalls(all.filter(f => f.status === 'completed'));
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, [groupId]);

  useEffect(() => { load(); }, [load]);

  const handleCall = (followup) => {
    if (followup.member_phone) {
      Linking.openURL(`tel:${followup.member_phone}`);
      setTimeout(() => {
        Alert.alert(
          'Log Contact',
          `Did you successfully speak with ${followup.member_name}?`,
          [
            { text: 'No Answer / Busy', style: 'cancel' },
            {
              text: 'Yes',
              onPress: () => navigation.navigate('FollowUpReport', {
                followupId: followup.id,
                memberId: followup.member,
                memberName: followup.member_name,
                memberPhone: followup.member_phone,
                method: 'Call',
                groupId,
                onDone: load,
              }),
            },
          ]
        );
      }, 1500);
    } else {
      Alert.alert('No Phone Number', `${followup.member_name} does not have a phone number on file.`);
    }
  };

  const handleAddMember = (member) => {
    followupsAPI.create({
      member: member.id,
      method: 'call',
      priority: 'medium',
      reason: 'Missed Sunday service',
    }).then(res => {
      setPendingCalls(prev => [res.data, ...prev]);
    }).catch(err => {
      Alert.alert('Error', err.message ?? 'Could not create follow-up.');
    });
  };

  const showMemberPicker = () => {
    const queuedIds = new Set([
      ...pendingCalls.map(f => f.member),
      ...completedCalls.map(f => f.member),
    ]);
    const available = allMembers.filter(m => !queuedIds.has(m.id));
    if (available.length === 0) {
      Alert.alert('All members added', 'All group members are already in the call queue.');
      return;
    }
    Alert.alert(
      'Add Member to Call Queue',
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
        <View style={styles.center}><ActivityIndicator size="large" color="#3498db" /></View>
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

      <View style={[styles.infoBanner, { backgroundColor: '#3498db' }]}>
        <MaterialCommunityIcons name="phone-incoming" size={24} color="#FFF" />
        <Text style={styles.infoText}>Contact members who missed Sunday service but cannot be visited.</Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={[styles.statNumber, { color: '#e74c3c' }]}>{pendingCalls.length}</Text>
          <Text style={styles.statLabel}>Pending</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statNumber, { color: '#2ecc71' }]}>{completedCalls.length}</Text>
          <Text style={styles.statLabel}>Done</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sectionHeader}>Awaiting Call</Text>
        {pendingCalls.length === 0 ? (
          <Text style={styles.emptyText}>No pending calls. Tap + to add a member.</Text>
        ) : (
          pendingCalls.map(item => (
            <View key={item.id} style={styles.card}>
              <View style={[styles.avatar, styles.avatarPlaceholder]}>
                <MaterialCommunityIcons name="account" size={22} color="#555" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.member_name}</Text>
                <Text style={styles.subtext}>{item.member_phone || 'No number'}</Text>
              </View>
              <TouchableOpacity
                style={styles.callIconBtn}
                onPress={() => handleCall(item)}
              >
                <MaterialCommunityIcons name="phone" size={20} color="#3498db" />
              </TouchableOpacity>
            </View>
          ))
        )}

        {completedCalls.length > 0 && (
          <>
            <View style={styles.divider} />
            <Text style={styles.sectionHeader}>Completed Calls</Text>
            {completedCalls.map(item => (
              <View key={item.id} style={[styles.card, { opacity: 0.6 }]}>
                <View style={[styles.avatar, styles.avatarPlaceholder]}>
                  <MaterialCommunityIcons name="account" size={22} color="#555" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{item.member_name}</Text>
                  <Text style={styles.subtext}>Contact Logged</Text>
                </View>
                <MaterialCommunityIcons name="check-circle" size={24} color="#2ecc71" />
              </View>
            ))}
          </>
        )}
        <View style={{ height: 100 }} />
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
      <Text style={styles.screenTitle}>Telepastoring</Text>
      {groupName && <Text style={styles.subTitle}>{groupName}</Text>}
    </View>
    <View style={{ flex: 1 }} />
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 15 },
  screenTitle: { fontSize: 20, fontWeight: 'bold', color: '#FFF' },
  subTitle: { color: '#1abc9c', fontSize: 13, marginTop: 2 },
  infoBanner: { flexDirection: 'row', padding: 15, marginHorizontal: 20, borderRadius: 12, alignItems: 'center', marginTop: 5, marginBottom: 20 },
  infoText: { marginLeft: 15, flex: 1, fontSize: 13, fontWeight: '600', color: '#FFF', lineHeight: 20 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', backgroundColor: '#1A1A1A', marginHorizontal: 20, padding: 15, borderRadius: 15, marginBottom: 15, borderWidth: 1, borderColor: '#222' },
  statBox: { alignItems: 'center' },
  statNumber: { fontSize: 22, fontWeight: 'bold' },
  statLabel: { color: '#666', fontSize: 11, marginTop: 4, textTransform: 'uppercase', fontWeight: 'bold' },
  scrollContent: { paddingHorizontal: 20 },
  sectionHeader: { color: '#FFF', fontSize: 11, fontWeight: '900', textTransform: 'uppercase', marginVertical: 15, letterSpacing: 1.5 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1A1A1A', padding: 15, borderRadius: 18, marginBottom: 12, borderWidth: 1, borderColor: '#222' },
  avatar: { width: 45, height: 45, borderRadius: 22.5, marginRight: 15, backgroundColor: '#2A2A2A' },
  avatarPlaceholder: { justifyContent: 'center', alignItems: 'center' },
  name: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  subtext: { color: '#666', fontSize: 12, marginTop: 2 },
  callIconBtn: { backgroundColor: 'rgba(52,152,219,0.15)', borderRadius: 25, padding: 12 },
  emptyText: { color: '#555', fontSize: 14, textAlign: 'center', marginVertical: 20 },
  divider: { height: 1, backgroundColor: '#333', marginVertical: 10 },
  fab: {
    position: 'absolute', bottom: 30, right: 20, backgroundColor: '#3498db',
    width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center',
    elevation: 8, shadowColor: '#3498db', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 5,
  },
});
