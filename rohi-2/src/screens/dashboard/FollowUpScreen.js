import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, SafeAreaView,
  Platform, StatusBar, ScrollView, Linking, Alert, ActivityIndicator, Image,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { membersAPI, followupsAPI } from '../../services/api';
import ErrorState from '../../components/ErrorState';

// Returns ISO date string for the most recent Monday
const getWeekStart = () => {
  const d = new Date();
  const day = d.getDay(); // 0=Sun
  d.setDate(d.getDate() - ((day + 6) % 7));
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
};

export default function FollowUpScreen({ route, navigation }) {
  const { groupId, groupName } = route.params ?? {};

  const [members, setMembers] = useState([]);
  const [followups, setFollowups] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [membersRes, fuRes] = await Promise.all([
        membersAPI.list(groupId ? { group: groupId } : {}),
        followupsAPI.list({ group: groupId, status: 'completed' }),
      ]);
      setMembers(membersRes.data);
      setFollowups(fuRes.data ?? []);
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, [groupId]);

  useEffect(() => { load(); }, [load]);

  // Members contacted this week = have a completed follow-up created after Monday
  const weekStart = useMemo(() => getWeekStart(), []);
  const contactedIds = useMemo(() => {
    const thisWeek = followups.filter(f => f.created_at >= weekStart);
    return new Set(thisWeek.map(f => f.member));
  }, [followups, weekStart]);

  const pending = members.filter(m => !contactedIds.has(m.id));
  const contacted = members.filter(m => contactedIds.has(m.id));

  const handleContact = (member, method) => {
    const url = method === 'Call' ? `tel:${member.phone}` : `sms:${member.phone}`;
    if (!member.phone) {
      Alert.alert('No Phone Number', `${member.name} does not have a phone number on file.`);
      return;
    }
    Linking.openURL(url);
    setTimeout(() => {
      Alert.alert(
        'Log Follow-Up',
        `Did you successfully contact ${member.name}?`,
        [
          { text: 'No', style: 'cancel' },
          {
            text: 'Yes, Log It',
            onPress: () => navigation.navigate('FollowUpReport', {
              memberId: member.id,
              memberName: member.name,
              memberPhone: member.phone,
              method,
              groupId,
              onDone: load,
            }),
          },
        ]
      );
    }, 1500);
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <Header navigation={navigation} groupName={groupName} />
        <View style={styles.center}><ActivityIndicator size="large" color="#1abc9c" /></View>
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

      <View style={[styles.infoBanner, { backgroundColor: '#8e44ad' }]}>
        <MaterialCommunityIcons name="account-heart" size={24} color="#FFF" />
        <Text style={styles.infoText}>Weekly check-ins with all members of your group.</Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={[styles.statNumber, { color: '#e74c3c' }]}>{pending.length}</Text>
          <Text style={styles.statLabel}>Remaining</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statNumber, { color: '#2ecc71' }]}>{contacted.length}</Text>
          <Text style={styles.statLabel}>Contacted</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sectionHeader}>Remaining Members</Text>
        {pending.length === 0 ? (
          <Text style={styles.emptyText}>Everyone has been contacted this week!</Text>
        ) : (
          pending.map(item => (
            <View key={item.id} style={styles.card}>
              {item.photo_display
                ? <Image source={{ uri: item.photo_display }} style={styles.avatar} />
                : (
                  <View style={[styles.avatar, styles.avatarPlaceholder]}>
                    <MaterialCommunityIcons name="account" size={22} color="#555" />
                  </View>
                )
              }
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.subtext}>Weekly Check-in</Text>
              </View>
              <View style={{ flexDirection: 'row' }}>
                <TouchableOpacity style={styles.iconBtn} onPress={() => handleContact(item, 'Text')}>
                  <MaterialCommunityIcons name="message-text" size={20} color="#FFF" />
                </TouchableOpacity>
                <TouchableOpacity style={[styles.iconBtn, { marginLeft: 10 }]} onPress={() => handleContact(item, 'Call')}>
                  <MaterialCommunityIcons name="phone" size={20} color="#FFF" />
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}

        {contacted.length > 0 && (
          <>
            <View style={styles.divider} />
            <Text style={styles.sectionHeader}>Completed This Week</Text>
            {contacted.map(item => (
              <View key={item.id} style={[styles.card, { opacity: 0.6 }]}>
                {item.photo_display
                  ? <Image source={{ uri: item.photo_display }} style={styles.avatar} />
                  : (
                    <View style={[styles.avatar, styles.avatarPlaceholder]}>
                      <MaterialCommunityIcons name="account" size={22} color="#555" />
                    </View>
                  )
                }
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.subtext}>Checked-in</Text>
                </View>
                <MaterialCommunityIcons name="check-circle" size={24} color="#2ecc71" />
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const Header = ({ navigation, groupName }) => (
  <View style={styles.header}>
    <TouchableOpacity onPress={() => navigation.goBack()}>
      <MaterialCommunityIcons name="arrow-left" size={24} color="#FFF" />
    </TouchableOpacity>
    <View style={{ marginLeft: 15 }}>
      <Text style={styles.screenTitle}>Follow Up</Text>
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
  scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },
  sectionHeader: { color: '#FFF', fontSize: 13, fontWeight: 'bold', textTransform: 'uppercase', marginVertical: 15, letterSpacing: 1 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1A1A1A', padding: 15, borderRadius: 15, marginBottom: 12 },
  avatar: { width: 45, height: 45, borderRadius: 22.5, marginRight: 15, backgroundColor: '#2A2A2A' },
  avatarPlaceholder: { justifyContent: 'center', alignItems: 'center' },
  name: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  subtext: { color: '#666', fontSize: 12, marginTop: 2 },
  iconBtn: { backgroundColor: '#8e44ad', padding: 10, borderRadius: 20 },
  emptyText: { color: '#444', textAlign: 'center', marginVertical: 20, fontSize: 14 },
  divider: { height: 1, backgroundColor: '#333', marginVertical: 10 },
});
