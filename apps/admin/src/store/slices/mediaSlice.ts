import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axios from 'axios';
import { api } from '../../lib/api';
import { ApiErrorPayload, handleError } from '../../lib/handleError';

interface MediaState {
  uploading: boolean;
  lastUploadedUrl: string | null;
  error: ApiErrorPayload | null;
}

const initialState: MediaState = {
  uploading: false,
  lastUploadedUrl: null,
  error: null,
};

export const uploadToImageKit = createAsyncThunk<
  string,
  File,
  { rejectValue: ApiErrorPayload }
>('media/uploadToImageKit', async (file, { rejectWithValue }) => {
  try {
    const authRes = await api.get<{
      token: string;
      expire: number;
      signature: string;
      publicKey: string;
      urlEndpoint: string;
    }>('/media/imagekit-auth');

    const { token, expire, signature, publicKey } = authRes.data;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('fileName', `${Date.now()}-${file.name}`);
    formData.append('publicKey', publicKey);
    formData.append('signature', signature);
    formData.append('expire', String(expire));
    formData.append('token', token);
    formData.append('folder', '/wedding-invitations');

    const uploadRes = await axios.post<{ url: string }>(
      'https://upload.imagekit.io/api/v1/files/upload',
      formData,
    );

    return uploadRes.data.url;
  } catch (err) {
    return rejectWithValue(handleError(err));
  }
});

const mediaSlice = createSlice({
  name: 'media',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(uploadToImageKit.pending, (state) => {
        state.uploading = true;
        state.error = null;
      })
      .addCase(uploadToImageKit.fulfilled, (state, action) => {
        state.uploading = false;
        state.lastUploadedUrl = action.payload;
      })
      .addCase(uploadToImageKit.rejected, (state, action) => {
        state.uploading = false;
        state.error = action.payload ?? { message: 'ImageKit upload failed' };
      });
  },
});

export default mediaSlice.reducer;
