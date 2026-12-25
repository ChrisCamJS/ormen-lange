import { useState } from 'react';
import { useContent } from '../../context/ContentContext';
import { useToast } from '../../context/toastStore';
import { apiClient } from '../../services/api';

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '0 KB';
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${Math.round(bytes / 1024)} KB`;
}

export default function ContentTab() {
  const { content, setContent } = useContent();
  const { addToast } = useToast();
  const [draft, setDraft] = useState(() => structuredClone(content));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const maxBytes = content.uploadConfig?.maxBytes || 5 * 1024 * 1024;
  const maxMb = (maxBytes / (1024 * 1024)).toFixed(1).replace(/\.0$/, '');

  const updateField = (section, key, value) => {
    setDraft((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [key]: value,
      },
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        brand: draft.brand,
        seo: draft.seo,
        home: draft.home,
        about: draft.about,
        contact: draft.contact,
        images: draft.images,
      };
      const res = await apiClient.put('/admin/content', payload);
      setContent((prev) => ({ ...prev, ...res.content }));
      addToast('Site content saved and published!', 'success');
    } catch (err) {
      addToast(err.message || 'Could not save content.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    setUploading(true);
    let uploadedCount = 0;

    for (const file of files) {
      if (file.size > maxBytes) {
        addToast(`${file.name} exceeds the ${maxMb} MB limit and was skipped.`, 'warning');
        continue;
      }

      try {
        const fd = new FormData();
        fd.append('image', file);
        const res = await apiClient.post('/admin/images', fd);
        if (res?.image) {
          setDraft((prev) => ({ ...prev, images: res.images }));
          setContent((prev) => ({ ...prev, images: res.images }));
          uploadedCount++;
          addToast(
            `Optimized ${file.name} (${formatBytes(res.image.originalBytes)} → ${formatBytes(res.image.optimizedBytes)} WebP)`,
            'success'
          );
        }
      } catch (err) {
        addToast(`${file.name}: ${err.message}`, 'error');
      }
    }

    if (uploadedCount > 0) {
      addToast(`Uploaded ${uploadedCount} image${uploadedCount > 1 ? 's' : ''}.`, 'info');
    }
    setUploading(false);
  };

  const handleDeleteImage = async (id) => {
    try {
      const res = await apiClient.delete(`/admin/images/${id}`);
      setDraft((prev) => ({ ...prev, images: res.images }));
      setContent((prev) => ({ ...prev, images: res.images }));
      addToast('Image removed.', 'success');
    } catch (err) {
      addToast(err.message || 'Could not delete image.', 'error');
    }
  };

  const handleImageMetaChange = (id, key, value) => {
    setDraft((prev) => ({
      ...prev,
      images: (prev.images || []).map((img) =>
        img.id === id ? { ...img, [key]: value } : img
      ),
    }));
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-text-main">Content &amp; Optimized Media</h2>
          <p className="text-sm text-text-muted">
            Edit brand copy, SEO / Open Graph tags, and upload images (automatically resized &amp; converted to WebP).
          </p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary-hover disabled:opacity-60 cursor-pointer shrink-0"
        >
          {saving ? 'Saving…' : 'Save All Changes'}
        </button>
      </div>

      {/* Image Uploader & Gallery */}
      <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-text-main">Image Library</h3>
            <p className="text-xs text-text-muted">
              Supports multiple JPEG, PNG, WebP, or GIF images (max {maxMb} MB each). Automatically converted to WebP with thumbnails.
            </p>
          </div>
          <label className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary-hover transition-colors cursor-pointer shrink-0">
            {uploading ? 'Optimizing…' : 'Upload Images'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              multiple
              disabled={uploading}
              onChange={handleUpload}
              className="sr-only"
            />
          </label>
        </div>

        {(draft.images || []).length === 0 ? (
          <p className="text-sm text-text-muted py-6 text-center rounded-xl border border-dashed border-border">
            No images uploaded yet. Upload one or more images above to populate the Home showcase gallery.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {draft.images.map((img) => {
              const isHero = draft.home.heroImage === img.url;
              return (
                <article
                  key={img.id}
                  className="rounded-xl border border-border bg-body overflow-hidden flex flex-col"
                >
                  <div className="aspect-[16/10] bg-surface-alt overflow-hidden">
                    <img
                      src={img.thumbUrl || img.url}
                      alt={img.alt || ''}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-3 space-y-2 flex-1 flex flex-col">
                    <p className="text-[11px] font-mono text-text-muted">
                      {img.width}×{img.height} · {formatBytes(img.optimizedBytes)} WebP
                      {img.savedPercent > 0 ? ` (−${img.savedPercent}%)` : ''}
                    </p>
                    <input
                      type="text"
                      value={img.alt || ''}
                      onChange={(e) => handleImageMetaChange(img.id, 'alt', e.target.value)}
                      placeholder="Alt text"
                      className="w-full rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs text-text-main"
                    />
                    <input
                      type="text"
                      value={img.caption || ''}
                      onChange={(e) => handleImageMetaChange(img.id, 'caption', e.target.value)}
                      placeholder="Optional caption"
                      className="w-full rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs text-text-main"
                    />
                    <div className="pt-1 mt-auto flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => updateField('home', 'heroImage', isHero ? '' : img.url)}
                        className={`text-xs font-semibold cursor-pointer ${
                          isHero ? 'text-emerald-500' : 'text-primary hover:underline'
                        }`}
                      >
                        {isHero ? '✓ Hero Image' : 'Set as Hero'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteImage(img.id)}
                        className="text-xs font-semibold text-rose-500 hover:underline cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Brand & Contact Info */}
      <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm space-y-4">
        <h3 className="text-base font-semibold text-text-main">Brand &amp; Contact Details</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            ['name', 'Brand Name'],
            ['tagline', 'Tagline'],
            ['email', 'Email'],
            ['phone', 'Phone'],
            ['location', 'Location'],
            ['hours', 'Business Hours'],
            ['footerCredit', 'Footer Credit'],
          ].map(([key, label]) => (
            <label key={key} className="block">
              <span className="block text-xs font-medium text-text-muted mb-1">{label}</span>
              <input
                type="text"
                value={draft.brand[key] || ''}
                onChange={(e) => updateField('brand', key, e.target.value)}
                className="w-full rounded-xl border border-border bg-body px-3 py-2 text-sm text-text-main"
              />
            </label>
          ))}
        </div>
      </section>

      {/* SEO & Open Graph */}
      <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm space-y-4">
        <h3 className="text-base font-semibold text-text-main">SEO &amp; Open Graph Defaults</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            ['siteUrl', 'Site URL'],
            ['defaultTitle', 'Default Meta Title'],
            ['ogImage', 'OG Social Preview Image URL'],
            ['twitterHandle', 'Twitter / X Handle'],
            ['keywords', 'Keywords (comma-separated)'],
          ].map(([key, label]) => (
            <label key={key} className="block">
              <span className="block text-xs font-medium text-text-muted mb-1">{label}</span>
              <input
                type="text"
                value={draft.seo[key] || ''}
                onChange={(e) => updateField('seo', key, e.target.value)}
                className="w-full rounded-xl border border-border bg-body px-3 py-2 text-sm text-text-main"
              />
            </label>
          ))}
          <label className="block sm:col-span-2">
            <span className="block text-xs font-medium text-text-muted mb-1">Default Meta Description</span>
            <textarea
              rows={2}
              value={draft.seo.defaultDescription || ''}
              onChange={(e) => updateField('seo', 'defaultDescription', e.target.value)}
              className="w-full rounded-xl border border-border bg-body px-3 py-2 text-sm text-text-main"
            />
          </label>
        </div>
      </section>

      {/* Home Page Copy */}
      <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm space-y-4">
        <h3 className="text-base font-semibold text-text-main">Home Page Copy</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            ['badge', 'Hero Badge'],
            ['primaryCta', 'Primary CTA Button'],
            ['secondaryCta', 'Secondary CTA Button'],
            ['ctaButton', 'Bottom CTA Button'],
          ].map(([key, label]) => (
            <label key={key} className="block">
              <span className="block text-xs font-medium text-text-muted mb-1">{label}</span>
              <input
                type="text"
                value={draft.home[key] || ''}
                onChange={(e) => updateField('home', key, e.target.value)}
                className="w-full rounded-xl border border-border bg-body px-3 py-2 text-sm text-text-main"
              />
            </label>
          ))}
          <label className="block sm:col-span-2">
            <span className="block text-xs font-medium text-text-muted mb-1">Hero Headline</span>
            <input
              type="text"
              value={draft.home.heroTitle || ''}
              onChange={(e) => updateField('home', 'heroTitle', e.target.value)}
              className="w-full rounded-xl border border-border bg-body px-3 py-2 text-sm text-text-main"
            />
          </label>
          <label className="block sm:col-span-2">
            <span className="block text-xs font-medium text-text-muted mb-1">Hero Subtitle</span>
            <textarea
              rows={2}
              value={draft.home.heroSubtitle || ''}
              onChange={(e) => updateField('home', 'heroSubtitle', e.target.value)}
              className="w-full rounded-xl border border-border bg-body px-3 py-2 text-sm text-text-main"
            />
          </label>
        </div>
      </section>

      {/* About & Contact Copy */}
      <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm space-y-4">
        <h3 className="text-base font-semibold text-text-main">About &amp; Contact Copy</h3>
        <div className="space-y-4">
          <label className="block">
            <span className="block text-xs font-medium text-text-muted mb-1">About Headline</span>
            <input
              type="text"
              value={draft.about.heroTitle || ''}
              onChange={(e) => updateField('about', 'heroTitle', e.target.value)}
              className="w-full rounded-xl border border-border bg-body px-3 py-2 text-sm text-text-main"
            />
          </label>
          <label className="block">
            <span className="block text-xs font-medium text-text-muted mb-1">About Mission</span>
            <textarea
              rows={3}
              value={draft.about.missionBody || ''}
              onChange={(e) => updateField('about', 'missionBody', e.target.value)}
              className="w-full rounded-xl border border-border bg-body px-3 py-2 text-sm text-text-main"
            />
          </label>
          <label className="block">
            <span className="block text-xs font-medium text-text-muted mb-1">Contact Headline</span>
            <input
              type="text"
              value={draft.contact.heroTitle || ''}
              onChange={(e) => updateField('contact', 'heroTitle', e.target.value)}
              className="w-full rounded-xl border border-border bg-body px-3 py-2 text-sm text-text-main"
            />
          </label>
        </div>
      </section>
    </div>
  );
}
