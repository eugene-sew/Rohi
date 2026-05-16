import { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  Platform, StatusBar, ActivityIndicator, Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { membersAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import ErrorState from '../../components/ErrorState';
import { colors } from '../../theme/colors';

export default function MemberListScreen({ route, navigation }) {
  const { groupId, groupName } = route.params ?? {};
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [members, setMembers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const loadMembers = useCallback(async (isRefresh = false) => {
    if (isRefresh) setIsRefreshing(true);
    else setIsLoading(true);
    setError(null);
    try {
      const res = await membersAPI.list(groupId ? { group: groupId } : {});
      setMembers(res.data);
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [groupId]);

  useEffect(() => { loadMembers(); }, [loadMembers]);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <Header title={groupName} navigation={navigation} />
        <View style={styles.center}><ActivityIndicator size="large" color="#1abc9c" /></View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <Header title={groupName} navigation={navigation} />
        <ErrorState error={error} onRetry={() => loadMembers()} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header title={groupName} navigation={navigation} memberCount={members.length} />

      <FlatList
        data={members}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={[styles.listContent, members.length === 0 && styles.emptyContent]}
        refreshing={isRefreshing}
        onRefresh={() => loadMembers(true)}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="account-group-outline" size={60} color="#333" />
            <Text style={styles.emptyText}>No members in this group yet.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.memberRow}
            onPress={() => navigation.push('MemberDetail', { memberId: item.id, isAdmin })}
          >
            {item.photo_display
              ? <Image source={{ uri: item.photo_display }} style={styles.avatar} />
              : <View style={[styles.avatar, styles.avatarPlaceholder]}>
                  <MaterialCommunityIcons name="account" size={26} color="#555" />
                </View>
            }
            <View style={{ flex: 1 }}>
              <Text style={styles.memberName}>{item.name}</Text>
              <Text style={styles.memberRole}>{item.role}</Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={24} color={colors.textSecondary} />
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity
        style={[styles.fab, isAdmin && styles.fabAdmin]}
        onPress={() => navigation.navigate('AdminAddMember')}
      >
        <MaterialCommunityIcons name="plus" size={30} color="#FFF" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const Header = ({ title, navigation, memberCount }) => (
  <View style={styles.header}>
    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
      <MaterialCommunityIcons name="arrow-left" size={24} color="#FFF" />
    </TouchableOpacity>
    <View>
      <Text style={styles.screenTitle}>{title ?? 'Members'}</Text>
      {memberCount != null && (
        <Text style={styles.subTitle}>{memberCount} member{memberCount !== 1 ? 's' : ''}</Text>
      )}
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16 },
  backButton: { marginRight: 15 },
  screenTitle: { fontSize: 22, fontWeight: 'bold', color: colors.textPrimary },
  subTitle: { color: colors.primary, fontSize: 13, marginTop: 2 },
  listContent: { padding: 16, paddingBottom: 100 },
  emptyContent: { flex: 1 },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 80 },
  emptyText: { color: '#555', marginTop: 12, fontSize: 15 },
  memberRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, padding: 14, borderRadius: 12, marginBottom: 10 },
  avatar: { width: 50, height: 50, borderRadius: 25, marginRight: 14, backgroundColor: '#2A2A2A' },
  avatarPlaceholder: { justifyContent: 'center', alignItems: 'center' },
  memberName: { color: colors.textPrimary, fontSize: 16, fontWeight: 'bold' },
  memberRole: { color: colors.textSecondary, fontSize: 13, marginTop: 2 },
  fab: {
    position: 'absolute', bottom: 30, right: 24,
    width: 58, height: 58, borderRadius: 29,
    backgroundColor: colors.primary,
    justifyContent: 'center', alignItems: 'center',
    elevation: 8, shadowColor: '#000', shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 }, shadowRadius: 5,
  },
  fabAdmin: { backgroundColor: '#e67e22' },
});
