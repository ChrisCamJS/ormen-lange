import { useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useContent } from '../../context/ContentContext';
import { useToast } from '../../context/toastStore';
import { apiClient } from '../../services/api';

const COLOR_FIELDS = [
  { key: 'primary', label: 'Primary Brand' },
  { key: 'primaryHover', label: 'Primary Hover' },
  { key: 'accent', label: 'Accent Highlight' },
  { key: 'bg', label: 'Page Background' },
  { key: 'surface', label: 'Card / Surface' },
  { key: 'surfaceAlt', label: 'Alt Surface' },
  { key: 'text', label: 'Main Text' },
  { key: 'textMuted', label: 'Muted Text' },
  { key: 'border', label: 'Border Color' },
];

export default function ThemeTab() {
  const { customTheme, updateCustomTheme, defaultTheme, mode, setMode } = useTheme();
  const { setContent } = useContent();
  const { addToast } = useToast();
  const [draft, setDraft] = useState(() => structuredClone(customTheme));
  const [saving, setSaving] = useState(false);

  const handleColorChange = (targetMode, key, value) => {
    const next = {
      ...draft,
      [targetMode]: {
        ...draft[targetMode],
        [key]: value,
      },
    };
    setDraft(next);
    // Live preview immediately
    if (/^#[0-9a-fA-F]{6}$/.test(value)) {
      updateCustomTheme(next);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await apiClient.put('/admin/theme', draft);
      updateCustomTheme(res.theme);
      setContent((prev) => ({ ...prev, theme: res.theme }));
      addToast('Color scheme saved and published!', 'success');
    } catch (err) {
      addToast(err.message || 'Could not save color scheme.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    const fresh = structuredClone(defaultTheme);
    setDraft(fresh);
    updateCustomTheme(fresh);
    addToast('Reset preview to defaults. Click Save to publish.', 'info');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-text-main">Color Scheme Customizer</h2>
          <p className="text-sm text-text-muted">
            Pick brand colors for both light and dark modes. Changes preview live right away.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode(mode === 'dark' ? 'light' : 'dark')}
            className="px-3.5 py-2 rounded-xl border border-border bg-surface text-xs font-semibold text-text-main hover:border-primary cursor-pointer"
          >
            Previewing: {mode === 'dark' ? 'Dark' : 'Light'} Mode
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="px-3.5 py-2 rounded-xl border border-border bg-surface text-xs font-semibold text-text-muted hover:text-text-main cursor-pointer"
          >
            Reset Defaults
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="px-5 py-2 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary-hover disabled:opacity-60 cursor-pointer"
          >
            {saving ? 'Saving…' : 'Save Color Scheme'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {['light', 'dark'].map((targetMode) => (
          <section
            key={targetMode}
            className="rounded-2xl border border-border bg-surface p-6 shadow-sm"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-text-main capitalize">
                {targetMode} Mode Palette
              </h3>
              <button
                type="button"
                onClick={() => setMode(targetMode)}
                className="text-xs font-medium text-primary hover:underline cursor-pointer"
              >
                Switch Preview
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {COLOR_FIELDS.map(({ key, label }) => {
                const value = draft[targetMode]?.[key] || '#000000';
                return (
                  <label
                    key={key}
                    className="flex items-center gap-3 rounded-xl border border-border bg-body p-2.5"
                  >
                    <input
                      type="color"
                      value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : '#000000'}
                      onChange={(e) => handleColorChange(targetMode, key, e.target.value)}
                      className="h-9 w-9 shrink-0 rounded-lg border-0 cursor-pointer bg-transparent"
                    />
                    <div className="min-w-0 flex-1">
                      <span className="block text-xs font-medium text-text-main">{label}</span>
                      <input
                        type="text"
                        value={value}
                        onChange={(e) => handleColorChange(targetMode, key, e.target.value)}
                        className="mt-0.5 w-full bg-transparent text-xs font-mono text-text-muted focus:outline-none"
                      />
                    </div>
                  </label>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
