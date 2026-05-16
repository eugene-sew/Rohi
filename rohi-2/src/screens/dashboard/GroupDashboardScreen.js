import { useState, useEffect, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  Platform, StatusBar, ActivityIndicator, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Svg, { Circle } from 'react-native-svg';
import { groupsAPI } from '../../services/api';
import ErrorState from '../../components/ErrorState';

export default function GroupDashboardScreen({ navigation }) {
  const [groups, setGroups] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0 });

  useEffect(() => {
    const now = new Date();
    const daysUntilSunday = (7 - now.getDay()) % 7 || 7;
    const nextSunday = new Date(now);
    nextSunday.setDate(now.getDate() + daysUntilSunday);
    nextSunday.setHours(23, 59, 59, 999);
    const diff = nextSunday - now;
    setTimeLeft({
      days: Math.floor(diff / (1000 * 60 * 60 * 24)),
      hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    });
  }, []);

  const loadGroups = useCallback(async (isRefresh = false) => {
    if (isRefresh) setIsRefreshing(true);
    else setIsLoading(true);
    setError(null);
    try {
      const res = await groupsAPI.list();
      setGroups(res.data);
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => { loadGroups(); }, [loadGroups]);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1abc9c" />
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={28} color="#FFF" />
        </TouchableOpacity>
        <ErrorState error={error} onRetry={() => loadGroups()} />
      </SafeAreaView>
    );
  }

  if (groups.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={28} color="#FFF" />
        </TouchableOpacity>
        <ErrorState
          title="No Groups Yet"
          error={{ message: "You haven't been assigned to lead any groups." }}
        />
      </SafeAreaView>
    );
  }

  const group = groups[selectedIndex] ?? groups[0];
  const stats = group.stats ?? {};
  const attendancePct = stats.last_attendance_percentage ?? 0;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={() => loadGroups(true)} tintColor="#1abc9c" />
        }
      >
        {/* Header row */}
        <View style={styles.headerContainer}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <MaterialCommunityIcons name="arrow-left" size={28} color="#FFF" />
          </TouchableOpacity>

          {groups.length > 1 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabScroll}>
              {groups.map((g, i) => (
                <TouchableOpacity
                  key={g.id}
                  style={[styles.toggleBtn, selectedIndex === i && styles.activeBtn]}
                  onPress={() => setSelectedIndex(i)}
                >
                  <Text style={[styles.toggleText, selectedIndex === i && styles.activeText]}>
                    {g.type}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>

        {/* Group hero */}
        <View style={styles.cycleCenterContainer}>
          <View style={styles.cycleRow}>
            <View style={styles.leaderAvatar}>
              <MaterialCommunityIcons name="account-circle" size={80} color="#1abc9c" />
            </View>
            <CircularProgress days={timeLeft.days} hours={timeLeft.hours} />
          </View>
          <Text style={styles.mainGroupName}>{group.group_name}</Text>
          <Text style={styles.groupLeaderLabel}>Leader: {group.leader_name || group.leader}</Text>
          <View style={styles.statsRow}>
            <StatChip icon="account-group" value={stats.total_members ?? 0} label="Members" />
            <StatChip icon="chart-line" value={stats.avg_attendance ?? 0} label="Avg Present" />
            <StatChip icon="percent" value={`${attendancePct}%`} label="Last Service" />
          </View>
        </View>

        {/* Attendance buttons */}
        <View style={styles.listSection}>
          <ProgressListButton
            icon="bus"
            title="Sunday Attendance"
            percentage={attendancePct}
            onPress={() => navigation.navigate('ServiceHistory', {
              groupId: group.id,
              groupName: group.group_name,
              groupType: group.type,
              category: 'Sunday',
            })}
          />
          <ProgressListButton
            icon="account-group"
            title={group.type === 'Bacenta' ? 'Bacenta Meeting' : 'Ministry Meeting'}
            percentage={attendancePct}
            onPress={() => navigation.navigate('ServiceHistory', {
              groupId: group.id,
              groupName: group.group_name,
              groupType: group.type,
              category: 'Weekday',
            })}
          />
          <ListButton
            icon="plus-circle"
            title="Mark New Attendance"
            onPress={() => navigation.navigate('MarkAttendance', {
              groupId: group.id,
              groupName: group.group_name,
              category: group.type,
            })}
          />
          <ListButton
            icon="card-account-details"
            title="Membership List"
            onPress={() => navigation.navigate('MemberList', {
              groupId: group.id,
              groupName: group.group_name,
            })}
          />
        </View>

        <Text style={styles.sectionTitleWhite}>Outstanding Work</Text>

        <View style={styles.listSection}>
          <ListButton icon="account-question" title="Missing Call List" badgeCount={0} onPress={() => navigation.navigate('MissingCallList', { groupId: group.id, groupName: group.group_name })} />
          <ListButton icon="door" title="Visitations" badgeCount={0} onPress={() => navigation.navigate('VisitationList', { groupId: group.id, groupName: group.group_name })} />
          <ListButton icon="phone-alert" title="Telepastoring" badgeCount={0} onPress={() => navigation.navigate('Telepastoring', { groupId: group.id, groupName: group.group_name })} />
          <ListButton icon="hands-pray" title="Prayer Ledger" badgeCount={stats.total_members ?? 0} onPress={() => navigation.navigate('PrayerLedger', { groupId: group.id, groupName: group.group_name })} />
          <ListButton icon="phone-check" title="Follow Up (All)" badgeCount={0} onPress={() => navigation.navigate('FollowUp', { groupId: group.id, groupName: group.group_name })} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ── Sub-components ──────────────────────────────────────────────────────────

const StatChip = ({ icon, value, label }) => (
  <View style={styles.statChip}>
    <MaterialCommunityIcons name={icon} size={16} color="#1abc9c" />
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const CircularProgress = ({ days, hours }) => {
  const size = 110; const sw = 10; const r = (size - sw) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, (days + hours / 24) / 7));
  return (
    <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Circle stroke="#2A2A2A" fill="none" cx={size / 2} cy={size / 2} r={r} strokeWidth={sw} />
        <Circle stroke="#1abc9c" fill="none" cx={size / 2} cy={size / 2} r={r} strokeWidth={sw}
          strokeDasharray={`${circ} ${circ}`} strokeDashoffset={circ - pct * circ}
          strokeLinecap="round" transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </Svg>
      <View style={{ alignItems: 'center' }}>
        <Text style={{ color: '#FFF', fontSize: 18, fontWeight: 'bold' }}>{days}d</Text>
        <Text style={{ color: '#888', fontSize: 10 }}>left</Text>
      </View>
    </View>
  );
};

const ProgressListButton = ({ icon, title, percentage, onPress }) => {
  const pct = Math.max(0, Math.min(100, percentage));
  const fill = pct < 50 ? '#e74c3c' : pct <= 70 ? '#e67e22' : pct < 90 ? '#1abc9c' : '#2ecc71';
  return (
    <TouchableOpacity style={styles.listButton} onPress={onPress}>
      <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: fill, opacity: 0.9 }]} />
      <View style={styles.iconCircle}><MaterialCommunityIcons name={icon} size={20} color="#FFF" /></View>
      <Text style={styles.listButtonText}>{title}</Text>
      <Text style={styles.percentageText}>{pct}%</Text>
    </TouchableOpacity>
  );
};

