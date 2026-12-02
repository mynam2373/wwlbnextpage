import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

const SESSION_COOKIE = 'wwlb-mailbox-admin';
const SESSION_DURATION_SECONDS = 60 * 60 * 12;
const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:3000';

// Auth/session functions removed - no authentication system in this API

export async function uploadMailboxImage(file) {
  if (!(file instanceof File) || file.size === 0) return null;
  if (!file.type.startsWith('image/')) {
    throw new Error('El archivo adjunto debe ser una imagen.');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('La imagen no puede pesar más de 5 MB.');
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const res = await fetch(`${API_BASE}/api/images?filename=${encodeURIComponent(file.name || 'mailbox-image')}`, {
    method: 'POST',
    headers: { 'Content-Type': file.type },
    body: buffer,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(`Upload failed: ${err.error || res.status}`);
  }

  const data = await res.json();
  return {
    fileId: data.item.id,
    name: data.item.name,
    mimeType: data.item.mimeType,
  };
}

export { SESSION_DURATION_SECONDS };
