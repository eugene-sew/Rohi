import { useState, useEffect, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
  Platform, StatusBar, ActivityIndicator, Linking, Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { membersAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import ErrorState from '../../components/ErrorState';
import { colors } from '../../theme/colors';

export default function MemberDetailScreen({ route, navigation }) {
  const { memberId, isAdmin: isAdminParam } = route.params ?? {};
  const { user } = useAuth();
  const isAdmin = isAdminParam ?? user?.role === 'admin';

  const [member, setMember] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadMember = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await membersAPI.get(memberId);
      setMember(res.data);
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, [memberId]);

  useEffect(() => { loadMember(); }, [loadMember]);

  const handleCall = () => {
    if (member?.phone) Linking.openURL(`tel:${member.phone}`);
  };

  const handleMap = () => {
    if (member?.address) {
      const query = encodeURIComponent(member.address);
      Linking.openURL(`https://maps.google.com/?q=${query}`);
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <Header navigation={navigation} />
        <View style={styles.center}><ActivityIndicator size="large" color="#1abc9c" /></View>
      </SafeAreaView>
    );
  }

  if (error || !member) {
    return (
      <SafeAreaView style={styles.container}>
        <Header navigation={navigation} />
        <ErrorState error={error ?? new Error('Member not found')} onRetry={loadMember} />
      </SafeAreaView>
    );
  }

  const groups = [
    member.bacenta_name && { label: 'Bacenta', name: member.bacenta_name, id: member.bacenta },
    member.basonta_name && { label: 'Basonta', name: member.basonta_name, id: member.basonta },
  ].filter(Boolean);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Header
          navigation={navigation}
          rightAction={isAdmin && (
            <TouchableOpacity onPress={() => navigation.navigate('AdminEditMember', { member })}>
              <MaterialCommunityIcons name="pencil-outline" size={24} color="#e67e22" />
            </TouchableOpacity>
          )}
        />

        {/* Profile hero */}
        <View style={styles.profileHero}>
          {member.photo_display
            ? <Image source={{ uri: member.photo_display }} style={styles.avatarBig} />
            : (
              <View style={[styles.avatarBig, styles.avatarPlaceholder]}>
                <MaterialCommunityIcons name="account" size={64} color="#444" />
              </View>
            )
          }
          <Text style={styles.name}>{member.name}</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>{member.role}</Text>
          </View>
          {member.status && member.status !== 'active' && (
            <View style={[styles.roleBadge, styles.statusBadge]}>
              <Text style={styles.statusText}>{member.status}</Text>
            </View>
          )}
        </View>

        {/* Call button */}
        {member.phone && (
          <TouchableOpacity style={styles.callBtn} onPress={handleCall}>
            <MaterialCommunityIcons name="phone" size={22} color="#FFF" />
            <Text style={styles.callText}>Call Member</Text>
          </TouchableOpacity>
        )}

        {/* Contact info */}
        <View style={styles.card}>
          <Text style={styles.cardHeader}>CONTACT INFO</Text>
          <DetailRow icon="phone" label="Phone" value={member.phone || 'Not listed'} onPress={member.phone ? handleCall : null} />
          {member.address && <><View style={styles.divider} /><DetailRow icon="map-marker" label="Address" value={member.address} onPress={handleMap} /></>}
          {member.dob && <><View style={styles.divider} /><DetailRow icon="cake-variant" label="Date of Birth" value={member.dob} /></>}
        </View>

        {/* Groups */}
        {groups.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardHeader}>GROUP MEMBERSHIPS</Text>
            {groups.map((g, i) => (
              <View key={g.label}>
                <DetailRow
                  icon={g.label === 'Bacenta' ? 'account-group' : 'music-note'}
                  label={g.label}
                  value={g.name}
                  onPress={() => navigation.navigate('MemberList', { groupId: g.id, groupName: g.name })}
                />
                {i < groups.length - 1 && <View style={styles.divider} />}
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const Header = ({ navigation, rightAction }) => (
  <View style={styles.header}>
    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
      <MaterialCommunityIcons name="arrow-left" size={24} color="#FFF" />
    </TouchableOpacity>
    <Text style={styles.screenTitle}>Member Profile</Text>
    <View style={{ flex: 1 }} />
    {rightAction}
  </View>
);

const DetailRow = ({ icon, label, value, onPress }) => (
  <TouchableOpacity
    style={styles.detailRow}
    onPress={onPress}
    disabled={!onPress}
    activeOpacity={onPress ? 0.6 : 1}
  >
    <MaterialCommunityIcons name={icon} size={22} color={colors.primary} style={styles.detailIcon} />
    <View style={{ flex: 1 }}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
    {onPress && <MaterialCommunityIcons name="chevron-right" size={20} color={colors.textSecondary} />}
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16 },
  backButton: { marginRight: 12 },
  screenTitle: { fontSize: 20, fontWeight: 'bold', color: colors.textPrimary },
  profileHero: { alignItems: 'center', paddingTop: 8, paddingBottom: 24 },
  avatarBig: { width: 120, height: 120, borderRadius: 60, borderWidth: 3, borderColor: colors.primary, marginBottom: 14, backgroundColor: '#2A2A2A' },
  avatarPlaceholder: { justifyContent: 'center', alignItems: 'center' },
  name: { color: '#FFF', fontSize: 24, fontWeight: 'bold', textAlign: 'center' },
  roleBadge: { backgroundColor: '#333', paddingHorizontal: 14, paddingVertical: 5, borderRadius: 12, marginTop: 8 },
  roleText: { color: colors.textSecondary, fontSize: 13, fontWeight: '600' },
  statusBadge: { backgroundColor: 'rgba(230,126,34,0.15)', marginTop: 6 },
  statusText: { color: '#e67e22', fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },
  callBtn: {
    flexDirection: 'row', backgroundColor: colors.present,
    padding: 14, borderRadius: 30, justifyContent: 'center', alignItems: 'center',
    marginHorizontal: 40, marginBottom: 24,
  },
  callText: { color: '#FFF', fontWeight: 'bold', marginLeft: 8, fontSize: 16 },
  card: { backgroundColor: colors.surface, marginHorizontal: 20, marginBottom: 16, borderRadius: 14, padding: 18 },
  cardHeader: { color: colors.textSecondary, marginBottom: 8, fontWeight: 'bold', fontSize: 11, letterSpacing: 0.5 },
  divider: { height: 1, backgroundColor: '#2A2A2A', marginLeft: 42 },
  detailRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  detailIcon: { marginRight: 16, width: 26 },
  detailLabel: { color: colors.textSecondary, fontSize: 11, marginBottom: 2 },
  detailValue: { color: colors.textPrimary, fontSize: 15, fontWeight: '500' },
});
