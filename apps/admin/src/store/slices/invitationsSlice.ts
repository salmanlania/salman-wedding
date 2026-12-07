import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { api } from '../../lib/api';
import { ApiErrorPayload, handleError } from '../../lib/handleError';
import { Invitation } from '../../types';

interface InvitationsState {
  items: Invitation[];
  selected: Invitation | null;
  loading: boolean;
  saving: boolean;
  error: ApiErrorPayload | null;
}

const initialState: InvitationsState = {
  items: [],
  selected: null,
  loading: false,
  saving: false,
  error: null,
};

export const fetchInvitations = createAsyncThunk<
  Invitation[],
  void,
  { rejectValue: ApiErrorPayload }
>('invitations/fetchInvitations', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get<Invitation[]>('/invitations');
    return res.data;
  } catch (err) {
    return rejectWithValue(handleError(err));
  }
});

export const createInvitation = createAsyncThunk<
  Invitation,
  Partial<Invitation>,
  { rejectValue: ApiErrorPayload }
>('invitations/createInvitation', async (payload, { rejectWithValue }) => {
  try {
    const res = await api.post<Invitation>('/invitations', payload);
    return res.data;
  } catch (err) {
    return rejectWithValue(handleError(err));
  }
});

export const updateInvitation = createAsyncThunk<
  Invitation,
  { id: string; data: Partial<Invitation> },
  { rejectValue: ApiErrorPayload }
>('invitations/updateInvitation', async ({ id, data }, { rejectWithValue }) => {
  try {
    const res = await api.patch<Invitation>(`/invitations/${id}`, data);
    return res.data;
  } catch (err) {
    return rejectWithValue(handleError(err));
  }
});

export const deleteInvitation = createAsyncThunk<
  string,
  string,
  { rejectValue: ApiErrorPayload }
>('invitations/deleteInvitation', async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/invitations/${id}`);
    return id;
  } catch (err) {
    return rejectWithValue(handleError(err));
  }
});

const invitationsSlice = createSlice({
  name: 'invitations',
  initialState,
  reducers: {
    selectInvitation(state, action: PayloadAction<Invitation | null>) {
      state.selected = action.payload;
    },
    upsertInvitationFromSocket(state, action: PayloadAction<Invitation>) {
      const idx = state.items.findIndex((i) => i.id === action.payload.id);
      if (idx >= 0) {
        state.items[idx] = action.payload;
      } else {
        state.items.unshift(action.payload);
      }
      if (state.selected?.id === action.payload.id) {
        state.selected = action.payload;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchInvitations.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchInvitations.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
        if (!state.selected && action.payload.length > 0) {
          state.selected = action.payload[0];
        }
      })
      .addCase(fetchInvitations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? { message: 'Failed to load invitations' };
      })
      .addCase(createInvitation.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(createInvitation.fulfilled, (state, action) => {
        state.saving = false;
        state.items.unshift(action.payload);
        state.selected = action.payload;
      })
      .addCase(createInvitation.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload ?? { message: 'Failed to create invitation' };
      })
      .addCase(updateInvitation.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(updateInvitation.fulfilled, (state, action) => {
        state.saving = false;
        const idx = state.items.findIndex((i) => i.id === action.payload.id);
        if (idx >= 0) state.items[idx] = action.payload;
        if (state.selected?.id === action.payload.id) state.selected = action.payload;
      })
      .addCase(updateInvitation.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload ?? { message: 'Failed to update invitation' };
      })
      .addCase(deleteInvitation.fulfilled, (state, action) => {
        state.items = state.items.filter((i) => i.id !== action.payload);
        if (state.selected?.id === action.payload) {
          state.selected = state.items[0] || null;
        }
      })
      .addCase(deleteInvitation.rejected, (state, action) => {
        state.error = action.payload ?? { message: 'Failed to delete invitation' };
      });
  },
});

export const { selectInvitation, upsertInvitationFromSocket } = invitationsSlice.actions;
export default invitationsSlice.reducer;
