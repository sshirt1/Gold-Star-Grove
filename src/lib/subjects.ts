export const SUBJECT_PRESETS = [
  { name: 'Math', icon: '➗', color: '#4fa3ff' },
  { name: 'Science', icon: '🔬', color: '#2ec4b6' },
  { name: 'Reading', icon: '📚', color: '#ff9f43' },
  { name: 'Writing', icon: '✏️', color: '#ff6b6b' },
  { name: 'Spelling', icon: '🔤', color: '#c77dff' },
  { name: 'Social Studies', icon: '🌎', color: '#3fae5a' },
  { name: 'History', icon: '🏛️', color: '#8d6748' },
  { name: 'Language Arts', icon: '📝', color: '#ff4f9a' },
  { name: 'Spanish', icon: '🇪🇸', color: '#e63946' },
  { name: 'French', icon: '🇫🇷', color: '#3d5a80' },
  { name: 'Art', icon: '🎨', color: '#ff8cc6' },
  { name: 'Music', icon: '🎵', color: '#7c5cff' },
  { name: 'PE / Health', icon: '⚽', color: '#9ee35b' },
  { name: 'Computers', icon: '💻', color: '#555566' },
  { name: 'Religion', icon: '🕊️', color: '#9aa0b4' },
];

export const ICON_GROUPS: { name: string; icons: string[] }[] = [
  { name: 'School', icons: ['📚', '📖', '📘', '📗', '📕', '📓', '✏️', '🖊️', '🖍️', '📝', '📐', '📏', '➗', '➕', '✖️', '🔢', '🔤', '🧮', '🎒', '🏫', '🧠', '💡', '📊', '🗂️', '📎', '🖇️', '✂️', '🗓️'] },
  { name: 'Science & nature', icons: ['🔬', '🧪', '🧫', '🧬', '🔭', '🪐', '🌍', '🌋', '🌱', '🌳', '🌻', '🍄', '🦠', '🧲', '⚗️', '🌡️', '☀️', '🌙', '⚡', '🌊', '🦕', '🐛', '🦋', '🐝', '🐞', '🌈'] },
  { name: 'World & languages', icons: ['🌎', '🗺️', '🧭', '🏛️', '🏰', '🗽', '🗣️', '💬', '🇺🇸', '🇪🇸', '🇫🇷', '🇩🇪', '🇮🇹', '🇨🇳', '🇯🇵', '🇲🇽', '🇬🇧', '🇨🇦', '🕊️', '⛪', '🕌', '🕍', '📜', '⚖️'] },
  { name: 'Arts & music', icons: ['🎨', '🖌️', '🖼️', '🎭', '🎬', '📷', '🎵', '🎶', '🎹', '🎸', '🎻', '🥁', '🎺', '🎷', '🪕', '🎤', '💃', '🩰', '🧶', '🪡'] },
  { name: 'Sports & activities', icons: ['⚽', '🏀', '🏈', '⚾', '🎾', '🏐', '🏒', '🥋', '🏊', '🚴', '🛹', '⛸️', '🤸', '🧘', '🏃', '🏓', '⛳', '🎳', '🏹', '♟️', '🧩', '🎲', '💻', '🤖', '🎮', '⌨️'] },
  { name: 'Home & chores', icons: ['🧹', '🧽', '🧺', '🧼', '🪣', '🗑️', '♻️', '🛏️', '🍽️', '🍳', '🥪', '🧊', '🚿', '🛁', '🪥', '👕', '🧦', '👟', '🪴', '🌿', '🐶', '🐱', '🐟', '🐹', '🐦', '📦', '🚗', '🔧', '🔨', '🪟', '🧸', '🛒', '💌', '📬', '🚪', '💤'] },
  { name: 'Fun', icons: ['⭐', '🌟', '✨', '🏆', '🥇', '🎯', '🚀', '🦄', '🐉', '👑', '💎', '❤️', '🔥', '🍀', '🎉', '😊', '😎', '🤓', '👍', '💪', '🙌', '🍎', '🍕', '🧁'] },
];

export const SUBJECT_ICONS = ICON_GROUPS.flatMap((g) => g.icons);

export const SUBJECT_COLORS = [
  '#4fa3ff', '#2ec4b6', '#3fae5a', '#9ee35b', '#f5b700', '#ff9f43', '#ff6b6b', '#e63946',
  '#ff4f9a', '#ff8cc6', '#c77dff', '#7c5cff', '#3d5a80', '#8d6748', '#555566', '#9aa0b4',
];
