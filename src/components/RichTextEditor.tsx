import React, { useEffect, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Eye,
  Heading1,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Minus,
  Pilcrow,
  Quote,
  Redo2,
  RemoveFormatting,
  Strikethrough,
  Underline,
  Undo2,
  Upload,
  Video,
  X,
} from 'lucide-react';
import { compressImageFile } from '../lib/imageUpload';
import {
  buildYouTubeEmbedUrl,
  extractYouTubeId,
  isSafeImageUrl,
  isSafeLinkUrl,
  looksLikeHtml,
  sanitizeRichHtml,
} from '../lib/richContent';
import { SafeRichContent } from './SafeRichContent';

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  maxLength?: number;
  placeholder?: string;
  uploadFolder?: 'products' | 'articles' | 'settings' | 'categories';
  getAuthToken?: () => Promise<string | null>;
}

type InsertPanel = 'none' | 'image' | 'youtube' | 'link';

export const RichTextEditor: React.FC<RichTextEditorProps> = ({
  value,
  onChange,
  maxLength = 15000,
  placeholder = 'Tulis deskripsi produk lengkap dengan heading, gambar, dan video YouTube...',
  uploadFolder = 'products',
  getAuthToken,
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const isInternalUpdate = useRef(false);

  const [mode, setMode] = useState<'edit' | 'preview'>('edit');
  const [panel, setPanel] = useState<InsertPanel>('none');
  const [imageUrl, setImageUrl] = useState('');
  const [imageAlt, setImageAlt] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkText, setLinkText] = useState('');
  const [panelError, setPanelError] = useState('');
  const [uploadingImg, setUploadingImg] = useState(false);

  // Sync external value changes into contentEditable only when not originating internally
  useEffect(() => {
    const el = editorRef.current;
    if (!el || mode !== 'edit') return;
    if (isInternalUpdate.current) {
      isInternalUpdate.current = false;
      return;
    }
    const normalized = value
      ? looksLikeHtml(value)
        ? sanitizeRichHtml(value)
        : `<p>${value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n+/g, '</p><p>')}</p>`
      : '';
    if (el.innerHTML !== normalized) {
      el.innerHTML = normalized;
    }
  }, [value, mode]);

  const emitChange = () => {
    const el = editorRef.current;
    if (!el) return;
    const clean = sanitizeRichHtml(el.innerHTML);
    isInternalUpdate.current = true;
    onChange(clean.slice(0, maxLength));
  };

  const saveSelection = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && editorRef.current?.contains(sel.anchorNode)) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
    }
  };

  const restoreSelection = () => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    const sel = window.getSelection();
    if (sel && savedRangeRef.current) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
    }
  };

  const exec = (command: string, arg?: string) => {
    if (mode !== 'edit') return;
    editorRef.current?.focus();
    document.execCommand(command, false, arg);
    emitChange();
  };

  const insertHtmlAtCursor = (html: string) => {
    restoreSelection();
    const clean = sanitizeRichHtml(html);
    if (!clean) return;
    document.execCommand('insertHTML', false, clean);
    emitChange();
  };

  const openPanel = (next: InsertPanel) => {
    saveSelection();
    setPanelError('');
    setPanel((prev) => (prev === next ? 'none' : next));
  };

  const handleInsertImageUrl = () => {
    setPanelError('');
    const trimmed = imageUrl.trim();
    if (!isSafeImageUrl(trimmed)) {
      setPanelError('Masukkan URL gambar https:// yang valid (atau unggah file JPG/PNG/WebP).');
      return;
    }
    const safeAlt = (imageAlt.trim() || 'Foto produk').replace(/"/g, '&quot;');
    insertHtmlAtCursor(`<p><img src="${trimmed}" alt="${safeAlt}" /></p><p><br /></p>`);
    setImageUrl('');
    setImageAlt('');
    setPanel('none');
  };

  const handleImageFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPanelError('');
    setUploadingImg(true);
    try {
      // Try uploading to Cloudflare R2 first when running on Cloudflare Worker
      let uploadedUrl: string | null = null;
      if (getAuthToken) {
        const token = await getAuthToken();
        if (token) {
          const form = new FormData();
          form.append('folder', uploadFolder);
          form.append('file', file);
          const res = await fetch('/api/media/upload', {
            method: 'POST',
            headers: { Authorization: `Bearer ${token}` },
            body: form,
          });
          if (res.ok) {
            const ct = res.headers.get('content-type') || '';
            if (ct.includes('application/json')) {
              const data = (await res.json()) as { url?: string };
              if (data.url && isSafeImageUrl(data.url)) {
                uploadedUrl = data.url;
              }
            }
          }
        }
      }

      // Fallback: compressed inline WebP data URL (great for AI Studio Firestore preview)
      if (!uploadedUrl) {
        uploadedUrl = await compressImageFile(file, {
          maxWidth: 680,
          maxHeight: 680,
          mimeType: 'image/webp',
          quality: 0.72,
          maxLength: 9000,
        });
      }

      const safeAlt = (imageAlt.trim() || file.name.replace(/\.[^.]+$/, '') || 'Foto produk').replace(
        /"/g,
        '&quot;'
      );
      insertHtmlAtCursor(`<p><img src="${uploadedUrl}" alt="${safeAlt}" /></p><p><br /></p>`);
      setImageAlt('');
      setPanel('none');
    } catch (err) {
      setPanelError(
        err instanceof Error
          ? err.message
          : 'Gagal memproses gambar. Coba gambar lebih kecil atau gunakan URL gambar dari menu R2 Media.'
      );
    } finally {
      setUploadingImg(false);
      e.target.value = '';
    }
  };

  const handleInsertYouTube = () => {
    setPanelError('');
    const videoId = extractYouTubeId(youtubeUrl);
    if (!videoId) {
      setPanelError(
        'Link YouTube tidak dikenali. Gunakan link youtube.com/watch?v=..., youtu.be/..., atau Shorts.'
      );
      return;
    }
    const embedUrl = buildYouTubeEmbedUrl(videoId);
    insertHtmlAtCursor(
      `<div data-youtube-embed="true"><iframe src="${embedUrl}" title="Video YouTube" allowfullscreen></iframe></div><p><br /></p>`
    );
    setYoutubeUrl('');
    setPanel('none');
  };

  const handleInsertLink = () => {
    setPanelError('');
    const trimmed = linkUrl.trim();
    if (!isSafeLinkUrl(trimmed)) {
      setPanelError('URL tautan harus diawali https://, http://, atau /.');
      return;
    }
    const label = (linkText.trim() || trimmed).replace(/</g, '&lt;').replace(/>/g, '&gt;');
    insertHtmlAtCursor(
      `<a href="${trimmed}" target="_blank" rel="noopener noreferrer">${label}</a>`
    );
    setLinkUrl('');
    setLinkText('');
    setPanel('none');
  };

  const toolBtn =
    'w-8 h-8 inline-flex items-center justify-center rounded-md text-slate-700 hover:bg-slate-200/80 hover:text-slate-900 transition-colors disabled:opacity-40';

  const charCount = value.length;
  const nearLimit = charCount > maxLength * 0.9;

  return (
    <div className="border border-slate-300 rounded-xl bg-white overflow-hidden focus-within:border-blue-700 focus-within:ring-1 focus-within:ring-blue-700/20">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 p-2 bg-slate-50 border-b border-slate-200">
        {/* Headings & Paragraph */}
        <div className="flex items-center gap-0.5 pr-1.5 mr-1 border-r border-slate-200">
          <button
            type="button"
            title="Paragraf normal"
            onClick={() => exec('formatBlock', 'P')}
            disabled={mode !== 'edit'}
            className={toolBtn}
          >
            <Pilcrow className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="Heading 1 (H1)"
            onClick={() => exec('formatBlock', 'H1')}
            disabled={mode !== 'edit'}
            className={toolBtn}
          >
            <Heading1 className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Heading 2 (H2)"
            onClick={() => exec('formatBlock', 'H2')}
            disabled={mode !== 'edit'}
            className={toolBtn}
          >
            <Heading2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Heading 3 (H3)"
            onClick={() => exec('formatBlock', 'H3')}
            disabled={mode !== 'edit'}
            className={toolBtn}
          >
            <Heading3 className="w-4 h-4" />
          </button>
        </div>

        {/* Inline Formatting */}
        <div className="flex items-center gap-0.5 pr-1.5 mr-1 border-r border-slate-200">
          <button type="button" title="Tebal (Bold)" onClick={() => exec('bold')} disabled={mode !== 'edit'} className={toolBtn}>
            <Bold className="w-3.5 h-3.5" />
          </button>
          <button type="button" title="Miring (Italic)" onClick={() => exec('italic')} disabled={mode !== 'edit'} className={toolBtn}>
            <Italic className="w-3.5 h-3.5" />
          </button>
          <button type="button" title="Garis bawah (Underline)" onClick={() => exec('underline')} disabled={mode !== 'edit'} className={toolBtn}>
            <Underline className="w-3.5 h-3.5" />
          </button>
          <button type="button" title="Coret (Strikethrough)" onClick={() => exec('strikeThrough')} disabled={mode !== 'edit'} className={toolBtn}>
            <Strikethrough className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Alignment */}
        <div className="flex items-center gap-0.5 pr-1.5 mr-1 border-r border-slate-200">
          <button type="button" title="Rata kiri" onClick={() => exec('justifyLeft')} disabled={mode !== 'edit'} className={toolBtn}>
            <AlignLeft className="w-3.5 h-3.5" />
          </button>
          <button type="button" title="Rata tengah" onClick={() => exec('justifyCenter')} disabled={mode !== 'edit'} className={toolBtn}>
            <AlignCenter className="w-3.5 h-3.5" />
          </button>
          <button type="button" title="Rata kanan" onClick={() => exec('justifyRight')} disabled={mode !== 'edit'} className={toolBtn}>
            <AlignRight className="w-3.5 h-3.5" />
          </button>
          <button type="button" title="Rata kiri-kanan (Justify)" onClick={() => exec('justifyFull')} disabled={mode !== 'edit'} className={toolBtn}>
            <AlignJustify className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Lists, Quote, HR */}
        <div className="flex items-center gap-0.5 pr-1.5 mr-1 border-r border-slate-200">
          <button type="button" title="Daftar poin" onClick={() => exec('insertUnorderedList')} disabled={mode !== 'edit'} className={toolBtn}>
            <List className="w-3.5 h-3.5" />
          </button>
          <button type="button" title="Daftar bernomor" onClick={() => exec('insertOrderedList')} disabled={mode !== 'edit'} className={toolBtn}>
            <ListOrdered className="w-3.5 h-3.5" />
          </button>
          <button type="button" title="Kutipan" onClick={() => exec('formatBlock', 'BLOCKQUOTE')} disabled={mode !== 'edit'} className={toolBtn}>
            <Quote className="w-3.5 h-3.5" />
          </button>
          <button type="button" title="Garis pemisah" onClick={() => exec('insertHorizontalRule')} disabled={mode !== 'edit'} className={toolBtn}>
            <Minus className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Media & Link */}
        <div className="flex items-center gap-0.5 pr-1.5 mr-1 border-r border-slate-200">
          <button
            type="button"
            title="Sisipkan Tautan"
            onClick={() => openPanel('link')}
            disabled={mode !== 'edit'}
            className={`${toolBtn} ${panel === 'link' ? 'bg-blue-100 text-blue-800' : ''}`}
          >
            <Link2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="Upload / Sisipkan Gambar"
            onClick={() => openPanel('image')}
            disabled={mode !== 'edit'}
            className={`${toolBtn} ${panel === 'image' ? 'bg-blue-100 text-blue-800' : ''}`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="Sisipkan Video YouTube"
            onClick={() => openPanel('youtube')}
            disabled={mode !== 'edit'}
            className={`${toolBtn} ${panel === 'youtube' ? 'bg-blue-100 text-blue-800' : ''}`}
          >
            <Video className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Undo/Redo/Clear */}
        <div className="flex items-center gap-0.5 mr-auto">
          <button type="button" title="Urungkan (Undo)" onClick={() => exec('undo')} disabled={mode !== 'edit'} className={toolBtn}>
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button type="button" title="Ulangi (Redo)" onClick={() => exec('redo')} disabled={mode !== 'edit'} className={toolBtn}>
            <Redo2 className="w-3.5 h-3.5" />
          </button>
          <button type="button" title="Hapus format teks" onClick={() => exec('removeFormat')} disabled={mode !== 'edit'} className={toolBtn}>
            <RemoveFormatting className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Preview Toggle */}
        <button
          type="button"
          onClick={() => {
            setPanel('none');
            setMode((prev) => (prev === 'edit' ? 'preview' : 'edit'));
          }}
          className={`h-8 px-2.5 inline-flex items-center gap-1.5 rounded-md text-[11px] font-semibold border transition-colors whitespace-nowrap ${
            mode === 'preview'
              ? 'bg-blue-700 text-white border-blue-700'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          {mode === 'preview' ? 'Kembali Edit' : 'Pratinjau'}
        </button>
      </div>

      {/* Inline Insert Panels */}
      {panel !== 'none' && mode === 'edit' && (
        <div className="p-3 bg-blue-50/70 border-b border-blue-200 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-900">
              {panel === 'image' && 'Sisipkan / Unggah Gambar'}
              {panel === 'youtube' && 'Sisipkan Video YouTube'}
              {panel === 'link' && 'Sisipkan Tautan (Link)'}
            </span>
            <button
              type="button"
              onClick={() => setPanel('none')}
              className="text-slate-500 hover:text-slate-900"
              aria-label="Tutup panel sisip"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {panel === 'image' && (
            <div className="space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="Tempel URL gambar (https://... atau /api/media/...)"
                  className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs"
                />
                <input
                  type="text"
                  value={imageAlt}
                  onChange={(e) => setImageAlt(e.target.value)}
                  placeholder="Teks alt gambar (opsional)"
                  className="h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleInsertImageUrl}
                  className="h-8 px-3 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold"
                >
                  Sisipkan URL
                </button>
                <button
                  type="button"
                  disabled={uploadingImg}
                  onClick={() => fileInputRef.current?.click()}
                  className="h-8 px-3 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  {uploadingImg ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  Unggah dari Perangkat
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageFileUpload}
                  className="hidden"
                />
                <span className="text-[11px] text-slate-600">
                  Saat live di Cloudflare, file otomatis masuk ke R2 <strong>nusacart-media</strong>.
                </span>
              </div>
            </div>
          )}

          {panel === 'youtube' && (
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="url"
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=... atau https://youtu.be/..."
                className="flex-1 h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs"
              />
              <button
                type="button"
                onClick={handleInsertYouTube}
                className="h-9 px-4 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold whitespace-nowrap"
              >
                Sisipkan Video
              </button>
            </div>
          )}

          {panel === 'link' && (
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={linkText}
                onChange={(e) => setLinkText(e.target.value)}
                placeholder="Teks tautan (misal: Lihat Panduan)"
                className="sm:w-1/3 h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs"
              />
              <input
                type="url"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://... atau /katalog"
                className="flex-1 h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs"
              />
              <button
                type="button"
                onClick={handleInsertLink}
                className="h-9 px-4 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold whitespace-nowrap"
              >
                Terapkan
              </button>
            </div>
          )}

          {panelError && (
            <p className="text-[11px] font-medium text-red-700">{panelError}</p>
          )}
        </div>
      )}

      {/* Editor Surface / Preview Surface */}
      {mode === 'edit' ? (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={emitChange}
          onBlur={saveSelection}
          data-placeholder={placeholder}
          className="min-h-[220px] max-h-[460px] overflow-y-auto p-4 text-sm text-slate-800 leading-relaxed focus:outline-none [&_h1]:font-display [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:my-3 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-bold [&_h2]:my-2.5 [&_h3]:font-display [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:my-2 [&_p]:my-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-2 [&_blockquote]:border-l-4 [&_blockquote]:border-blue-600 [&_blockquote]:pl-3 [&_blockquote]:italic [&_blockquote]:text-slate-600 [&_blockquote]:my-2.5 [&_img]:max-w-full [&_img]:rounded-lg [&_img]:border [&_img]:border-slate-200 [&_img]:my-3 [&_a]:text-blue-700 [&_a]:underline [&_div[data-youtube-embed]]:aspect-video [&_div[data-youtube-embed]]:bg-slate-900 [&_div[data-youtube-embed]]:rounded-lg [&_div[data-youtube-embed]]:overflow-hidden [&_div[data-youtube-embed]]:my-3 [&_iframe]:w-full [&_iframe]:h-full [&_iframe]:border-0 [&_hr]:my-4 [&_hr]:border-slate-200 empty:before:content-[attr(data-placeholder)] empty:before:text-slate-400"
        />
      ) : (
        <div className="min-h-[220px] max-h-[460px] overflow-y-auto p-4 bg-white">
          {value.trim() ? (
            <SafeRichContent content={value} />
          ) : (
            <p className="text-xs text-slate-400 italic">Belum ada deskripsi untuk dipratinjau.</p>
          )}
        </div>
      )}

      {/* Footer Counter */}
      <div className="px-3 py-1.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
        <span>Mendukung H1–H3, format teks, perataan, gambar &amp; embed YouTube.</span>
        <span className={`font-mono tabular-nums ${nearLimit ? 'text-amber-700 font-semibold' : ''}`}>
          {charCount.toLocaleString('id-ID')} / {maxLength.toLocaleString('id-ID')}
        </span>
      </div>
    </div>
  );
};