const ListButton = ({ icon, title, onPress, badgeCount }) => (
  <TouchableOpacity style={styles.listButton} onPress={onPress}>
    <View style={styles.iconCircle}><MaterialCommunityIcons name={icon} size={20} color="#1abc9c" /></View>
    <Text style={styles.listButtonText}>{title}</Text>
    {badgeCount > 0 && (
      <View style={styles.badge}><Text style={styles.badgeText}>{badgeCount}</Text></View>
    )}
  </TouchableOpacity>
);

// ── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { padding: 20 },
  headerContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 20, height: 50 },
  backBtn: { padding: 5, marginRight: 10 },
  tabScroll: { flexGrow: 0 },
  toggleBtn: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, backgroundColor: '#222', marginRight: 8 },
  activeBtn: { backgroundColor: '#1abc9c' },
  toggleText: { color: '#888', fontWeight: '600', fontSize: 13 },
  activeText: { color: '#FFF', fontWeight: 'bold' },
  cycleCenterContainer: { alignItems: 'center', marginBottom: 24 },
  cycleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 12, gap: 24 },
  leaderAvatar: { width: 90, height: 90, borderRadius: 45, backgroundColor: '#1A1A1A', justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#1abc9c' },
  mainGroupName: { color: '#FFF', fontSize: 22, fontWeight: 'bold', textAlign: 'center' },
  groupLeaderLabel: { color: '#888', fontSize: 14, textAlign: 'center', marginTop: 4, marginBottom: 16 },
  statsRow: { flexDirection: 'row', gap: 12 },
  statChip: { alignItems: 'center', backgroundColor: '#1A1A1A', borderRadius: 12, paddingVertical: 10, paddingHorizontal: 14, minWidth: 80 },
  statValue: { color: '#FFF', fontWeight: 'bold', fontSize: 18, marginTop: 4 },
  statLabel: { color: '#888', fontSize: 10, marginTop: 2 },
  listSection: { width: '100%' },
  sectionTitleWhite: { color: '#FFF', textAlign: 'center', fontSize: 14, fontWeight: 'bold', marginVertical: 18, textTransform: 'uppercase', letterSpacing: 1 },
  listButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1A1A1A', padding: 12, borderRadius: 12, marginBottom: 10, position: 'relative', overflow: 'hidden' },
  iconCircle: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#1E293B', justifyContent: 'center', alignItems: 'center', marginRight: 15, zIndex: 2 },
  listButtonText: { flex: 1, color: '#FFF', fontSize: 15, fontWeight: '600', zIndex: 2 },
  progressFill: { position: 'absolute', left: 0, top: 0, bottom: 0, zIndex: 1 },
  percentageText: { color: '#FFF', fontWeight: 'bold', fontSize: 14, marginRight: 10, zIndex: 2 },
  badge: { backgroundColor: 'rgba(255,77,109,0.15)', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,77,109,0.3)' },
  badgeText: { color: '#ff4d6d', fontWeight: 'bold', fontSize: 13 },
});
