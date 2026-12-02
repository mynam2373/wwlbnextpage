'use server';

import {
  // hasMailboxAdminSession, loginMailboxAdmin, logoutMailboxAdmin removed - no auth needed
} from './mailboxServer';
import { revalidatePath } from 'next/cache';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:3000';
// ADMIN_API_KEY removed - no auth needed

export async function getAdminData() {
  const [itemsRes, galleryRes, fragmentsRes, settingsRes, volumesRes, mailboxRes] = await Promise.all([
    fetch(`${API_BASE}/api/items`, { cache: 'no-store' }).then(r => r.json()),
    fetch(`${API_BASE}/api/gallery`, { cache: 'no-store' }).then(r => r.json()),
    fetch(`${API_BASE}/api/fragments`, { cache: 'no-store' }).then(r => r.json()),
    fetch(`${API_BASE}/api/novel-settings`, { cache: 'no-store' }).then(r => r.json()),
    fetch(`${API_BASE}/api/volumes`, { cache: 'no-store' }).then(r => r.json()),
    fetch(`${API_BASE}/api/mailbox`, { cache: 'no-store' }).then(r => r.json()),
  ]);

  return {
    items: itemsRes.items || [],
    gallery: galleryRes || { images: [], audio: [] },
    fragments: (fragmentsRes.fragments || []).map(f => ({ ...f.data, id: f.id })),
    settings: settingsRes.settings || {},
    volumes: volumesRes.volumes || [],
    mailbox: mailboxRes.submissions || [],
    apiBase: API_BASE,
  };
}

export async function renameItem(id, newName) {
  const res = await fetch(`${API_BASE}/api/items/${id}/name`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: newName }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Failed to rename' }));
    throw new Error(err.error || 'Failed to rename item');
  }

  revalidatePath('/admin');
  return { success: true };
}

export async function deleteItem(id) {
  const res = await fetch(`${API_BASE}/api/items/${id}`, {
    method: 'DELETE',
  });

  if (!res.ok && res.status !== 204) {
    throw new Error('Failed to delete item');
  }

  revalidatePath('/admin');
  return { success: true };
}

export async function updateAudioMetadata(fileId, metadata) {
  // Check if track existing
  const tracksRes = await fetch(`${API_BASE}/api/audio-library`, { cache: 'no-store' }).then(r => r.json());
  const existing = (tracksRes.tracks || []).find(t => t.data.fileId === fileId);

  const payload = {
    nombre: metadata.nombre,
    tipo: metadata.tipo,
    eventos: metadata.eventos,
    volumen: Number(metadata.volumen),
    fileId,
  };

  let res;
  if (existing) {
    res = await fetch(`${API_BASE}/api/audio-library/${existing.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } else {
    res = await fetch(`${API_BASE}/api/audio-library`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Failed to save track' }));
    throw new Error(err.error || 'Failed to save audio track metadata');
  }

  revalidatePath('/admin');
  return { success: true };
}

export async function uploadBinaryFile(formData) {
  const file = formData.get('file');
  const type = formData.get('type'); // 'image' | 'audio' | 'text'
  if (!file || !(file instanceof File)) throw new Error('No file provided');

  const endpoint = type === 'image' ? 'images' : type === 'audio' ? 'audio' : 'text';
  const url = `${API_BASE}/api/${endpoint}?filename=${encodeURIComponent(file.name)}`;

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': file.type },
    body: buffer,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Upload failed' }));
    throw new Error(err.error || 'Upload failed');
  }

  const data = await res.json();
  revalidatePath('/admin');
  return { success: true, item: data.item };
}