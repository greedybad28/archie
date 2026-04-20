export function formatFileSize(bytes) {
  if (!bytes || bytes === 0) return '0 B'
  
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}

export function getCardBackground(name = '') {
  const n = name.toUpperCase()
  
  // High quality Unsplash images for common themes
  if (n.includes('BCA') || n.includes('COMPUTER')) {
    return 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=800'
  }
  if (n.includes('MCA') || n.includes('ENGINEERING')) {
    return 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&q=80&w=800'
  }
  if (n.includes('NOTES') || n.includes('UPLOAD')) {
    return 'https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?auto=format&fit=crop&q=80&w=800'
  }
  if (n.includes('MATH') || n.includes('STATISTICS')) {
    return 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&q=80&w=800'
  }
  if (n.includes('PHYSICS')) {
    return 'https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?auto=format&fit=crop&q=80&w=800'
  }
  if (n.includes('CHEMISTRY')) {
    return 'https://images.unsplash.com/photo-1532187875605-1ef6c7a294de?auto=format&fit=crop&q=80&w=800'
  }
  if (n.includes('ENGLISH') || n.includes('LITERATURE')) {
    return 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=800'
  }
  
  // Default abstract gradient-like backgrounds
  const defaults = [
    'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1560015534-cee980ba7e13?auto=format&fit=crop&q=80&w=800'
  ]
  
  // Deterministic choice based on name length
  return defaults[n.length % defaults.length]
}
