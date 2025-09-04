import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store';
import { setFilter } from '../store/todosSlice';

type Tab = 'all' | 'active' | 'done';

const labels: Record<Tab, string> = {
  all: 'All',
  active: 'Active',
  done: 'Done',
};

const FilterTabs: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const active = useSelector((s: RootState) => s.todos.filter);

  return (
    <View style={styles.group}>
      {(Object.keys(labels) as Tab[]).map((key) => (
        <TouchableOpacity
          key={key}
          style={[styles.tab, active === key && styles.tabActive]}
          onPress={() => dispatch(setFilter(key))}
        >
          <Text style={[styles.tabText, active === key && styles.tabTextActive]}>
            {labels[key]}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

export default FilterTabs;

const styles = StyleSheet.create({
  group: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: '#f0f0f0',
    padding: 6,
    borderRadius: 20,
  },
  tab: {
    borderWidth: 0,
    borderRadius: 14,
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: 'transparent',
  },
  tabActive: {
    backgroundColor: '#000',
  },
  tabText: {
    color: '#000',
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#fff',
  },
});
