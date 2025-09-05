import React, { useEffect, useCallback, useMemo, useState, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import { LayoutAnimation, Animated } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../store';
import { fetchTodos, toggleTodo, deleteTodo, selectTodos, editTodo } from '../store/todosSlice';
import { Todo } from '../store/todosSlice';
import { selectVisibleTodos, selectFilter, selectSort } from '../store/selectors';
import FilterTabs from '../components/FilterTabs';
import SortMenu from '../components/SortMenu';
import TodoItem from '../components/TodoItem';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';

type MainScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Main'>;

type Props = {
  navigation: MainScreenNavigationProp;
};

const MainScreen: React.FC<Props> = ({ navigation }) => {
  const dispatch = useDispatch<AppDispatch>();
  const { loading, error } = useSelector((state: RootState) => selectTodos(state));
  const totalItemsCount = useSelector((state: RootState) => selectTodos(state).items.length);
  const items = useSelector((state: RootState) => selectVisibleTodos(state));
  const filter = useSelector((state: RootState) => selectFilter(state));
  const sort = useSelector((state: RootState) => selectSort(state));
  const listRef = useRef<FlatList<any>>(null);
  const insets = useSafeAreaInsets();
  const toastAnim = useRef(new Animated.Value(0)).current;
  const [overlayIcon, setOverlayIcon] = useState<string | null>(null);
  const [overlayColor, setOverlayColor] = useState<string>('#22c55e');
  const [overlayLabel, setOverlayLabel] = useState<string>('');
  const prevCountRef = useRef<number>(0);
  const mountedRef = useRef<boolean>(false);
  const midLift = useMemo(() => {
    const h = Dimensions.get('window').height;
    return Math.min(320, Math.round(h * 0.30));
  }, []);

  const PAGE_SIZE = 10;
  const [page, setPage] = useState(1);
  const pagedItems = useMemo(() => items.slice(0, page * PAGE_SIZE), [items, page]);
  const hasMore = pagedItems.length < items.length;

  useEffect(() => {
    dispatch(fetchTodos());
  }, [dispatch]);

  useEffect(() => {
    setPage(1);
  }, [items.length]);

  const showOverlay = useCallback((icon: string, color: string, label: string) => {
    setOverlayIcon(icon);
    setOverlayColor(color);
    setOverlayLabel(label);
    toastAnim.stopAnimation();
    toastAnim.setValue(0);
    Animated.sequence([
      Animated.timing(toastAnim, { toValue: 1, duration: 180, useNativeDriver: true }),
      Animated.delay(1000),
      Animated.timing(toastAnim, { toValue: 0, duration: 180, useNativeDriver: true }),
    ]).start(({ finished }) => {
      if (finished) setOverlayIcon(null);
    });
  }, [toastAnim]);

  const prevItemsRef = useRef(items);

  useEffect(() => {
    if (prevCountRef.current === 0 && totalItemsCount > 0) {
      prevCountRef.current = totalItemsCount;
      prevItemsRef.current = [...items];
      return;
    }

    if (totalItemsCount > prevCountRef.current) {
      showOverlay('✓', '#22c55e', 'Item added');
    } 
    else if (items.length === prevItemsRef.current.length) {
      const editedItem = items.find((item, index) => {
        const prevItem = prevItemsRef.current[index];
        return prevItem && item.title !== prevItem.title;
      });

      if (editedItem) {
        showOverlay('✏️', '#3b82f6', 'Item updated');
      }
    }

    prevCountRef.current = totalItemsCount;
    prevItemsRef.current = [...items];
  }, [items, totalItemsCount, showOverlay]);

  const totalCount = items.length;
  const completedCount = useMemo(() => items.filter((t) => t.completed).length, [items]);

  const handleToggle = useCallback(
    (id: number) => {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      const before = items.find((t) => t.id === id);
      dispatch(toggleTodo(id));
      if (before && !before.completed) {
        showOverlay('✓', '#22c55e', 'Completed');
      }
    },
    [items, dispatch, showOverlay]
  );

  const handleDelete = useCallback(
    (id: number) => {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      dispatch(deleteTodo(id));
      showOverlay('🗑️', '#ef4444', 'Deleted');
    },
    [dispatch, showOverlay]
  );

  const handleEdit = useCallback((todo: Todo) => {
    navigation.navigate('AddTodo', { todoToEdit: todo });
  }, [navigation]);

  const handleAdd = useCallback(() => {
    navigation.navigate('AddTodo' as never);
  }, [navigation]);

  useEffect(() => {
    setPage(1);
    requestAnimationFrame(() => {
      listRef.current?.scrollToOffset({ offset: 0, animated: true });
    });
  }, [filter, sort]);

  const renderItem = useCallback(({ item }: { item: Todo }) => (
    <TodoItem
      item={item}
      onToggle={handleToggle}
      onDelete={handleDelete}
      onEdit={handleEdit}
    />
  ), [handleToggle, handleDelete, handleEdit]);

  const keyExtractor = useCallback((item: any) => item.id.toString(), []);
  const ItemSeparator = useMemo(() => () => <View style={{ height: 12 }} />, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Error: {error}</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.countsRow}>
          <Text style={styles.headerText}>Total: {totalCount}</Text>
          <Text style={styles.headerText}>Completed: {completedCount}</Text>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.controlsScroll}
        >
          <View style={styles.segmentWrap}><FilterTabs /></View>
          <View style={styles.segmentWrap}><SortMenu /></View>
        </ScrollView>
      </View>

      <FlatList
        ref={listRef}
        data={pagedItems}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ItemSeparatorComponent={ItemSeparator}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: 60 + 24 + insets.bottom },
        ]}
        initialNumToRender={12}
        maxToRenderPerBatch={12}
        windowSize={10}
        removeClippedSubviews
        onEndReachedThreshold={0.4}
        onEndReached={() => { if (hasMore) setPage((p) => p + 1); }}
        ListEmptyComponent={!loading ? (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>📝</Text>
            <Text style={styles.emptyTitle}>No tasks yet</Text>
            <Text style={styles.emptySubtitle}>Tap + to add your first todo</Text>
          </View>
        ) : null}
        ListFooterComponent={hasMore ? (
          <View style={{ paddingVertical: 16, alignItems: 'center' }}>
            <Text style={{ color: '#7a7a7a' }}>Loading more…</Text>
          </View>
        ) : null}
      />

      {overlayIcon ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.overlayBottom,
            {
              bottom: 24 + insets.bottom,
              opacity: toastAnim,
              transform: [
                { translateY: toastAnim.interpolate({ inputRange: [0, 1], outputRange: [40, -midLift] }) },
                { scale: toastAnim.interpolate({ inputRange: [0, 1], outputRange: [0.98, 1] }) },
              ],
            },
          ]}
        >
          <View style={styles.overlayCard}>
            <View style={[styles.tickBadge, { backgroundColor: overlayColor }]}>
              <Text style={styles.tickText}>{overlayIcon}</Text>
            </View>
            <Text style={styles.overlayText}>{overlayLabel}</Text>
          </View>
        </Animated.View>
      ) : null}

      <TouchableOpacity
        style={[styles.addButton, { bottom: 24 + insets.bottom }]}
        onPress={() => navigation.navigate('AddTodo' as never)}
      >
        <Text style={styles.addText}>+</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default MainScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6f6f6',
  },
  header: {
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 8,
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    borderWidth: 1,
    borderColor: '#eee',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  countsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  controlsScroll: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  segmentWrap: {
    marginRight: 12,
  },
  headerText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
  list: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: 120,
  },
  addButton: {
    position: 'absolute',
    right: 20,
    bottom: 30,
    backgroundColor: '#000',
    borderRadius: 30,
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  addText: {
    fontSize: 30,
    color: '#fff',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  error: {
    color: 'red',
  },
  empty: {
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyEmoji: {
    fontSize: 40,
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#7a7a7a',
    textAlign: 'center',
  },
  toast: {
    position: 'absolute',
    left: 16,
    right: 16,
    paddingVertical: 10,
    paddingHorizontal: 14,
    backgroundColor: 'rgba(0,0,0,0.85)',
    borderRadius: 12,
    alignSelf: 'center',
    alignItems: 'center',
  },
  toastText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  tickBadge: {
    width: 84,
    height: 84,
    borderRadius: 42,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  tickText: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '800',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    pointerEvents: 'none',
  },
  overlayBottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'flex-end',
    pointerEvents: 'none',
  },
  overlayText: {
    marginTop: 10,
    color: '#111',
    fontSize: 16,
    fontWeight: '700',
    textShadowColor: 'rgba(255,255,255,0.9)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  overlayCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    borderWidth: 2,
    borderColor: '#eee',
  },
});
