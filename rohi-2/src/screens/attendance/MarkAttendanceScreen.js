import { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, Image, TouchableOpacity, StyleSheet,
  SafeAreaView, Alert, Platform, StatusBar, ActivityIndicator,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { colors } from '../../theme/colors';
import { membersAPI, attendanceAPI } from '../../services/api';
import ErrorState from '../../components/ErrorState';

export default function MarkAttendanceScreen({ route, navigation }) {
  const { groupId, groupName, category } = route.params ?? {};
  const weekdayLabel = category === 'Bacenta' ? 'Bacenta Meeting' : 'Ministry Meeting';

  const [meetingType, setMeetingType] = useState('Sunday');
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [attendanceMap, setAttendanceMap] = useState({});
  const [image, setImage] = useState(null);

  const [members, setMembers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [submitError, setSubmitError] = useState(null);

  const isSunday = meetingType === 'Sunday';
  const deadlineText = isSunday ? 'DUE SUNDAY 5:30PM' : 'DUE SATURDAY 12:00PM';
  const submitLabel = isSunday ? 'Sunday Service' : weekdayLabel;
  const isPhotoCompulsory = !isSunday;

  const loadMembers = useCallback(async () => {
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

  useEffect(() => { loadMembers(); }, [loadMembers]);

  const updateAttendance = (id, status) => {
    setAttendanceMap(prev => ({
      ...prev,
      [id]: prev[id] === status ? null : status,
    }));
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });
    if (!result.canceled) setImage(result.assets[0].uri);
  };

  const onDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) setDate(selectedDate);
  };

  const formatDate = (d) => d.toISOString().split('T')[0];

  const submitAttendance = async () => {
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const attendance = members.map(m => ({
        member_id: m.id,
        present: attendanceMap[m.id] === 'physical' || attendanceMap[m.id] === 'online',
      }));

      await attendanceAPI.mark({
        group: groupId,
        date: formatDate(date),
        service_type: meetingType,
        attendance,
      });

      navigation.goBack();
    } catch (err) {
      setSubmitError(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = () => {
    if (isPhotoCompulsory && !image) {
      Alert.alert('Photo Required', `Please upload a photo of your ${weekdayLabel} before submitting.`);
      return;
    }
    const presentCount = Object.values(attendanceMap).filter(v => v === 'physical' || v === 'online').length;
    Alert.alert(
      'Confirm Submission',
      `Submitting ${submitLabel} report for ${date.toDateString()}.\nTotal Present: ${presentCount}`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Submit', onPress: submitAttendance },
      ]
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <Header navigation={navigation} groupName={groupName} />
        <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <Header navigation={navigation} groupName={groupName} />
        <ErrorState error={error} onRetry={loadMembers} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Header navigation={navigation} groupName={groupName} />

      <View style={styles.deadlineBanner}>
        <MaterialCommunityIcons name="clock-alert-outline" size={16} color="#e74c3c" />
        <Text style={styles.deadlineText}>{deadlineText}</Text>
      </View>

      <View style={styles.formContainer}>
        <View style={styles.toggleContainer}>
          <TouchableOpacity
            style={[styles.toggleBtn, isSunday && styles.activeBtn]}
            onPress={() => setMeetingType('Sunday')}
          >
            <Text style={[styles.toggleText, isSunday && styles.activeText]}>Sunday Service</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleBtn, !isSunday && styles.activeBtn]}
            onPress={() => setMeetingType('Weekday')}
          >
            <Text style={[styles.toggleText, !isSunday && styles.activeText]}>{weekdayLabel}</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.inputRow} onPress={() => setShowDatePicker(true)}>
          <MaterialCommunityIcons name="calendar" size={20} color={colors.primary} style={{ marginRight: 10 }} />
          <Text style={styles.input}>{date.toDateString()}</Text>
          <MaterialCommunityIcons name="chevron-down" size={20} color="#666" />
        </TouchableOpacity>

        {showDatePicker && (
          <DateTimePicker
            value={date}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={onDateChange}
            maximumDate={new Date()}
          />
        )}

        <TouchableOpacity style={styles.uploadBtn} onPress={pickImage}>
          {image ? (
            <Image source={{ uri: image }} style={styles.uploadedImage} />
          ) : (
            <View style={{ alignItems: 'center' }}>
              <MaterialCommunityIcons
                name="camera"
                size={30}
                color={isPhotoCompulsory ? colors.primary : colors.textSecondary}
              />
              <Text style={styles.uploadText}>
                {isPhotoCompulsory
                  ? `Upload ${weekdayLabel} Photo (Compulsory)`
                  : 'Upload Sunday Photo (Optional)'}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {submitError && (
        <View style={styles.errorBanner}>
          <MaterialCommunityIcons name="alert-circle" size={16} color="#e74c3c" />
          <Text style={styles.errorText} numberOfLines={2}>{submitError.message}</Text>
        </View>
      )}

      <FlatList
        data={members}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="account-group-outline" size={50} color="#333" />
            <Text style={styles.emptyText}>No members in this group yet.</Text>
          </View>
        }
        renderItem={({ item }) => {
          const status = attendanceMap[item.id];
          return (
            <View style={[styles.memberRow, status && styles.presentRow]}>
              {item.photo_display
                ? <Image source={{ uri: item.photo_display }} style={[styles.avatar, !status && { opacity: 0.5 }]} />
                : (
                  <View style={[styles.avatar, styles.avatarPlaceholder, !status && { opacity: 0.5 }]}>
                    <MaterialCommunityIcons name="account" size={22} color="#555" />
                  </View>
                )
              }
              <View style={{ flex: 1 }}>
                <Text style={[styles.memberName, !status && { color: colors.textSecondary }]}>{item.name}</Text>
                <Text style={styles.memberRole}>{item.role}</Text>
              </View>

              <View style={styles.rightToggleContainer}>
                <TouchableOpacity
                  onPress={() => updateAttendance(item.id, 'physical')}
                  style={[styles.miniBtn, status === 'physical' && { backgroundColor: colors.present, borderColor: colors.present }]}
                >
                  <Text style={[styles.miniBtnText, status === 'physical' && { color: '#FFF' }]}>Physical</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => updateAttendance(item.id, 'online')}
                  style={[styles.miniBtn, status === 'online' && { backgroundColor: '#3498db', borderColor: '#3498db' }]}
                >
                  <Text style={[styles.miniBtnText, status === 'online' && { color: '#FFF' }]}>Online</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
      />

      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.submitBtn,
            isPhotoCompulsory && !image && { backgroundColor: '#333' },
            isSubmitting && { opacity: 0.7 },
          ]}
          onPress={handleSubmit}
          disabled={isSubmitting}
        >
          {isSubmitting
            ? <ActivityIndicator color="#FFF" />
            : (
              <Text style={[styles.submitText, isPhotoCompulsory && !image && { color: '#777' }]}>
                Submit {submitLabel} Report
              </Text>
            )
          }
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const Header = ({ navigation, groupName }) => (
  <View style={styles.header}>
    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
      <MaterialCommunityIcons name="arrow-left" size={24} color="#FFF" />
    </TouchableOpacity>
    <View style={{ flex: 1 }}>
      <Text style={styles.screenTitle}>Mark Attendance</Text>
      {groupName && <Text style={styles.subTitle}>{groupName}</Text>}
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 5, marginTop: 20 },
  backButton: { marginRight: 15 },
  screenTitle: { fontSize: 20, fontWeight: 'bold', color: colors.textPrimary },
  subTitle: { color: colors.primary, fontSize: 12 },
  deadlineBanner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(231, 76, 60, 0.15)', paddingVertical: 8, marginHorizontal: 20, borderRadius: 10, marginTop: 10, borderWidth: 1, borderColor: 'rgba(231, 76, 60, 0.3)' },
  deadlineText: { color: '#e74c3c', fontSize: 12, fontWeight: '900', letterSpacing: 1, marginLeft: 6 },
  formContainer: { paddingHorizontal: 20, marginBottom: 10, marginTop: 15 },
  toggleContainer: { flexDirection: 'row', backgroundColor: '#000', borderRadius: 25, padding: 4, marginBottom: 15 },
  toggleBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 22 },
  activeBtn: { backgroundColor: colors.primary },
  toggleText: { color: colors.textSecondary, fontWeight: '600', fontSize: 12 },
  activeText: { color: '#FFF', fontWeight: 'bold' },
  inputRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, padding: 12, borderRadius: 10, marginBottom: 10 },
  input: { color: colors.textPrimary, fontSize: 15, flex: 1 },
  uploadBtn: { height: 100, backgroundColor: colors.surface, borderRadius: 10, justifyContent: 'center', alignItems: 'center', overflow: 'hidden', borderStyle: 'dashed', borderWidth: 1, borderColor: '#444' },
  uploadedImage: { width: '100%', height: '100%' },
  uploadText: { color: colors.textSecondary, marginTop: 5, fontSize: 11 },
  errorBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(231,76,60,0.12)', marginHorizontal: 20, marginBottom: 8, padding: 10, borderRadius: 8, borderWidth: 1, borderColor: 'rgba(231,76,60,0.25)' },
  errorText: { color: '#e74c3c', fontSize: 13, marginLeft: 8, flex: 1 },
  listContent: { paddingHorizontal: 20, paddingTop: 4, paddingBottom: 110 },
  emptyState: { paddingTop: 60, alignItems: 'center' },
  emptyText: { color: '#555', marginTop: 12, fontSize: 14 },
  memberRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, padding: 12, borderRadius: 18, marginBottom: 10, borderWidth: 1, borderColor: '#222' },
  presentRow: { backgroundColor: '#1A1A1A', borderColor: '#333' },
  avatar: { width: 45, height: 45, borderRadius: 22.5, marginRight: 12, backgroundColor: '#2A2A2A' },
  avatarPlaceholder: { justifyContent: 'center', alignItems: 'center' },
  memberName: { color: colors.textPrimary, fontSize: 15, fontWeight: 'bold' },
  memberRole: { color: colors.textSecondary, fontSize: 11, marginTop: 2 },
  rightToggleContainer: { flexDirection: 'row', gap: 6 },
  miniBtn: { width: 65, height: 48, borderRadius: 12, backgroundColor: '#222', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#333' },
  miniBtnText: { color: '#666', fontSize: 9, fontWeight: 'bold', textTransform: 'uppercase' },
  footer: { position: 'absolute', bottom: 0, width: '100%', padding: 20, backgroundColor: colors.background, borderTopWidth: 1, borderTopColor: '#333' },
  submitBtn: { backgroundColor: colors.primary, padding: 16, borderRadius: 15, alignItems: 'center' },
  submitText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
});
