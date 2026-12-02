'use server';

import { revalidatePath } from 'next/cache';
import { uploadMailboxImage } from './mailboxServer';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:3000';

function readText(formData, fieldName) {
  const value = formData.get(fieldName);
  return typeof value === 'string' ? value.trim() : '';
}

function readFile(formData, fieldName) {
  const value = formData.get(fieldName);
  return typeof File !== 'undefined' && value instanceof File && value.size > 0
    ? value
    : null;
}

function revalidateMailboxPages() {
  revalidatePath('/');
  revalidatePath('/novela');
  revalidatePath('/correo');
}

function getErrorMessage(error, fallback) {
  console.error('Mailbox action failed:', error);
  if (error instanceof Error && error.message.includes('SANITY_API_TOKEN')) {
    return 'El buzón aún no está configurado en el servidor.';
  }
  return error instanceof Error ? error.message : fallback;
}

export async function enviarComentario(formData) {
  const autor = readText(formData, 'autor') || 'Anónimo';
  const mensaje = readText(formData, 'mensaje');
  const imageFile = readFile(formData, 'imagen');

  if (autor.length > 80) {
    return { success: false, message: 'El nombre no puede superar 80 caracteres.' };
  }
  if (mensaje.length > 1000) {
    return { success: false, message: 'El mensaje no puede superar 1000 caracteres.' };
  }
  if (!mensaje && !imageFile) {
    return { success: false, message: 'Escribe un mensaje o adjunta una imagen.' };
  }

  try {
    let attachmentFileId = null;
    if (imageFile) {
      const uploaded = await uploadMailboxImage(imageFile);
      attachmentFileId = uploaded.fileId;
    }

    const body = {
      author: autor,
      message: mensaje,
      ...(attachmentFileId ? { attachmentFileId } : {}),
    };

    const res = await fetch(`${API_BASE}/api/mailbox`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(`API error: ${err.error || res.status}`);
    }

    revalidateMailboxPages();
    return { success: true, message: '¡Tu mensaje llegó al buzón!' };
  } catch (error) {
    return {
      success: false,
      message: getErrorMessage(error, 'No se pudo enviar el mensaje. Inténtalo de nuevo.'),
    };
  }
}

export async function responderComentario(formData) {
  const submissionId = readText(formData, 'submissionId');
  const reply = readText(formData, 'respuesta');
  const imageFile = readFile(formData, 'imagenRespuesta');

  if (!submissionId || submissionId.length > 128) {
    return { success: false, message: 'La referencia del mensaje no es válida.' };
  }
  if (reply.length > 2000) {
    return { success: false, message: 'La respuesta no puede superar 2000 caracteres.' };
  }
  if (!reply && !imageFile) {
    return { success: false, message: 'Escribe una respuesta o adjunta una imagen.' };
  }

  try {
    let replyImageFileId = null;
    if (imageFile) {
      const uploaded = await uploadMailboxImage(imageFile);
      replyImageFileId = uploaded.fileId;
    }

    const body = {
      reply,
      ...(replyImageFileId ? { replyImageFileId } : {}),
    };

    const res = await fetch(`${API_BASE}/api/mailbox/${submissionId}/reply`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(`API error: ${err.error || res.status}`);
    }

    revalidateMailboxPages();
    return { success: true, message: 'Respuesta publicada.' };
  } catch (error) {
    return {
      success: false,
      message: getErrorMessage(error, 'No se pudo publicar la respuesta.'),
    };
  }
}