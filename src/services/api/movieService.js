import axiosInstance from './axiosConfig';

const MOVIES_ENDPOINT = '/movies';

/**
 * MovieService - Service untuk operasi CRUD Movies
 * Semua fungsi bersifat async dan return Promise
 */

// ==============================
// GET ALL MOVIES
// ==============================
export const getMovies = async () => {
  try {
    const response = await axiosInstance.get(MOVIES_ENDPOINT);
    return response.data;
  } catch (error) {
    console.error('Error fetching movies:', error);
    throw new Error(error.response?.data?.message || 'Gagal mengambil data film');
  }
};

// Alias untuk kompatibilitas dengan Redux slice
export const getAllMovies = getMovies;

// ==============================
// GET MOVIE BY ID
// ==============================
export const getMovieById = async (id) => {
  try {
    const response = await axiosInstance.get(`${MOVIES_ENDPOINT}/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching movie ${id}:`, error);
    throw new Error(error.response?.data?.message || `Gagal mengambil film dengan id ${id}`);
  }
};

// ==============================
// ADD NEW MOVIE (POST)
// ==============================
export const addMovie = async (movieData) => {
  try {
    const response = await axiosInstance.post(MOVIES_ENDPOINT, movieData);
    return response.data;
  } catch (error) {
    console.error('Error adding movie:', error);
    throw new Error(error.response?.data?.message || 'Gagal menambahkan film baru');
  }
};

// ==============================
// UPDATE MOVIE (PUT)
// ==============================
export const updateMovie = async (id, movieData) => {
  try {
    const response = await axiosInstance.put(`${MOVIES_ENDPOINT}/${id}`, movieData);
    return response.data;
  } catch (error) {
    console.error(`Error updating movie ${id}:`, error);
    throw new Error(error.response?.data?.message || `Gagal memperbarui film dengan id ${id}`);
  }
};

// ==============================
// PATCH MOVIE (partial update)
// ==============================
export const patchMovie = async (id, movieData) => {
  try {
    const response = await axiosInstance.patch(`${MOVIES_ENDPOINT}/${id}`, movieData);
    return response.data;
  } catch (error) {
    console.error(`Error patching movie ${id}:`, error);
    throw new Error(error.response?.data?.message || `Gagal memperbarui sebagian film dengan id ${id}`);
  }
};

// ==============================
// DELETE MOVIE
// ==============================
export const deleteMovie = async (id) => {
  try {
    const response = await axiosInstance.delete(`${MOVIES_ENDPOINT}/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error deleting movie ${id}:`, error);
    throw new Error(error.response?.data?.message || `Gagal menghapus film dengan id ${id}`);
  }
};

// Export semua service sebagai object (alternative import style)
const movieService = {
  getMovies,
  getAllMovies,
  getMovieById,
  addMovie,
  updateMovie,
  patchMovie,
  deleteMovie,
};

export default movieService;