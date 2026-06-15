import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import Navbar from '../components/Navbar'
import {
  fetchMovies,
  addMovieThunk,
  updateMovieThunk,
  deleteMovieThunk,
  setSelectedMovie,
  clearSelectedMovie,
  clearError,
  selectMovies,
  selectLoading,
  selectError,
  selectSelectedMovie,
} from '../store/redux/slices/movieSlice'

// ============================================================
// FORM INITIAL STATE
// ============================================================
const INITIAL_FORM = {
  title: '',
  genre: '',
  year: '',
  rating: '',
  description: '',
  image: '',
  type: 'movie',
}

// ============================================================
// MOVIE MANAGER PAGE
// ============================================================
export default function MovieManager() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()

  // ---- Ambil state dari Redux menggunakan useSelector ----
  const movies = useSelector(selectMovies)
  const loading = useSelector(selectLoading)
  const error = useSelector(selectError)
  const selectedMovie = useSelector(selectSelectedMovie)

  // ---- Local state untuk form ----
  const [form, setForm] = useState(INITIAL_FORM)
  const [showForm, setShowForm] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [successMsg, setSuccessMsg] = useState('')

  // Redirect jika belum login
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login')
    }
  }, [isAuthenticated, navigate])

  // ---- STEP 4: Integrasi GET - Fetch data saat komponen mount ----
  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchMovies())
    }
  }, [dispatch, isAuthenticated])

  // Sinkronkan form dengan selectedMovie dari Redux
  useEffect(() => {
    if (selectedMovie) {
      setForm({
        title: selectedMovie.title || '',
        genre: selectedMovie.genre || '',
        year: selectedMovie.year || '',
        rating: selectedMovie.rating || '',
        description: selectedMovie.description || '',
        image: selectedMovie.image || '',
        type: selectedMovie.type || 'movie',
      })
      setIsEditing(true)
      setShowForm(true)
    }
  }, [selectedMovie])

  // Auto clear error setelah 5 detik
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => dispatch(clearError()), 5000)
      return () => clearTimeout(timer)
    }
  }, [error, dispatch])

  // Auto clear success message
  useEffect(() => {
    if (successMsg) {
      const timer = setTimeout(() => setSuccessMsg(''), 3000)
      return () => clearTimeout(timer)
    }
  }, [successMsg])

  // ============================================================
  // HANDLERS
  // ============================================================

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  // ---- STEP 4: Integrasi ADD ----
  const handleSubmitAdd = async (e) => {
    e.preventDefault()
    const result = await dispatch(addMovieThunk(form))
    if (addMovieThunk.fulfilled.match(result)) {
      setSuccessMsg('✅ Film berhasil ditambahkan!')
      handleCancelForm()
    }
  }

  // ---- STEP 4: Integrasi UPDATE/EDIT ----
  const handleSubmitEdit = async (e) => {
    e.preventDefault()
    if (!selectedMovie) return
    const result = await dispatch(
      updateMovieThunk({ id: selectedMovie.id, movieData: form })
    )
    if (updateMovieThunk.fulfilled.match(result)) {
      setSuccessMsg('✅ Film berhasil diperbarui!')
      handleCancelForm()
    }
  }

  const handleEditClick = (movie) => {
    dispatch(setSelectedMovie(movie))
  }

  // ---- STEP 4: Integrasi DELETE ----
  const handleDeleteConfirm = async (id) => {
    const result = await dispatch(deleteMovieThunk(id))
    if (deleteMovieThunk.fulfilled.match(result)) {
      setSuccessMsg('✅ Film berhasil dihapus!')
      setDeleteConfirm(null)
    }
  }

  const handleCancelForm = () => {
    setForm(INITIAL_FORM)
    setIsEditing(false)
    setShowForm(false)
    dispatch(clearSelectedMovie())
  }

  const handleRefresh = () => {
    dispatch(fetchMovies())
  }

  if (!isAuthenticated) return null

  // ============================================================
  // RENDER
  // ============================================================
  return (
    <div style={styles.page}>
      <Navbar />

      <main style={styles.main}>
        {/* HEADER */}
        <div style={styles.header}>
          <h1 style={styles.title}>🎬 Movie Manager</h1>
          <p style={styles.subtitle}>
            Kelola data film dari API menggunakan Redux Toolkit
          </p>
        </div>

        {/* NOTIFIKASI ERROR & SUCCESS */}
        {error && (
          <div style={styles.alertError}>
            ❌ <strong>Error:</strong> {error}
          </div>
        )}
        {successMsg && (
          <div style={styles.alertSuccess}>{successMsg}</div>
        )}

        {/* TOMBOL AKSI */}
        <div style={styles.actionBar}>
          <button
            style={styles.btnPrimary}
            onClick={() => {
              setShowForm(true)
              setIsEditing(false)
              dispatch(clearSelectedMovie())
              setForm(INITIAL_FORM)
            }}
          >
            ➕ Tambah Film Baru
          </button>
          <button style={styles.btnSecondary} onClick={handleRefresh} disabled={loading}>
            🔄 {loading ? 'Memuat...' : 'Refresh Data'}
          </button>
          <span style={styles.counter}>
            Total: <strong>{movies.length}</strong> film
          </span>
        </div>

        {/* FORM TAMBAH / EDIT */}
        {showForm && (
          <div style={styles.formContainer}>
            <h2 style={styles.formTitle}>
              {isEditing ? '✏️ Edit Film' : '➕ Tambah Film Baru'}
            </h2>
            <form
              onSubmit={isEditing ? handleSubmitEdit : handleSubmitAdd}
              style={styles.form}
            >
              <div style={styles.formGrid}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Judul Film *</label>
                  <input
                    style={styles.input}
                    type="text"
                    name="title"
                    value={form.title}
                    onChange={handleInputChange}
                    placeholder="Contoh: Avengers: Endgame"
                    required
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Genre *</label>
                  <input
                    style={styles.input}
                    type="text"
                    name="genre"
                    value={form.genre}
                    onChange={handleInputChange}
                    placeholder="Contoh: Action, Drama"
                    required
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Tahun Rilis</label>
                  <input
                    style={styles.input}
                    type="number"
                    name="year"
                    value={form.year}
                    onChange={handleInputChange}
                    placeholder="Contoh: 2024"
                    min="1900"
                    max="2099"
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Rating (0-10)</label>
                  <input
                    style={styles.input}
                    type="number"
                    name="rating"
                    value={form.rating}
                    onChange={handleInputChange}
                    placeholder="Contoh: 8.5"
                    min="0"
                    max="10"
                    step="0.1"
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Tipe</label>
                  <select
                    style={styles.input}
                    name="type"
                    value={form.type}
                    onChange={handleInputChange}
                  >
                    <option value="movie">Film</option>
                    <option value="series">Series</option>
                    <option value="anime">Anime</option>
                  </select>
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>URL Gambar Poster</label>
                  <input
                    style={styles.input}
                    type="text"
                    name="image"
                    value={form.image}
                    onChange={handleInputChange}
                    placeholder="https://example.com/poster.jpg"
                  />
                </div>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Deskripsi</label>
                <textarea
                  style={{ ...styles.input, height: '80px', resize: 'vertical' }}
                  name="description"
                  value={form.description}
                  onChange={handleInputChange}
                  placeholder="Tuliskan sinopsis film..."
                />
              </div>

              <div style={styles.formActions}>
                <button
                  type="submit"
                  style={styles.btnPrimary}
                  disabled={loading}
                >
                  {loading
                    ? 'Menyimpan...'
                    : isEditing
                    ? '💾 Simpan Perubahan'
                    : '✅ Tambahkan Film'}
                </button>
                <button
                  type="button"
                  style={styles.btnDanger}
                  onClick={handleCancelForm}
                >
                  ✖ Batal
                </button>
              </div>
            </form>
          </div>
        )}

        {/* LOADING STATE */}
        {loading && !showForm && (
          <div style={styles.loading}>
            <div style={styles.spinner}></div>
            <p>Memuat data film...</p>
          </div>
        )}

        {/* DAFTAR FILM (ListView menggunakan useSelector) */}
        {!loading && movies.length === 0 && (
          <div style={styles.emptyState}>
            <p>🎬 Belum ada film. Tambahkan film pertama Anda!</p>
          </div>
        )}

        {movies.length > 0 && (
          <div style={styles.listSection}>
            <h2 style={styles.sectionTitle}>
              📋 Daftar Film dari API (State Redux)
            </h2>
            <div style={styles.movieGrid}>
              {movies.map((movie) => (
                <MovieCard
                  key={movie.id}
                  movie={movie}
                  onEdit={handleEditClick}
                  onDelete={(id) => setDeleteConfirm(id)}
                  deleteConfirm={deleteConfirm}
                  onDeleteConfirm={handleDeleteConfirm}
                  onDeleteCancel={() => setDeleteConfirm(null)}
                  loading={loading}
                />
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

// ============================================================
// MOVIE CARD COMPONENT
// ============================================================
function MovieCard({
  movie,
  onEdit,
  onDelete,
  deleteConfirm,
  onDeleteConfirm,
  onDeleteCancel,
  loading,
}) {
  const isConfirming = deleteConfirm === movie.id

  return (
    <div style={styles.card}>
      {/* Poster */}
      {movie.image ? (
        <img
          src={movie.image}
          alt={movie.title}
          style={styles.cardImage}
          onError={(e) => {
            e.target.style.display = 'none'
          }}
        />
      ) : (
        <div style={styles.cardImagePlaceholder}>🎬</div>
      )}

      {/* Info */}
      <div style={styles.cardBody}>
        <h3 style={styles.cardTitle}>{movie.title || 'Tanpa Judul'}</h3>

        <div style={styles.cardMeta}>
          {movie.genre && (
            <span style={styles.badge}>{movie.genre}</span>
          )}
          {movie.type && (
            <span style={{ ...styles.badge, background: '#1a4a7a' }}>
              {movie.type}
            </span>
          )}
        </div>

        {movie.year && (
          <p style={styles.cardInfo}>📅 {movie.year}</p>
        )}
        {movie.rating && (
          <p style={styles.cardInfo}>⭐ Rating: {movie.rating}/10</p>
        )}
        {movie.description && (
          <p style={styles.cardDesc}>
            {movie.description.length > 100
              ? movie.description.substring(0, 100) + '...'
              : movie.description}
          </p>
        )}

        {/* Tombol Edit & Delete */}
        {!isConfirming ? (
          <div style={styles.cardActions}>
            <button
              style={styles.btnEdit}
              onClick={() => onEdit(movie)}
              disabled={loading}
            >
              ✏️ Edit
            </button>
            <button
              style={styles.btnDeleteOutline}
              onClick={() => onDelete(movie.id)}
              disabled={loading}
            >
              🗑️ Hapus
            </button>
          </div>
        ) : (
          <div style={styles.deleteConfirm}>
            <p style={{ color: '#e53e3e', fontWeight: 'bold', marginBottom: '8px' }}>
              Yakin ingin menghapus?
            </p>
            <div style={styles.cardActions}>
              <button
                style={styles.btnDanger}
                onClick={() => onDeleteConfirm(movie.id)}
                disabled={loading}
              >
                {loading ? 'Menghapus...' : '✅ Ya, Hapus'}
              </button>
              <button
                style={styles.btnSecondary}
                onClick={onDeleteCancel}
              >
                ✖ Batal
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ============================================================
// INLINE STYLES
// ============================================================
const styles = {
  page: {
    minHeight: '100vh',
    background: '#0f0f0f',
    color: '#fff',
    fontFamily: "'Segoe UI', sans-serif",
  },
  main: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '24px 20px',
  },
  header: {
    textAlign: 'center',
    marginBottom: '32px',
  },
  title: {
    fontSize: '2rem',
    fontWeight: 'bold',
    color: '#e50914',
    marginBottom: '8px',
  },
  subtitle: {
    color: '#aaa',
    fontSize: '0.95rem',
  },
  alertError: {
    background: '#3d1515',
    border: '1px solid #e53e3e',
    color: '#fc8181',
    padding: '12px 16px',
    borderRadius: '8px',
    marginBottom: '16px',
  },
  alertSuccess: {
    background: '#1a3d1a',
    border: '1px solid #48bb78',
    color: '#9ae6b4',
    padding: '12px 16px',
    borderRadius: '8px',
    marginBottom: '16px',
  },
  actionBar: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '24px',
    flexWrap: 'wrap',
  },
  counter: {
    color: '#aaa',
    marginLeft: 'auto',
    fontSize: '0.9rem',
  },
  formContainer: {
    background: '#1a1a1a',
    border: '1px solid #333',
    borderRadius: '12px',
    padding: '24px',
    marginBottom: '32px',
  },
  formTitle: {
    fontSize: '1.3rem',
    marginBottom: '20px',
    color: '#e50914',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  formGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: '16px',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '0.85rem',
    color: '#ccc',
    fontWeight: '500',
  },
  input: {
    background: '#2a2a2a',
    border: '1px solid #444',
    borderRadius: '6px',
    padding: '10px 12px',
    color: '#fff',
    fontSize: '0.95rem',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
  },
  formActions: {
    display: 'flex',
    gap: '12px',
    marginTop: '8px',
  },
  loading: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '60px 20px',
    color: '#aaa',
    gap: '16px',
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '3px solid #333',
    borderTop: '3px solid #e50914',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  emptyState: {
    textAlign: 'center',
    padding: '60px 20px',
    color: '#666',
    fontSize: '1.1rem',
  },
  listSection: {
    marginTop: '8px',
  },
  sectionTitle: {
    fontSize: '1.2rem',
    marginBottom: '20px',
    color: '#ccc',
    borderBottom: '1px solid #333',
    paddingBottom: '10px',
  },
  movieGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '20px',
  },
  card: {
    background: '#1a1a1a',
    border: '1px solid #2a2a2a',
    borderRadius: '12px',
    overflow: 'hidden',
    transition: 'border-color 0.2s',
  },
  cardImage: {
    width: '100%',
    height: '180px',
    objectFit: 'cover',
    display: 'block',
  },
  cardImagePlaceholder: {
    width: '100%',
    height: '120px',
    background: '#2a2a2a',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '3rem',
  },
  cardBody: {
    padding: '16px',
  },
  cardTitle: {
    fontSize: '1rem',
    fontWeight: 'bold',
    marginBottom: '8px',
    color: '#fff',
  },
  cardMeta: {
    display: 'flex',
    gap: '6px',
    flexWrap: 'wrap',
    marginBottom: '8px',
  },
  badge: {
    background: '#333',
    color: '#ccc',
    padding: '2px 8px',
    borderRadius: '4px',
    fontSize: '0.75rem',
  },
  cardInfo: {
    color: '#aaa',
    fontSize: '0.85rem',
    margin: '2px 0',
  },
  cardDesc: {
    color: '#888',
    fontSize: '0.82rem',
    lineHeight: '1.4',
    margin: '8px 0',
  },
  cardActions: {
    display: 'flex',
    gap: '8px',
    marginTop: '12px',
  },
  deleteConfirm: {
    marginTop: '12px',
  },
  btnPrimary: {
    background: '#e50914',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    padding: '10px 20px',
    cursor: 'pointer',
    fontWeight: '600',
    fontSize: '0.9rem',
  },
  btnSecondary: {
    background: 'transparent',
    color: '#ccc',
    border: '1px solid #555',
    borderRadius: '6px',
    padding: '10px 20px',
    cursor: 'pointer',
    fontSize: '0.9rem',
  },
  btnDanger: {
    background: '#c53030',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    padding: '8px 16px',
    cursor: 'pointer',
    fontSize: '0.85rem',
    fontWeight: '600',
  },
  btnEdit: {
    background: '#2b6cb0',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    padding: '8px 16px',
    cursor: 'pointer',
    fontSize: '0.85rem',
    fontWeight: '600',
    flex: 1,
  },
  btnDeleteOutline: {
    background: 'transparent',
    color: '#e53e3e',
    border: '1px solid #e53e3e',
    borderRadius: '6px',
    padding: '8px 16px',
    cursor: 'pointer',
    fontSize: '0.85rem',
    flex: 1,
  },
}