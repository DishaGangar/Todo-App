import { createSelector } from '@reduxjs/toolkit';
import { RootState } from './index';
import { Todo } from './todosSlice';

const selectSlice = (state: RootState) => state.todos;

export const selectTodosRaw = createSelector([selectSlice], (s) => s.items);
export const selectFilter = createSelector([selectSlice], (s) => s.filter);
export const selectSort = createSelector([selectSlice], (s) => s.sort);

// filter and sort 
export const selectVisibleTodos = createSelector(
  [selectTodosRaw, selectFilter, selectSort],
  (items, filter, sort): Todo[] => {
    let result = items;

    // filter
    if (filter === 'active') {
      result = result.filter((t) => !t.completed);
    } else if (filter === 'done') {
      result = result.filter((t) => t.completed);
    }

    // sort
    if (sort === 'id') {
      result = [...result].sort((a, b) => a.id - b.id);
    } else {
      result = [...result].sort((a, b) => {
        const at = Date.parse(a.created_at);
        const bt = Date.parse(b.created_at);
        return bt - at;
      });
    }

    return result;
  }
);
