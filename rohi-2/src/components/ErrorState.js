import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

/**
 * Full-screen error display for when a screen fails to load its data.
 *
 * Usage:
 *   if (error) return <ErrorState error={error} onRetry={loadData} />;
 *
 * Props:
 *   error     — Error object or string
 *   onRetry   — optional retry callback
 *   title     — override the default title
 */
export default function ErrorState({ error, onRetry, title }) {
  const isNetworkError = error?.isNetworkError;

  const defaultTitle = isNetworkError ? 'No Connection' : 'Something went wrong';
  const icon = isNetworkError ? 'wifi-off' : 'alert-circle-outline';
  const iconColor = isNetworkError ? '#e67e22' : '#e74c3c';
  const message = (error instanceof Error || typeof error === 'object')
    ? error?.message
    : String(error ?? 'An unexpected error occurred.');

  return (
    <View style={styles.container}>
      <View style={[styles.iconCircle, { backgroundColor: iconColor + '18' }]}>
        <MaterialCommunityIcons name={icon} size={42} color={iconColor} />
      </View>

      <Text style={styles.title}>{title ?? defaultTitle}</Text>
      <Text style={styles.message}>{message}</Text>

      {onRetry && (
        <TouchableOpacity style={styles.retryBtn} onPress={onRetry}>
          <MaterialCommunityIcons name="refresh" size={16} color="#121212" style={{ marginRight: 6 }} />
          <Text style={styles.retryText}>Try Again</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  iconCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  message: {
    color: '#888',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1abc9c',
    paddingVertical: 12,
    paddingHorizontal: 28,
    borderRadius: 12,
  },
  retryText: {
    color: '#121212',
    fontSize: 15,
    fontWeight: '700',
  },
});
