import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { api } from '../../lib/api';
import { ApiErrorPayload, handleError } from '../../lib/handleError';
import { WeddingEvent } from '../../types';

interface EventsState {
  items: WeddingEvent[];
  loading: boolean;
  saving: boolean;
  error: ApiErrorPayload | null;
}

const initialState: EventsState = {
  items: [],
  loading: false,
  saving: false,
  error: null,
};

export const fetchEventsByInvitation = createAsyncThunk<
  WeddingEvent[],
  string,
  { rejectValue: ApiErrorPayload }
>('events/fetchByInvitation', async (invitationId, { rejectWithValue }) => {
  try {
    const res = await api.get<WeddingEvent[]>(`/events/invitation/${invitationId}`);
    return res.data;
  } catch (err) {
    return rejectWithValue(handleError(err));
  }
});

export const createEvent = createAsyncThunk<
  WeddingEvent,
  Partial<WeddingEvent>,
  { rejectValue: ApiErrorPayload }
>('events/createEvent', async (payload, { rejectWithValue }) => {
  try {
    const res = await api.post<WeddingEvent>('/events', payload);
    return res.data;
  } catch (err) {
    return rejectWithValue(handleError(err));
  }
});

export const updateEvent = createAsyncThunk<
  WeddingEvent,
  { id: string; data: Partial<WeddingEvent> },
  { rejectValue: ApiErrorPayload }
>('events/updateEvent', async ({ id, data }, { rejectWithValue }) => {
  try {
    const res = await api.patch<WeddingEvent>(`/events/${id}`, data);
    return res.data;
  } catch (err) {
    return rejectWithValue(handleError(err));
  }
});

export const deleteEvent = createAsyncThunk<string, string, { rejectValue: ApiErrorPayload }>(
  'events/deleteEvent',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/events/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue(handleError(err));
    }
  },
);

const eventsSlice = createSlice({
  name: 'events',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchEventsByInvitation.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEventsByInvitation.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchEventsByInvitation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? { message: 'Failed to load events' };
      })
      .addCase(createEvent.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(createEvent.fulfilled, (state, action) => {
        state.saving = false;
        state.items.push(action.payload);
      })
      .addCase(createEvent.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload ?? { message: 'Failed to create event' };
      })
      .addCase(updateEvent.fulfilled, (state, action) => {
        const idx = state.items.findIndex((e) => e.id === action.payload.id);
        if (idx >= 0) state.items[idx] = action.payload;
      })
      .addCase(updateEvent.rejected, (state, action) => {
        state.error = action.payload ?? { message: 'Failed to update event' };
      })
      .addCase(deleteEvent.fulfilled, (state, action) => {
        state.items = state.items.filter((e) => e.id !== action.payload);
      })
      .addCase(deleteEvent.rejected, (state, action) => {
        state.error = action.payload ?? { message: 'Failed to delete event' };
      });
  },
});

export default eventsSlice.reducer;
