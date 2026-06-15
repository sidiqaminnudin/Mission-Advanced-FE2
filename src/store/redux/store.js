import { configureStore } from '@reduxjs/toolkit';
import movieReducer from './slices/movieSlice';

// Konfigurasi Redux Store
const store = configureStore({
  reducer: {
    movies: movieReducer, // Daftarkan movie reducer ke dalam store
  },
});

export default store;