import { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, SafeAreaView,
  Platform, StatusBar, Alert, ActivityIndicator, ScrollView,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { colors } from '../../theme/colors';
import { followupsAPI } from '../../services/api';

const METHOD_LABELS = { Call: 'call', Text: 'text', Visit: 'visit' };

export default function FollowUpReportScreen({ route, navigation }) {
  // followupId is set when completing an existing follow-up (Visitation/Telepastoring)
  // memberId + method is set when creating fresh (FollowUp/MissingCall)
  const {
    followupId,
    memberId,
    memberName,
    memberPhone,
    method = 'Call',
    groupId,
    onDone,
  } = route.params ?? {};

  const [notes, setNotes] = useState('');
  const [location, setLocation] = useState(null);
  const [loadingLoc, setLoadingLoc] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const isVisit = method === 'Visit';

  useEffect(() => {
    if (method === 'Call' || method === 'Text') setNotes('Called to check in and pray together.');
    if (method === 'Visit') setNotes('Visited at home. Prayed together.');
  }, [method]);

  const getLocation = async () => {
    setLoadingLoc(true);
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Allow location access to verify visitation.');
      setLoadingLoc(false);
      return;
    }
    const loc = await Location.getCurrentPositionAsync({});
    setLocation(loc.coords);
    setLoadingLoc(false);
  };

  const handleSubmit = async () => {
    if (isVisit && !location) {
      Alert.alert('GPS Required', 'Please capture your GPS location to verify the visit.');
      return;
    }
    if (!notes.trim()) {
      Alert.alert('Notes Required', 'Please enter a brief summary.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    const report = location
      ? `${notes.trim()}\n[GPS: ${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)}]`
      : notes.trim();

    try {
      if (followupId) {
        // Complete an existing follow-up
        await followupsAPI.complete(followupId, {
          report,
          completed_method: METHOD_LABELS[method] ?? 'call',
        });
      } else {
        // Create + immediately mark as completed
        await followupsAPI.create({
          member: memberId,
          method: METHOD_LABELS[method] ?? 'call',
          status: 'completed',
          report,
          completed_method: METHOD_LABELS[method] ?? 'call',
          completed_date: new Date().toISOString().split('T')[0],
          ...(groupId ? {} : {}),
        });
      }

      if (onDone) onDone();
      navigation.goBack();
    } catch (err) {
      setSubmitError(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <MaterialCommunityIcons name="arrow-left" size={24} color="#FFF" />
          </TouchableOpacity>
          <View>
            <Text style={styles.screenTitle}>Log {method}</Text>
            {memberName && <Text style={styles.subTitle}>{memberName}</Text>}
          </View>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Date</Text>
          <View style={styles.inputRow}>
            <MaterialCommunityIcons name="calendar" size={20} color={colors.primary} />
            <Text style={[styles.input, { paddingTop: 2 }]}>{new Date().toDateString()}</Text>
          </View>

          {memberPhone && (
            <>
              <Text style={styles.label}>Member Phone</Text>
              <View style={styles.inputRow}>
                <MaterialCommunityIcons name="phone" size={20} color={colors.primary} />
                <Text style={[styles.input, { paddingTop: 2 }]}>{memberPhone}</Text>
              </View>
            </>
          )}

          <Text style={styles.label}>
            GPS Location{isVisit && <Text style={{ color: colors.absent }}> *Required</Text>}
          </Text>
          <TouchableOpacity style={styles.gpsBtn} onPress={getLocation}>
            {loadingLoc ? (
              <ActivityIndicator color={colors.primary} />
            ) : location ? (
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <MaterialCommunityIcons name="map-marker-check" size={24} color={colors.present} />
                <Text style={styles.gpsText}>
                  {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
                </Text>
              </View>
            ) : (
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <MaterialCommunityIcons name="crosshairs-gps" size={24} color={colors.textSecondary} />
                <Text style={styles.gpsText}>Tap to Capture Location</Text>
              </View>
            )}
          </TouchableOpacity>

          <Text style={styles.label}>Notes / Summary</Text>
          <View style={[styles.inputRow, { alignItems: 'flex-start', minHeight: 120 }]}>
            <TextInput
              style={[styles.input, { textAlignVertical: 'top' }]}
              placeholder="Type a summary of your interaction..."
              placeholderTextColor="#666"
              multiline
              numberOfLines={5}
              value={notes}
              onChangeText={setNotes}
            />
          </View>

          {submitError && (
            <View style={styles.errorBanner}>
              <MaterialCommunityIcons name="alert-circle" size={16} color="#e74c3c" />
              <Text style={styles.errorText}>{submitError.message}</Text>
            </View>
          )}

          <TouchableOpacity
            style={[styles.submitBtn, isSubmitting && { opacity: 0.7 }]}
            onPress={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting
              ? <ActivityIndicator color="#FFF" />
              : <Text style={styles.submitText}>Submit & Mark Done</Text>
            }
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  scroll: { paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', padding: 20, paddingBottom: 10, marginTop: 20 },
  backButton: { marginRight: 15 },
  screenTitle: { fontSize: 24, fontWeight: 'bold', color: colors.textPrimary },
  subTitle: { color: colors.primary, fontSize: 14, marginTop: 2 },
  form: { padding: 20 },
  label: { color: colors.textSecondary, marginBottom: 8, fontWeight: 'bold', marginTop: 15 },
  inputRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, padding: 15, borderRadius: 12 },
  input: { flex: 1, color: colors.textPrimary, marginLeft: 10, fontSize: 16 },
  gpsBtn: { backgroundColor: colors.surface, padding: 20, borderRadius: 12, alignItems: 'center', borderStyle: 'dashed', borderWidth: 1, borderColor: '#555' },
  gpsText: { color: colors.textSecondary, marginLeft: 10, fontWeight: '600' },
  errorBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(231,76,60,0.12)', padding: 12, borderRadius: 8, marginTop: 16, borderWidth: 1, borderColor: 'rgba(231,76,60,0.25)' },
  errorText: { color: '#e74c3c', fontSize: 13, marginLeft: 8, flex: 1 },
  submitBtn: { backgroundColor: colors.primary, padding: 18, borderRadius: 15, alignItems: 'center', marginTop: 30 },
  submitText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
});
