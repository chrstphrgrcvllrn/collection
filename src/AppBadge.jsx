// Small "Ps" badge so a script's app is clear at a glance. This is a simple stand-in drawn here,
// not Adobe's official logo. Add other apps to `badges` as scripts for them are added.
const badges = {
  'Adobe Photoshop': { label: 'Ps', color: '#31a8ff', background: '#001e36' },
}

export default function AppBadge({ app }) {
  const badge = badges[app]
  if (!badge) return null
  return (
    <svg className="app-badge" viewBox="0 0 40 40" role="img" aria-label={app}>
      <rect
        x="1"
        y="1"
        width="38"
        height="38"
        rx="9"
        fill={badge.background}
        stroke={badge.color}
        strokeWidth="2"
      />
      <text
        x="20"
        y="27.5"
        textAnchor="middle"
        fontFamily="Inter, system-ui, sans-serif"
        fontSize="19"
        fontWeight="700"
        fill={badge.color}
      >
        {badge.label}
      </text>
    </svg>
  )
}
