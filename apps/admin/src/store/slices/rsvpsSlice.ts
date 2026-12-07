import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { api } from '../../lib/api';
import { ApiErrorPayload, handleError } from '../../lib/handleError';
import { Rsvp } from '../../types';

interface RsvpsState {
  items: Rsvp[];
  loading: boolean;
  error: ApiErrorPayload | null;
}

const initialState: RsvpsState = {
  items: [],
  loading: false,
  error: null,
};

export const fetchRsvps = createAsyncThunk<
  Rsvp[],
  string | undefined,
  { rejectValue: ApiErrorPayload }
>('rsvps/fetchRsvps', async (invitationId, { rejectWithValue }) => {
  try {
    const res = await api.get<Rsvp[]>('/rsvps', {
      params: invitationId ? { invitationId } : undefined,
    });
    return res.data;
  } catch (err) {
    return rejectWithValue(handleError(err));
  }
});

export const deleteRsvp = createAsyncThunk<string, string, { rejectValue: ApiErrorPayload }>(
  'rsvps/deleteRsvp',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/rsvps/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue(handleError(err));
    }
  },
);

const rsvpsSlice = createSlice({
  name: 'rsvps',
  initialState,
  reducers: {
    addRsvpFromSocket(state, action: PayloadAction<Rsvp>) {
      if (!state.items.some((r) => r.id === action.payload.id)) {
        state.items.unshift(action.payload);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchRsvps.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchRsvps.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchRsvps.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? { message: 'Failed to load RSVPs' };
      })
      .addCase(deleteRsvp.fulfilled, (state, action) => {
        state.items = state.items.filter((r) => r.id !== action.payload);
      })
      .addCase(deleteRsvp.rejected, (state, action) => {
        state.error = action.payload ?? { message: 'Failed to delete RSVP' };
      });
  },
});

export const { addRsvpFromSocket } = rsvpsSlice.actions;
export default rsvpsSlice.reducer;
