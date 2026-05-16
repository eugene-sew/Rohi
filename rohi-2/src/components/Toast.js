import React, { useEffect, useRef } from 'react';
import { Animated, Text, View, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const TYPE_CONFIG = {
  success: { color: '#1abc9c', icon: 'check-circle-outline' },
  error:   { color: '#e74c3c', icon: 'alert-circle-outline' },
  warning: { color: '#e67e22', icon: 'alert-outline' },
  info:    { color: '#3498db', icon: 'information-outline' },
};

const DURATION = 3500;

export default function Toast({ toast, onDismiss }) {
  const translateY = useRef(new Animated.Value(100)).current;
  const opacity    = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!toast.visible) return;

    // Slide in
    Animated.parallel([
      Animated.spring(translateY, { toValue: 0, useNativeDriver: true, bounciness: 6 }),
      Animated.timing(opacity,    { toValue: 1, duration: 200, useNativeDriver: true }),
    ]).start();

    // Auto-dismiss
    const timer = setTimeout(dismiss, DURATION);
    return () => clearTimeout(timer);
  }, [toast.id]); // re-run on each new toast (keyed by id)

  const dismiss = () => {
    Animated.parallel([
      Animated.timing(translateY, { toValue: 100, duration: 250, useNativeDriver: true }),
      Animated.timing(opacity,    { toValue: 0,   duration: 250, useNativeDriver: true }),
    ]).start(onDismiss);
  };

  if (!toast.visible) return null;

  const { color, icon } = TYPE_CONFIG[toast.type] ?? TYPE_CONFIG.info;

  return (
    <Animated.View
      style={[styles.wrapper, { opacity, transform: [{ translateY }] }]}
      pointerEvents="box-none"
    >
      <View style={[styles.toast, { borderLeftColor: color }]}>
        <MaterialCommunityIcons name={icon} size={22} color={color} style={styles.icon} />
        <Text style={styles.message} numberOfLines={3}>{toast.message}</Text>
        <TouchableOpacity onPress={dismiss} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <MaterialCommunityIcons name="close" size={18} color="#666" />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 40 : 24,
    left: 16,
    right: 16,
    zIndex: 9999,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E1E1E',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  icon:    { marginRight: 12 },
  message: { flex: 1, color: '#FFF', fontSize: 14, lineHeight: 20 },
});
