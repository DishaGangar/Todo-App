import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store';
import { setSort } from '../store/todosSlice';

type Opt = 'recent' | 'id';

const labels: Record<Opt, string> = {
  recent: 'Most Recent',
  id: 'By ID',
};

const SortMenu: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const active = useSelector((s: RootState) => s.todos.sort);

  return (
    <View style={styles.group}>
      {(Object.keys(labels) as Opt[]).map((key) => (
        <TouchableOpacity
          key={key}
          style={[styles.pill, active === key && styles.pillActive]}
          onPress={() => dispatch(setSort(key))}
        >
          <Text style={[styles.pillText, active === key && styles.pillTextActive]}>
            {labels[key]}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

export default SortMenu;

const styles = StyleSheet.create({
  group: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: '#f0f0f0',
    padding: 6,
    borderRadius: 20,
  },
  pill: {
    borderWidth: 0,
    borderRadius: 14,
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: 'transparent',
  },
  pillActive: {
    backgroundColor: '#000',
  },
  pillText: {
    color: '#000',
    fontWeight: '600',
  },
  pillTextActive: {
    color: '#fff',
  },
});
