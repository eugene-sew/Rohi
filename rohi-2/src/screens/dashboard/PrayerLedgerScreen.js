import { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  SafeAreaView, Platform, StatusBar, ActivityIndicator, Image,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { membersAPI } from '../../services/api';
import ErrorState from '../../components/ErrorState';

const WEEKLY_GOAL_MINS = 60;

export default function PrayerLedgerScreen({ route, navigation }) {
  const { groupId, groupName } = route.params ?? {};

  const [members, setMembers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  // Prayer times are session-local (no backend model for this yet)
  const [prayerTimes, setPrayerTimes] = useState({});

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await membersAPI.list(groupId ? { group: groupId } : {});
      setMembers(res.data);
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, [groupId]);

  useEffect(() => { load(); }, [load]);

  const addTime = (id, mins) => {
    setPrayerTimes(prev => ({
      ...prev,
      [id]: Math.max(0, (prev[id] || 0) + mins),
    }));
  };

  const totalMins = Object.values(prayerTimes).reduce((a, b) => a + b, 0);
  const prayedCount = Object.values(prayerTimes).filter(m => m > 0).length;

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <Header navigation={navigation} groupName={groupName} />
        <View style={styles.center}><ActivityIndicator size="large" color="#9b59b6" /></View>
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

      <View style={[styles.infoBanner, { backgroundColor: '#9b59b6' }]}>
        <MaterialCommunityIcons name="hands-pray" size={24} color="#FFF" />
        <Text style={styles.infoText}>Log time spent praying for each member this week.</Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={[styles.statNumber, { color: '#9b59b6' }]}>{totalMins}m</Text>
          <Text style={styles.statLabel}>Total Mins</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statNumber, { color: '#2ecc71' }]}>{prayedCount}</Text>
          <Text style={styles.statLabel}>Prayed For</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statNumber, { color: '#888' }]}>{members.length - prayedCount}</Text>
          <Text style={styles.statLabel}>Remaining</Text>
        </View>
      </View>

      <FlatList
        data={members}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const mins = prayerTimes[item.id] || 0;
          const progress = Math.min(1, mins / WEEKLY_GOAL_MINS) * 100;
          return (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                {item.photo_display
                  ? <Image source={{ uri: item.photo_display }} style={styles.avatar} />
                  : (
                    <View style={[styles.avatar, styles.avatarPlaceholder]}>
                      <MaterialCommunityIcons name="account" size={20} color="#555" />
                    </View>
                  )
                }
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.timeLabel}>{mins > 0 ? `${mins} mins logged` : 'Not yet prayed'}</Text>
                </View>
              </View>
              <View style={styles.progressBg}>
                <View style={[styles.progressFill, { width: `${progress}%` }]} />
              </View>
              <View style={styles.actionRow}>
                <TouchableOpacity style={styles.minusBtn} onPress={() => addTime(item.id, -5)}>
                  <MaterialCommunityIcons name="minus" size={16} color="#FFF" />
                  <Text style={styles.btnText}>5m</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.plusBtn} onPress={() => addTime(item.id, 5)}>
                  <MaterialCommunityIcons name="plus" size={16} color="#FFF" />
                  <Text style={styles.btnText}>5m</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}

const Header = ({ navigation, groupName }) => (
  <View style={styles.header}>
    <TouchableOpacity onPress={() => navigation.goBack()}>
      <MaterialCommunityIcons name="arrow-left" size={24} color="#FFF" />
    </TouchableOpacity>
    <View style={{ marginLeft: 15 }}>
      <Text style={styles.screenTitle}>Prayer Ledger</Text>
      {groupName && <Text style={styles.subTitle}>{groupName}</Text>}
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 20 },
  screenTitle: { fontSize: 22, color: '#FFF', fontWeight: 'bold' },
  subTitle: { color: '#1abc9c', fontSize: 13, marginTop: 2 },
  infoBanner: { flexDirection: 'row', padding: 15, margin: 20, marginTop: 0, borderRadius: 10, alignItems: 'center' },
  infoText: { marginLeft: 15, flex: 1, fontWeight: 'bold', fontSize: 13, color: '#FFF' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', backgroundColor: '#1A1A1A', marginHorizontal: 20, padding: 15, borderRadius: 12, marginBottom: 10 },
  statBox: { alignItems: 'center' },
  statNumber: { fontSize: 20, fontWeight: 'bold' },
  statLabel: { color: '#888', fontSize: 12, marginTop: 4, textTransform: 'uppercase' },
  listContent: { padding: 20 },
  card: { backgroundColor: '#1A1A1A', padding: 15, borderRadius: 12, marginBottom: 15 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  avatar: { width: 40, height: 40, borderRadius: 20, marginRight: 15, backgroundColor: '#2A2A2A' },
  avatarPlaceholder: { justifyContent: 'center', alignItems: 'center' },
  name: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  timeLabel: { color: '#888', fontSize: 12 },
  progressBg: { height: 6, backgroundColor: '#333', borderRadius: 3, marginBottom: 15 },
  progressFill: { height: '100%', backgroundColor: '#9b59b6', borderRadius: 3 },
  actionRow: { flexDirection: 'row', justifyContent: 'flex-end' },
  plusBtn: { flexDirection: 'row', backgroundColor: '#9b59b6', padding: 8, borderRadius: 20, marginLeft: 10, alignItems: 'center', minWidth: 60, justifyContent: 'center' },
  minusBtn: { flexDirection: 'row', backgroundColor: '#e74c3c', padding: 8, borderRadius: 20, marginLeft: 10, alignItems: 'center', minWidth: 60, justifyContent: 'center' },
  btnText: { color: '#FFF', fontWeight: 'bold', fontSize: 12, marginLeft: 4 },
});
