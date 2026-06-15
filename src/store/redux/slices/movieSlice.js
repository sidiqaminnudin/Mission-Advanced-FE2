import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  getAllMovies,
  addMovie,
  updateMovie,
  deleteMovie,
} from '../../../services/api/movieService';

// ============================================================
// ASYNC THUNKS - Menangani operasi asinkron ke API
// ============================================================

// Thunk: Fetch semua movie dari API
export const fetchMovies = createAsyncThunk(
  'movies/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const data = await getAllMovies();
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Thunk: Tambah movie baru ke API
export const addMovieThunk = createAsyncThunk(
  'movies/add',
  async (movieData, { rejectWithValue }) => {
    try {
      const newMovie = await addMovie(movieData);
      return newMovie;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Thunk: Update movie di API
export const updateMovieThunk = createAsyncThunk(
  'movies/update',
  async ({ id, movieData }, { rejectWithValue }) => {
    try {
      const updatedMovie = await updateMovie(id, movieData);
      return updatedMovie;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Thunk: Hapus movie dari API
export const deleteMovieThunk = createAsyncThunk(
  'movies/delete',
  async (id, { rejectWithValue }) => {
    try {
      await deleteMovie(id);
      return id; // kembalikan id untuk dihapus dari state
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// ============================================================
// INITIAL STATE
// ============================================================
const initialState = {
  movies: [],        // Array untuk menyimpan data film dari API
  loading: false,    // Status loading saat fetch/mutasi data
  error: null,       // Pesan error jika ada
  selectedMovie: null, // Film yang sedang diedit
};

// ============================================================
// SLICE - Berisi reducers dan extra reducers
// ============================================================
const movieSlice = createSlice({
  name: 'movies',
  initialState,
  reducers: {
    // Reducer untuk set movie yang dipilih untuk diedit
    setSelectedMovie: (state, action) => {
      state.selectedMovie = action.payload;
    },
    // Reducer untuk clear selected movie
    clearSelectedMovie: (state) => {
      state.selectedMovie = null;
    },
    // Reducer untuk clear error
    clearError: (state) => {
      state.error = null;
    },
    // Reducer untuk menyimpan data dari API secara langsung (synchronous)
    setMovies: (state, action) => {
      state.movies = action.payload;
    },
  },
  extraReducers: (builder) => {
    // ---- FETCH ALL MOVIES ----
    builder
      .addCase(fetchMovies.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMovies.fulfilled, (state, action) => {
        state.loading = false;
        state.movies = action.payload; // Simpan data API ke state global
      })
      .addCase(fetchMovies.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // ---- ADD MOVIE ----
    builder
      .addCase(addMovieThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addMovieThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.movies.push(action.payload); // Tambahkan film baru ke state
      })
      .addCase(addMovieThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // ---- UPDATE MOVIE ----
    builder
      .addCase(updateMovieThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateMovieThunk.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.movies.findIndex((m) => m.id === action.payload.id);
        if (index !== -1) {
          state.movies[index] = action.payload; // Update film di state
        }
        state.selectedMovie = null;
      })
      .addCase(updateMovieThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // ---- DELETE MOVIE ----
    builder
      .addCase(deleteMovieThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteMovieThunk.fulfilled, (state, action) => {
        state.loading = false;
        // Hapus film dari state berdasarkan id
        state.movies = state.movies.filter((m) => m.id !== action.payload);
      })
      .addCase(deleteMovieThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

// Export actions
export const { setSelectedMovie, clearSelectedMovie, clearError, setMovies } =
  movieSlice.actions;

// Export selectors
export const selectMovies = (state) => state.movies.movies;
export const selectLoading = (state) => state.movies.loading;
export const selectError = (state) => state.movies.error;
export const selectSelectedMovie = (state) => state.movies.selectedMovie;

// Export reducer
export default movieSlice.reducer;