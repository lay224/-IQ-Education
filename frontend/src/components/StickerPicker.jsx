import React from 'react'

export const STICKERS = [
  { id: 'bravo', label: 'Bravo !', emoji: '👏', color: '#FFF0B8' },
  { id: 'merci', label: 'Merci !', emoji: '🙏', color: '#DDF5E5' },
  { id: 'courage', label: 'Courage !', emoji: '💪', color: '#FFE2D5' },
  { id: 'excellent', label: 'Excellent !', emoji: '🌟', color: '#FFF0C9' },
  { id: 'rire', label: 'Trop drôle', emoji: '😂', color: '#FCE0ED' },
  { id: 'coeur', label: 'Avec affection', emoji: '❤️', color: '#FFE0E5' },
  { id: 'salut', label: 'Salut !', emoji: '👋', color: '#DCEBFF' },
  { id: 'genial', label: 'Génial !', emoji: '🤩', color: '#E9E0FF' },
  { id: 'desole', label: 'Désolé', emoji: '🥺', color: '#E8E9FF' },
  { id: 'chance', label: 'Bonne chance', emoji: '🍀', color: '#DDF4D8' },
  { id: 'etude', label: 'Au travail !', emoji: '📚', color: '#DDF0FA' },
  { id: 'genie', label: 'Bien joué !', emoji: '🧠', color: '#F1E2FF' },
]

export function StickerArtwork({ sticker, size = 112 }) {
  if (!sticker) return null

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 180 180"
      role="img"
      aria-label={sticker.label}
    >
      <circle cx="90" cy="90" r="84" fill={sticker.color} />
      <circle
        cx="90"
        cy="90"
        r="76"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="5"
        strokeDasharray="7 6"
      />
      <text
        x="90"
        y="91"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="72"
        fontFamily="sans-serif"
      >
        {sticker.emoji}
      </text>
      <rect x="22" y="133" width="136" height="29" rx="14" fill="#FFFFFF" />
      <text
        x="90"
        y="153"
        textAnchor="middle"
        fontSize="13"
        fontWeight="bold"
        fill="#26334A"
        fontFamily="sans-serif"
      >
        {sticker.label}
      </text>
    </svg>
  )
}

export default function StickerPicker({ onSelect, disabled = false }) {
  return (
    <section className="iq-sticker-picker" aria-label="Bibliothèque de stickers">
      <div className="iq-sticker-picker-heading">
        <strong>Stickers IQ Éducation</strong>
        <span>Choisis une illustration à envoyer</span>
      </div>

      <div className="iq-sticker-grid">
        {STICKERS.map(sticker => (
          <button
            key={sticker.id}
            type="button"
            className="iq-sticker-option"
            disabled={disabled}
            onClick={() => onSelect?.(sticker.id)}
            title={`Envoyer : ${sticker.label}`}
            aria-label={`Envoyer le sticker ${sticker.label}`}
          >
            <StickerArtwork sticker={sticker} size={100} />
          </button>
        ))}
      </div>
    </section>
  )
}
