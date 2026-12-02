const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:3000';

async function fetchApi(endpoint) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    next: { revalidate: 60 }, // Cache for 60 seconds
    headers: { 'Content-Type': 'application/json' },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(`API ${endpoint} failed: ${res.status} - ${err.error}`);
  }
  return res.json();
}

export async function getAppData() {
  const [settingsRes, volumesRes, mailboxRes, audioRes, imageLibraryRes, fragmentsRes] = await Promise.all([
    fetchApi('/api/novel-settings'),
    fetchApi('/api/volumes'),
    fetchApi('/api/mailbox'),
    fetchApi('/api/audio-library'),
    fetchApi('/api/image-library'),
    fetchApi('/api/fragments'),
  ]);

  // Transform API responses to match expected frontend structure
  const settings = settingsRes.settings || {};

  const volumes = (volumesRes.volumes || []).map(v => ({
    ...v.data,
    id: v.id,
    _createdAt: v.createdAt,
    _updatedAt: v.updatedAt,
    // Add image URLs
    image: v.data.image ? `${API_BASE}/api/items/${v.data.image}` : null,
    images: (v.data.images || []).map(img => ({
      ...img,
      url: img.fileId ? `${API_BASE}/api/items/${img.fileId}` : null,
    })),
  }));

  const mailboxSubmissions = (mailboxRes.submissions || []).map(m => ({
    ...m.data,
    id: m.id,
    _createdAt: m.createdAt,
    _updatedAt: m.updatedAt,
    attachment: m.data.attachment ? {
      ...m.data.attachment,
      url: m.data.attachment.fileId ? `${API_BASE}/api/items/${m.data.attachment.fileId}` : null,
    } : null,
    replyImage: m.data.replyImage ? {
      ...m.data.replyImage,
      url: m.data.replyImage.fileId ? `${API_BASE}/api/items/${m.data.replyImage.fileId}` : null,
    } : null,
  }));

  const globalAudio = {
    pistas: (audioRes.tracks || []).map(t => ({
      ...t.data,
      id: t.id,
      _createdAt: t.createdAt,
      _updatedAt: t.updatedAt,
      url: t.data.fileId ? `${API_BASE}/api/items/${t.data.fileId}` : null,
    })),
  };

  const imageLibrary = (imageLibraryRes.images || []).map(img => ({
    ...img.data,
    id: img.id,
    _createdAt: img.createdAt,
    _updatedAt: img.updatedAt,
    url: img.data.fileId ? `${API_BASE}/api/items/${img.data.fileId}` : null,
  }));

  const fragments = (fragmentsRes.fragments || []).map(f => ({
    ...f.data,
    id: f.id,
    _createdAt: f.createdAt,
    _updatedAt: f.updatedAt,
    audioUrl: f.data.audioFileId ? `${API_BASE}/api/items/${f.data.audioFileId}` : null,
    imageUrl: f.data.imageFileId ? `${API_BASE}/api/items/${f.data.imageFileId}` : null,
  }));

  return {
    settings,
    volumes,
    mailboxSubmissions,
    globalAudio,
    imageLibrary,
    fragments,
  };
}