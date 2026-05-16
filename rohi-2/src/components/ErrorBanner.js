import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const ERROR_TYPES = {
  network: {
    icon: 'wifi-off',
    color: '#e67e22',
    bg: 'rgba(230, 126, 34, 0.12)',
    border: 'rgba(230, 126, 34, 0.4)',
    label: 'No Connection',
  },
  auth: {
    icon: 'lock-alert-outline',
    color: '#e74c3c',
    bg: 'rgba(231, 76, 60, 0.12)',
    border: 'rgba(231, 76, 60, 0.4)',
    label: null,
  },
  server: {
    icon: 'server-off',
    color: '#e74c3c',
    bg: 'rgba(231, 76, 60, 0.12)',
    border: 'rgba(231, 76, 60, 0.4)',
    label: 'Server Error',
  },
  validation: {
    icon: 'alert-circle-outline',
    color: '#e74c3c',
    bg: 'rgba(231, 76, 60, 0.12)',
    border: 'rgba(231, 76, 60, 0.4)',
    label: null,
  },
};

function resolveType(error) {
  if (!error) return null;
  if (error.isNetworkError) return 'network';
  if (error.statusCode === 401 || error.statusCode === 403) return 'auth';
  if (error.code === 'VALIDATION_ERROR') return 'validation';
  if (error.statusCode >= 500) return 'server';
  return 'auth'; // fallback for other 4xx (e.g. wrong credentials)
}

/**
 * Inline error banner for use inside forms and screens.
 *
 * Props:
 *   error      — an Error object (with .isNetworkError, .code, .statusCode)
 *                or a plain string message
 *   onRetry    — optional callback shown as a "Retry" button (network errors)
 *   style      — additional container style
 */
export default function ErrorBanner({ error, onRetry, style }) {
  if (!error) return null;

  const isErrorObject = error instanceof Error || (typeof error === 'object' && error !== null);
  const message = isErrorObject ? error.message : String(error);
  const type = resolveType(isErrorObject ? error : null);
  const config = ERROR_TYPES[type] ?? ERROR_TYPES.auth;

  return (
    <View style={[styles.banner, { backgroundColor: config.bg, borderColor: config.border }, style]}>
      <MaterialCommunityIcons name={config.icon} size={18} color={config.color} style={styles.icon} />
      <View style={styles.textBlock}>
        {config.label && <Text style={[styles.label, { color: config.color }]}>{config.label}</Text>}
        <Text style={styles.message}>{message}</Text>
      </View>
      {onRetry && error?.isNetworkError && (
        <TouchableOpacity onPress={onRetry} style={[styles.retryBtn, { borderColor: config.color }]}>
          <Text style={[styles.retryText, { color: config.color }]}>Retry</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 16,
  },
  icon: { marginRight: 10, flexShrink: 0 },
  textBlock: { flex: 1 },
  label: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 2 },
  message: { color: '#DDD', fontSize: 13, lineHeight: 18 },
  retryBtn: {
    marginLeft: 10,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
  },
  retryText: { fontSize: 12, fontWeight: '700' },
});
