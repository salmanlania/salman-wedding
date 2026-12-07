import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { api } from '../../lib/api';
import { ApiErrorPayload, handleError } from '../../lib/handleError';
import { SiteSettings } from '../../types';

interface SettingsState {
  data: SiteSettings | null;
  loading: boolean;
  saving: boolean;
  error: ApiErrorPayload | null;
}

const initialState: SettingsState = {
  data: null,
  loading: false,
  saving: false,
  error: null,
};

export const fetchSettings = createAsyncThunk<SiteSettings, void, { rejectValue: ApiErrorPayload }>(
  'settings/fetchSettings',
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get<SiteSettings>('/settings');
      return res.data;
    } catch (err) {
      return rejectWithValue(handleError(err));
    }
  },
);

export const updateSettings = createAsyncThunk<
  SiteSettings,
  Partial<SiteSettings>,
  { rejectValue: ApiErrorPayload }
>('settings/updateSettings', async (payload, { rejectWithValue }) => {
  try {
    const res = await api.patch<SiteSettings>('/settings', payload);
    return res.data;
  } catch (err) {
    return rejectWithValue(handleError(err));
  }
});

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setSettingsFromSocket(state, action: PayloadAction<SiteSettings>) {
      state.data = action.payload;
    },
    clearSettingsError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSettings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSettings.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchSettings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? { message: 'Failed to fetch settings' };
      })
      .addCase(updateSettings.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(updateSettings.fulfilled, (state, action) => {
        state.saving = false;
        state.data = action.payload;
      })
      .addCase(updateSettings.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload ?? { message: 'Failed to update settings' };
      });
  },
});

export const { setSettingsFromSocket, clearSettingsError } = settingsSlice.actions;
export default settingsSlice.reducer;
