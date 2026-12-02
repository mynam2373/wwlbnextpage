'use client';

import { useState } from 'react';
import { Folder, FileAudio, FileImage, FileText, Mail, BookOpen, Trash2, Edit2, Upload, Layers } from 'lucide-react';

export default function AdminClient({
  initialData,
  onRename,
  onDelete,
  onSaveAudioMeta,
  activeAudioId,
  setActiveAudioId,
}) {
  const [activeTab, setActiveTab] = useState('audio');
  const [data, setData] = useState(initialData);
  const [busy, setBusy] = useState(false);

  // Editing state for item names
  const [editingId, setEditingId] = useState(null);
  const [newName, setNewName] = useState('');

  // Audio metadata editing state
  const [editingTrackId, setEditingTrackId] = useState(null);
  const [audioForm, setAudioForm] = useState({
    nombre: '',
    tipo: 'musica',
    eventos: [],
    volumen: 100,
    fileId: '',
  });

  const AUDIO_EVENTS = [
    { id: 'musicaFondoGeneral', label: 'Música de Fondo General (Música)' },
    { id: 'ambienteModoAlternativo', label: 'Ambiente Modo Alternativo (Música)' },
    { id: 'recogerFragmento', label: 'Recoger Fragmento (Efecto en Clic)' },
    { id: 'completarLocket', label: 'Completar Locket' },
    { id: 'latidoAlternativo', label: 'Latido Alternativo' },
    { id: 'clicAlternativo', label: 'Clic Alternativo (Efecto)' },
  ];

  const items = data.items || [];
  const audioItems = items.filter(i => i.type === 'audio');
  const imageItems = items.filter(i => i.type === 'image');
  const textItems = items.filter(i => i.type === 'text');

  async function handleRename(id) {
    if (!newName.trim()) return;
    setBusy(true);
    try {
      await onRename(id, newName);
      setEditingId(null);
      window.location.reload();
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm('¿Seguro que deseas eliminar este archivo?')) return;
    setBusy(true);
    try {
      await onDelete(id);
      window.location.reload();
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveAudioMeta(fileId) {
    if (!audioForm.nombre.trim()) {
      alert('El nombre descriptivo es obligatorio.');
      return;
    }
    setBusy(true);
    try {
      await onSaveAudioMeta(fileId);
      setEditingTrackId(null);
      window.location.reload();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-black text-zinc-100 selection:bg-amber-500 selection:text-black">
      {/* Left Sidebar */}
      <aside className="flex w-64 flex-col border-r border-zinc-800 bg-zinc-950">
        <div className="flex h-16 items-center gap-3 border-b border-zinc-800 px-6">
          <Folder className="text-amber-500" size={20} />
          <span className="text-sm font-black uppercase tracking-wider">WWLB Admin</span>
        </div>

        <nav className="flex-1 space-y-1 p-4 overflow-y-auto">
          <button
            onClick={() => setActiveTab('audio')}
            className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-xs font-bold uppercase tracking-wider transition-colors ${activeTab === 'audio' ? 'bg-zinc-800 text-amber-400' : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'}`}
          >
            <FileAudio size={16} />
            Archivos de Audio ({audioItems.length})
          </button>
          <button
            onClick={() => setActiveTab('images')}
            className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-xs font-bold uppercase tracking-wider transition-colors ${activeTab === 'images' ? 'bg-zinc-800 text-amber-400' : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'}`}
          >
            <FileImage size={16} />
            Archivos de Imagen ({imageItems.length})
          </button>
          <button
            onClick={() => setActiveTab('text')}
            className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-xs font-bold uppercase tracking-wider transition-colors ${activeTab === 'text' ? 'bg-zinc-800 text-amber-400' : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'}`}
          >
            <FileText size={16} />
            Archivos de Texto ({textItems.length})
          </button>
          <button
            onClick={() => setActiveTab('mailbox')}
            className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-xs font-bold uppercase tracking-wider transition-colors ${activeTab === 'mailbox' ? 'bg-zinc-800 text-amber-400' : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'}`}
          >
            <Mail size={16} />
            Buzón / Server Actions ({data.mailbox?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab('volumes')}
            className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-xs font-bold uppercase tracking-wider transition-colors ${activeTab === 'volumes' ? 'bg-zinc-800 text-amber-400' : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'}`}
          >
            <BookOpen size={16} />
            Volúmenes ({data.volumes?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab('fragments')}
            className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-xs font-bold uppercase tracking-wider transition-colors ${activeTab === 'fragments' ? 'bg-zinc-800 text-amber-400' : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'}`}
          >
            <Layers size={16} />
            Fragmentos ({data.fragments?.length || 0})
          </button>
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="flex flex-1 flex-col overflow-hidden bg-black">
        <header className="flex h-16 items-center justify-between border-b border-zinc-800 px-8 bg-zinc-950">
          <h2 className="text-sm font-black uppercase tracking-widest text-zinc-300">
            {activeTab === 'audio' && 'Gestión de Audio'}
            {activeTab === 'images' && 'Gestión de Imágenes'}
            {activeTab === 'text' && 'Gestión de Textos'}
            {activeTab === 'mailbox' && 'Buzón y Respuestas (Server Actions)'}
            {activeTab === 'volumes' && 'Volúmenes de la Novela'}
            {activeTab === 'fragments' && 'Fragmentos Coleccionables'}
          </h2>

          <div className="flex items-center gap-4">
            <label className="flex cursor-pointer items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-amber-500">
              <Upload size={14} />
              Subir Archivo
              <input
                type="file"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  let type = 'text';
                  if (file.type.startsWith('image/')) type = 'image';
                  if (file.type.startsWith('audio/')) type = 'audio';

                  setBusy(true);
                  try {
                    const endpoint = type === 'image' ? 'images' : type === 'audio' ? 'audio' : 'text';
                    const res = await fetch(`/api/${endpoint}?filename=${encodeURIComponent(file.name)}`, {
                      method: 'POST',
                      headers: { 'Content-Type': file.type },
                      body: file,
                    });
                    if (!res.ok) throw new Error('Error al subir archivo');
                    window.location.reload();
                  } catch (err) {
                    alert(err.message);
                  } finally {
                    setBusy(false);
                  }
                }}
              />
            </label>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8">
          {/* AUDIO TAB */}
          {activeTab === 'audio' && (
            <div className="space-y-6">
              <p className="text-xs text-zinc-400">
                Audios precargados o subidos. Puedes renombrarlos (manteniendo su ID interno) y asignar su clasificación de reproducción (fondo, on-click, o poema que silencia otros audios).
              </p>
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {audioItems.map(audio => {
                  const trackMeta = (data.gallery?.audio || []).find(a => a.id === audio.id) || {};
                  const isEditingAudioMeta = editingTrackId === audio.id;

                  return (
                    <div key={audio.id} className="rounded-xl border border-zinc-800 bg-zinc-950 p-5 space-y-4">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <FileAudio className="text-amber-500" size={18} />
                            <h3 className="font-bold text-sm text-zinc-100">{audio.name}</h3>
                          </div>
                          <span className="mt-1 inline-block rounded bg-zinc-900 px-2 py-0.5 font-mono text-[10px] text-zinc-500">
                            ID: {audio.id}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => {
                              setEditingId(audio.id);
                              setNewName(audio.name);
                            }}
                            className="rounded p-2 text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
                            title="Renombrar Archivo"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => handleDelete(audio.id)}
                            className="rounded p-2 text-red-400 hover:bg-zinc-900 hover:text-red-300"
                            title="Eliminar"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      {editingId === audio.id && (
                        <div className="flex items-center gap-2 pt-2 border-t border-zinc-900">
                          <input
                            type="text"
                            value={newName}
                            onChange={(e) => setNewName(e.target.value)}
                            className="flex-1 rounded border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-100"
                          />
                          <button
                            onClick={() => handleRename(audio.id)}
                            className="rounded bg-amber-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-500"
                          >
                            Guardar
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            className="rounded border border-zinc-800 px-3 py-1.5 text-xs text-zinc-400 hover:bg-zinc-900"
                          >
                            Cancelar
                          </button>
                        </div>
                      )}

                      <audio controls className="w-full h-8 mt-2">
                        <source src={`/api/items/${audio.id}`} type={audio.mimeType} />
                        Tu navegador no soporta audio.
                      </audio>

                      <div className="border-t border-zinc-900 pt-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                            Clasificación de Audio:
                          </span>
                          <button
                            onClick={() => {
                              if (editingTrackId === audio.id) {
                                setEditingTrackId(null);
                              } else {
                                setEditingTrackId(audio.id);
                                setAudioForm({
                                  nombre: '',
                                  tipo: 'musica',
                                  eventos: [],
                                  volumen: 100,
                                  fileId: audio.id,
                                });
                              }
                            }}
                            className="text-xs text-amber-500 hover:underline font-bold"
                          >
                            {editingTrackId === audio.id ? 'Cerrar' : '+ Asignar Rol / Clasificar'}
                          </button>
                        </div>

                        {editingTrackId === audio.id && (
                          <div className="mt-3 rounded-lg border border-zinc-800 bg-zinc-900 p-4 space-y-3">
                            <div>
                              <label className="block text-[10px] uppercase font-bold text-zinc-400">Nombre Descriptivo</label>
                              <input
                                type="text"
                                value={audioForm.nombre}
                                onChange={(e) => setAudioForm({ ...audioForm, nombre: e.target.value })}
                                className="mt-1 w-full rounded border border-zinc-700 bg-black px-3 py-1.5 text-xs text-zinc-100"
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label className="block text-[10px] uppercase font-bold text-zinc-400">Tipo</label>
                                <select
                                  value={audioForm.tipo}
                                  onChange={(e) => setAudioForm({ ...audioForm, tipo: e.target.value })}
                                  className="mt-1 w-full rounded border border-zinc-700 bg-black px-3 py-1.5 text-xs text-zinc-100"
                                >
                                  <option value="musica">Música</option>
                                  <option value="efecto">Efecto</option>
                                </select>
                              </div>
                              <div>
                                <label className="block text-[10px] uppercase font-bold text-zinc-400">Volumen ({audioForm.volumen}%)</label>
                                <input
                                  type="range"
                                  min="0"
                                  max="100"
                                  value={audioForm.volumen}
                                  onChange={(e) => setAudioForm({ ...audioForm, volumen: Number(e.target.value) })}
                                  className="mt-2 w-full accent-amber-500"
                                />
                              </div>
                            </div>
                            <div>
                              <label className="block text-[10px] uppercase font-bold text-zinc-400 mb-1">Eventos Asignados</label>
                              <div className="space-y-1.5 max-h-36 overflow-y-auto">
                                {AUDIO_EVENTS.map(ev => (
                                  <label key={ev.id} className="flex items-center gap-2 text-xs text-zinc-300">
                                    <input
                                      type="checkbox"
                                      checked={audioForm.eventos.includes(ev.id)}
                                      onChange={(e) => {
                                        const checked = e.target.checked;
                                        setAudioForm({
                                          ...audioForm,
                                          eventos: checked
                                            ? [...audioForm.eventos, ev.id]
                                            : audioForm.eventos.filter(id => id !== ev.id)
                                        });
                                      }}
                                      className="accent-amber-600 rounded"
                                    />
                                    {ev.label}
                                  </label>
                                ))}
                              </div>
                            </div>
                            <div className="flex gap-2 pt-2">
                              <button
                                onClick={() => handleSaveAudioMeta(audio.id)}
                                className="flex-1 rounded bg-amber-600 py-2 text-xs font-bold text-white hover:bg-amber-500"
                              >
                                Guardar Clasificación
                              </button>
                              <button
                                onClick={() => setEditingTrackId(null)}
                                className="rounded border border-zinc-700 px-4 py-2 text-xs text-zinc-400 hover:bg-zinc-800"
                              >
                                Cancelar
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* IMAGES TAB */}
          {activeTab === 'images' && (
            <div className="space-y-6">
              <p className="text-xs text-zinc-400">
                Imágenes precargadas o subidas. Puedes renombrarlas y utilizar sus IDs en la novela.
              </p>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
                {imageItems.map(image => (
                  <div key={image.id} className="group relative rounded-xl border border-zinc-800 bg-zinc-950 p-3 space-y-3">
                    <div className="aspect-square relative overflow-hidden rounded-lg bg-zinc-900 border border-zinc-800">
                      <img
                        src={`/api/items/${image.id}`}
                        alt={image.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div>
                      <p className="font-bold text-xs text-zinc-200 truncate">{image.name}</p>
                      <span className="font-mono text-[9px] text-zinc-500 truncate block">ID: {image.id}</span>
                    </div>
                    <div className="flex items-center justify-between border-t border-zinc-900 pt-2">
                      <button
                        onClick={() => {
                          setEditingId(image.id);
                          setNewName(image.name);
                        }}
                        className="text-[10px] text-zinc-400 hover:text-zinc-100"
                      >
                        Renombrar
                      </button>
                      <button
                        onClick={() => handleDelete(image.id)}
                        className="text-[10px] text-red-400 hover:text-red-300"
                      >
                        Eliminar
                      </button>
                    </div>

                    {editingId === image.id && (
                      <div className="absolute inset-0 z-10 bg-zinc-950/95 p-4 flex flex-col justify-center space-y-3 rounded-xl border border-amber-500/40">
                        <span className="text-xs font-bold">Cambiar nombre</span>
                        <input
                          type="text"
                          value={newName}
                          onChange={(e) => setNewName(e.target.value)}
                          className="w-full rounded border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-100"
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleRename(image.id)}
                            className="flex-1 rounded bg-amber-600 py-1.5 text-xs font-bold text-white"
                          >
                            OK
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            className="flex-1 rounded border border-zinc-800 py-1.5 text-xs text-zinc-400"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TEXT TAB */}
          {activeTab === 'text' && (
            <div className="space-y-6">
              <p className="text-xs text-zinc-400">Archivos de texto cargados en el servidor.</p>
              <div className="space-y-3">
                {textItems.map(text => (
                  <div key={text.id} className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950 p-4">
                    <div>
                      <h4 className="font-bold text-sm text-zinc-100">{text.name}</h4>
                      <span className="font-mono text-[10px] text-zinc-500">ID: {text.id}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleDelete(text.id)}
                        className="rounded border border-zinc-800 p-2 text-red-400 hover:bg-zinc-900"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MAILBOX TAB */}
          {activeTab === 'mailbox' && (
            <div className="space-y-6">
              <p className="text-xs text-zinc-400">Mensajes del buzón y panel de respuestas (Server Actions).</p>
              <div className="space-y-4">
                {(data.mailbox || []).map(msg => (
                  <div key={msg.id} className="rounded-xl border border-zinc-800 bg-zinc-950 p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-sm text-amber-400">{msg.data.author || 'Anónimo'}</h4>
                      <span className="text-[10px] text-zinc-500">{new Date(msg.data.submittedAt).toLocaleString()}</span>
                    </div>
                    <p className="text-xs text-zinc-300 whitespace-pre-line">{msg.data.message}</p>
                    {msg.data.reply && (
                      <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 text-xs text-amber-200">
                        <strong>Respuesta:</strong> {msg.data.reply}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VOLUMES TAB */}
          {activeTab === 'volumes' && (
            <div className="space-y-6">
              <p className="text-xs text-zinc-400">Volúmenes de la novela.</p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {(data.volumes || []).map(vol => (
                  <div key={vol.id} className="rounded-xl border border-zinc-800 bg-zinc-950 p-5 space-y-2">
                    <span className="text-[10px] font-mono text-amber-500">Volumen {vol.data.number}</span>
                    <h3 className="font-bold text-base text-zinc-100">{vol.data.title}</h3>
                    <p className="text-xs text-zinc-400 line-clamp-2">{vol.data.summary}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* FRAGMENTS TAB */}
          {activeTab === 'fragments' && (
            <div className="space-y-6">
              <p className="text-xs text-zinc-400">Fragmentos coleccionables.</p>
              <div className="space-y-4">
                {(data.fragments || []).map(frag => (
                  <div key={frag.id} className="rounded-xl border border-zinc-800 bg-zinc-950 p-5 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-mono text-amber-500">Orden #{frag.orden}</span>
                      <h4 className="font-bold text-sm text-zinc-100">{frag.titulo || 'Fragmento sin título'}</h4>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}