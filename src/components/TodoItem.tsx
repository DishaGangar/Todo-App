import React, { memo, useMemo, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
// Using text-based icon instead of react-native-vector-icons
import { Swipeable, RectButton } from 'react-native-gesture-handler';
import { Todo } from '../store/todosSlice';
import { formatTime } from '../utils/date';

type Props = {
  item: Todo;
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
  onEdit: (todo: Todo) => void;
};

const TodoItem: React.FC<Props> = ({ item, onToggle, onDelete, onEdit }) => {
  const swipeRef = useRef<Swipeable | null>(null);
  const subtitle = useMemo(() => {
    const updated = formatTime(item.updated_at);
    const created = formatTime(item.created_at);
    return updated && created && updated !== created
      ? `Updated ${updated}`
      : created
      ? `Created ${created}`
      : '';
  }, [item.updated_at, item.created_at]);

  const renderLeft = () => (
    <RectButton style={[styles.action, styles.completeAction]} onPress={() => { swipeRef.current?.close(); onToggle(item.id); }}>
      <Text style={styles.actionText}>{item.completed ? 'Undo' : 'Done'}</Text>
    </RectButton>
  );

  const renderRight = () => (
    <RectButton style={[styles.action, styles.deleteAction]} onPress={() => { swipeRef.current?.close(); onDelete(item.id); }}>
      <Text style={styles.actionText}>Delete</Text>
    </RectButton>
  );

  return (
    <Swipeable ref={swipeRef} renderLeftActions={renderLeft} renderRightActions={renderRight} overshootLeft={false} overshootRight={false}>
      <View style={[styles.card, item.completed && styles.cardCompleted]}>
        {item.completed ? <View style={styles.completedAccent} /> : null}
        <TouchableOpacity style={styles.left} onPress={() => onToggle(item.id)} activeOpacity={0.7}>
          <View style={[styles.checkbox, item.completed && styles.checkboxChecked]}>
            {item.completed ? <Text style={styles.checkmark}>✓</Text> : null}
          </View>
          <View style={styles.texts}>
            <Text style={[styles.title, item.completed && styles.titleDone]} numberOfLines={3}>
              {item.title}
            </Text>
            {!!subtitle && (
              <Text style={styles.subtitle} numberOfLines={1} ellipsizeMode="tail">
                {subtitle}
              </Text>
            )}
          </View>
        </TouchableOpacity>

        <View style={styles.actions}>
          <TouchableOpacity 
            style={[styles.actionButton, styles.editButton]} 
            onPress={() => onEdit(item)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={styles.editText}>✏️</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.actionButton, styles.deleteButton]} 
            onPress={() => onDelete(item.id)}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={styles.deleteText}>×</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Swipeable>
  );
};

export default memo(TodoItem);

const styles = StyleSheet.create({
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  editButton: {
    backgroundColor: '#e0f2fe',
  },
  editText: {
    fontSize: 18,
  },
  deleteText: {
    fontSize: 24,
    color: '#ef4444',
    lineHeight: 24,
  },
  deleteButton: {
    backgroundColor: '#fee2e2',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 64,
    borderRadius: 14,
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#eee',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    position: 'relative',
    overflow: 'hidden',
  },
  cardCompleted: {
    backgroundColor: '#ecfdf5',
    borderColor: '#a7f3d0', 
  },
  completedAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 6,
    borderTopLeftRadius: 14,
    borderBottomLeftRadius: 14,
    backgroundColor: '#10b981',
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#000',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  checkboxChecked: {
    backgroundColor: '#000',
  },
  checkmark: {
    color: '#fff',
    fontSize: 14,
    lineHeight: 16,
  },
  texts: { flex: 1, minWidth: 0 },
  title: {
    color: '#000',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  titleDone: {
    color: '#7a7a7a',
    textDecorationLine: 'line-through',
  },
  subtitle: {
    marginTop: 4,
    color: '#8a8a8a',
    fontSize: 12,
  },
  trailing: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  delete: {
    color: '#cc0000',
    fontSize: 16,
    fontWeight: '700',
  },
  action: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 90,
  },
  completeAction: {
    backgroundColor: '#000',
  },
  deleteAction: {
    backgroundColor: '#cc0000',
  },
  actionText: {
    color: '#fff',
    fontWeight: '700',
  },
});
