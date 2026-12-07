import { configureStore } from '@reduxjs/toolkit';
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import settingsReducer from './slices/settingsSlice';
import invitationsReducer from './slices/invitationsSlice';
import eventsReducer from './slices/eventsSlice';
import rsvpsReducer from './slices/rsvpsSlice';
import mediaReducer from './slices/mediaSlice';

export const store = configureStore({
  reducer: {
    settings: settingsReducer,
    invitations: invitationsReducer,
    events: eventsReducer,
    rsvps: rsvpsReducer,
    media: mediaReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
