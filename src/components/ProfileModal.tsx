import React, { useRef, useState } from 'react';
import { Download, Plus, Trash2, Upload, User, X } from 'lucide-react';
import { TranslationBundle } from '../i18n/translations';
import { AppStoragePayload } from '../types/study';
import { exportStorageToJson, parseImportedStorageJson } from '../utils/storage';

interface ProfileModalProps {
  t: TranslationBundle;
  isOpen: boolean;
  storage: AppStoragePayload;
  onClose: () => void;
  onCreateProfile: (name: string) => void;
  onSwitchProfile: (profileId: string) => void;
  onDeleteProfile: (profileId: string) => void;
  onImportPayload: (payload: AppStoragePayload) => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  t,
  isOpen,
  storage,
  onClose,
  onCreateProfile,
  onSwitchProfile,
  onDeleteProfile,
  onImportPayload,
}) => {
  const [newName, setNewName] = useState('');
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    onCreateProfile(trimmed);
    setNewName('');
  };

  const handleExport = () => {
    const json = exportStorageToJson(storage);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `learncue-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (file: File) => {
    setStatusMsg(null);
    try {
      const text = await file.text();
      const parsed = parseImportedStorageJson(text);
      onImportPayload(parsed);
      setStatusMsg({ type: 'ok', text: t.profiles.importSuccess });
    } catch {
      setStatusMsg({ type: 'err', text: t.profiles.importError });
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <h2 id="profile-modal-title" className="font-display text-lg font-bold text-slate-900">
            {t.profiles.modalTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.profiles.closeBtn}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Profile List */}
        <div className="mt-4 space-y-2.5 max-h-60 overflow-y-auto">
          {storage.profiles.map((p) => {
            const isActive = p.id === storage.activeProfileId;
            return (
              <div
                key={p.id}
                className={`flex items-center justify-between gap-3 rounded-lg border p-3 ${
                  isActive ? 'border-indigo-600 bg-indigo-50/50' : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <User className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-slate-900">{p.name}</div>
                    <div className="text-xs text-slate-500 tabular-nums">
                      {p.xp} {t.gamification.xp} · {p.streakDays}
                      {t.gamification.days} · {p.courses.length} courses
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {isActive ? (
                    <span className="text-xs font-semibold text-indigo-700">
                      {t.profiles.activeProfile}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSwitchProfile(p.id)}
                      className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-indigo-600 hover:text-indigo-700"
                    >
                      {t.profiles.switchBtn}
                    </button>
                  )}
                  {storage.profiles.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onDeleteProfile(p.id)}
                      aria-label={`${t.profiles.deleteBtn} ${p.name}`}
                      className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Create New Profile */}
        <form onSubmit={handleCreate} className="mt-4 flex gap-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder={t.profiles.createProfilePlaceholder}
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.profiles.createBtn}</span>
          </button>
        </form>

        {/* Export / Import JSON */}
        <div className="mt-5 border-t border-slate-200 pt-4">
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 whitespace-nowrap"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{t.profiles.exportJson}</span>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleImportFile(f);
              }}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>{t.profiles.importJson}</span>
            </button>
          </div>
          {statusMsg && (
            <p
              className={`mt-2.5 text-xs font-medium ${
                statusMsg.type === 'ok' ? 'text-emerald-700' : 'text-rose-700'
              }`}
            >
              {statusMsg.text}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
