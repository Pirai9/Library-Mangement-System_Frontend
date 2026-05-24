import { motion } from 'framer-motion'
import { FiBook, FiStar, FiBookmark, FiHeart } from 'react-icons/fi'
import { useState } from 'react'

export default function BookCard({ book, onBorrow, onReserve, onFavorite, showActions = true }) {
  const [imgError, setImgError] = useState(false)
  const [favorited, setFavorited] = useState(false)

  const handleFavorite = async (e) => {
    e.stopPropagation()
    setFavorited(f => !f)
    if (onFavorite) await onFavorite(book.id)
  }

  return (
    <motion.div
      className="book-card relative rounded-xl overflow-hidden cursor-pointer group"
      whileHover={{ scale: 1.04, y: -6 }}
      transition={{ duration: 0.3 }}
      style={{
        background: 'linear-gradient(135deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.02) 100%)',
        border: '1px solid rgba(255,255,255,0.08)',
      }}
    >
      {/* Book Cover */}
      <div className="relative w-full aspect-[2/3] overflow-hidden">
        {book.cover_image_url && !imgError ? (
          <img
            src={book.cover_image_url}
            alt={book.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center"
            style={{ background: `linear-gradient(135deg, ${book.category?.color || '#6366f1'}20, ${book.category?.color || '#6366f1'}40)` }}>
            <FiBook className="text-4xl text-white/30" />
            <div className="absolute inset-0 p-4 flex flex-col justify-end">
              <p className="text-xs font-bold text-white/70 text-center leading-tight">{book.title}</p>
            </div>
          </div>
        )}

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 book-overlay" />

        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {book.has_digital && (
            <span className="text-[10px] bg-violet-500/80 text-white px-1.5 py-0.5 rounded font-medium backdrop-blur-sm">
              Digital
            </span>
          )}
          {book.available_quantity === 0 && (
            <span className="text-[10px] bg-rose-500/80 text-white px-1.5 py-0.5 rounded font-medium backdrop-blur-sm">
              Unavailable
            </span>
          )}
        </div>

        {/* Favorite button */}
        <button
          onClick={handleFavorite}
          className="absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center
            bg-black/40 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all
            hover:bg-rose-500/60"
        >
          <FiHeart className={`text-xs ${favorited ? 'text-rose-400 fill-rose-400' : 'text-white'}`} />
        </button>

        {/* Action buttons on hover */}
        {showActions && (
          <div className="book-overlay absolute bottom-0 left-0 right-0 p-3 flex flex-col gap-1.5">
            {book.available_quantity > 0 ? (
              <button
                onClick={(e) => { e.stopPropagation(); onBorrow?.(book) }}
                className="w-full text-xs font-semibold py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
              >
                Borrow Book
              </button>
            ) : (
              <button
                onClick={(e) => { e.stopPropagation(); onReserve?.(book) }}
                className="w-full text-xs font-semibold py-1.5 rounded-lg bg-amber-500/80 hover:bg-amber-500 text-white transition-colors"
              >
                Reserve
              </button>
            )}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3">
        <p className="text-sm font-semibold text-white/90 truncate leading-tight">{book.title}</p>
        <p className="text-xs text-white/40 truncate mt-0.5">{book.author}</p>

        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-1">
            <FiStar className="text-amber-400 text-xs" />
            <span className="text-xs text-white/50">
              {book.rating !== null && book.rating !== undefined && book.rating !== '' ? Number(book.rating).toFixed(1) : '—'}
            </span>
          </div>
          <span className={`text-xs px-2 py-0.5 rounded-full ${
            book.available_quantity > 0
              ? 'bg-emerald-500/20 text-emerald-400'
              : 'bg-rose-500/20 text-rose-400'
          }`}>
            {book.available_quantity > 0 ? `${book.available_quantity} left` : 'Unavailable'}
          </span>
        </div>
      </div>
    </motion.div>
  )
}
