import { useEffect, useState } from 'react';
import * as siteContentApi from '../../api/platformSiteContent.js';
import { ApiError } from '../../api/client.js';

const MIN_IMAGES_FOR_CAROUSEL = 5;
const MAX_IMAGES = 10;

export function SiteContentPage() {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [modeError, setModeError] = useState(null);
  const [modeSaving, setModeSaving] = useState(false);

  const [imageUploading, setImageUploading] = useState(false);
  const [imageUploadError, setImageUploadError] = useState(null);
  const [removingImage, setRemovingImage] = useState(null);

  const [videoUploading, setVideoUploading] = useState(false);
  const [videoUploadError, setVideoUploadError] = useState(null);
  const [removingVideo, setRemovingVideo] = useState(false);

  async function load() {
    setLoading(true);
    try {
      setContent(await siteContentApi.getHeroContent());
      setError(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load home page content.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSetMode(mode) {
    setModeSaving(true);
    setModeError(null);
    try {
      setContent(await siteContentApi.setHeroMediaType(mode));
    } catch (err) {
      setModeError(err instanceof ApiError ? err.message : 'Failed to switch mode.');
    } finally {
      setModeSaving(false);
    }
  }

  async function handleImageFile(e) {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow re-selecting the same file later
    if (!file) return;
    setImageUploading(true);
    setImageUploadError(null);
    try {
      setContent(await siteContentApi.uploadHeroImage(file));
    } catch (err) {
      setImageUploadError(err instanceof ApiError ? err.message : 'Failed to upload image.');
    } finally {
      setImageUploading(false);
    }
  }

  async function handleRemoveImage(url) {
    setRemovingImage(url);
    setImageUploadError(null);
    try {
      setContent(await siteContentApi.removeHeroImage(url));
    } catch (err) {
      setImageUploadError(err instanceof ApiError ? err.message : 'Failed to remove image.');
    } finally {
      setRemovingImage(null);
    }
  }

  async function handleVideoFile(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setVideoUploading(true);
    setVideoUploadError(null);
    try {
      setContent(await siteContentApi.uploadHeroVideo(file));
    } catch (err) {
      setVideoUploadError(err instanceof ApiError ? err.message : 'Failed to upload video.');
    } finally {
      setVideoUploading(false);
    }
  }

  async function handleRemoveVideo() {
    setRemovingVideo(true);
    setVideoUploadError(null);
    try {
      setContent(await siteContentApi.removeHeroVideo());
    } catch (err) {
      setVideoUploadError(err instanceof ApiError ? err.message : 'Failed to remove video.');
    } finally {
      setRemovingVideo(false);
    }
  }

  const imageCount = content?.heroImageUrls?.length || 0;
  const canUseImages = imageCount >= MIN_IMAGES_FOR_CAROUSEL;
  const canUseVideo = Boolean(content?.heroVideoUrl);

  return (
    <div>
      <div className="page-header">
        <h1>Home page content</h1>
      </div>
      <p className="muted" style={{ marginTop: -8, marginBottom: 20 }}>
        Controls what renders behind the headline on packstack.co.za's home page - either a
        looping, swiping carousel of at least {MIN_IMAGES_FOR_CAROUSEL} images, or a single short
        background video. Takes effect on the live site immediately.
      </p>

      {error && <p className="error-text">{error}</p>}

      {loading ? (
        <p className="muted">Loading…</p>
      ) : (
        <>
          <div className="card" style={{ marginBottom: 20 }}>
            <h2 style={{ marginTop: 0 }}>What's live right now</h2>
            <div style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
              <button
                type="button"
                className={`btn ${content.heroMediaType === 'images' ? 'btn-primary' : ''}`}
                onClick={() => handleSetMode('images')}
                disabled={modeSaving || content.heroMediaType === 'images' || !canUseImages}
                title={!canUseImages ? `Add at least ${MIN_IMAGES_FOR_CAROUSEL} images first` : undefined}
              >
                Image carousel
              </button>
              <button
                type="button"
                className={`btn ${content.heroMediaType === 'video' ? 'btn-primary' : ''}`}
                onClick={() => handleSetMode('video')}
                disabled={modeSaving || content.heroMediaType === 'video' || !canUseVideo}
                title={!canUseVideo ? 'Upload a video first' : undefined}
              >
                Background video
              </button>
            </div>
            <p className="muted" style={{ fontSize: 13, margin: 0 }}>
              Currently showing: <strong>{content.heroMediaType === 'video' ? 'background video' : 'image carousel'}</strong>
            </p>
            {modeError && <p className="error-text" style={{ fontSize: 13 }}>{modeError}</p>}
          </div>

          <div className="card" style={{ marginBottom: 20 }}>
            <h2 style={{ marginTop: 0 }}>
              Carousel images ({imageCount}/{MAX_IMAGES})
            </h2>
            <p className="muted" style={{ fontSize: 13, marginTop: -4, marginBottom: 12 }}>
              Shown full-bleed behind the headline, swiping left on a loop. Need at least{' '}
              {MIN_IMAGES_FOR_CAROUSEL} before you can switch to this mode above.
            </p>

            {imageCount > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
                {content.heroImageUrls.map((url) => (
                  <div key={url} style={{ position: 'relative' }}>
                    <img
                      src={url}
                      alt=""
                      style={{
                        width: 140,
                        height: 90,
                        objectFit: 'cover',
                        borderRadius: 8,
                        border: '1px solid var(--color-border)',
                      }}
                    />
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => handleRemoveImage(url)}
                      disabled={removingImage === url}
                      style={{
                        position: 'absolute',
                        top: 4,
                        right: 4,
                        padding: '2px 8px',
                        fontSize: 11,
                      }}
                    >
                      {removingImage === url ? '…' : 'Remove'}
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <input
                id="hero-image-file"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleImageFile}
                disabled={imageUploading || imageCount >= MAX_IMAGES}
                style={{ fontSize: 13 }}
              />
              {imageUploading && <span className="muted" style={{ fontSize: 13 }}>Uploading…</span>}
            </div>
            <p className="muted" style={{ fontSize: 12, marginTop: 4 }}>
              JPEG, PNG, WebP or GIF, up to 5MB each, up to {MAX_IMAGES} images.
            </p>
            {imageUploadError && <p className="error-text" style={{ fontSize: 13 }}>{imageUploadError}</p>}
          </div>

          <div className="card">
            <h2 style={{ marginTop: 0 }}>Background video</h2>
            <p className="muted" style={{ fontSize: 13, marginTop: -4, marginBottom: 12 }}>
              A single short clip that plays on loop, muted, behind the headline. Re-uploading
              replaces the current one.
            </p>

            {content.heroVideoUrl && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                <video
                  src={content.heroVideoUrl}
                  muted
                  style={{ width: 160, height: 90, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--color-border)', background: '#000' }}
                />
                <button type="button" className="btn btn-sm" onClick={handleRemoveVideo} disabled={removingVideo}>
                  {removingVideo ? 'Removing…' : 'Remove video'}
                </button>
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <input
                id="hero-video-file"
                type="file"
                accept="video/mp4,video/webm,video/quicktime"
                onChange={handleVideoFile}
                disabled={videoUploading}
                style={{ fontSize: 13 }}
              />
              {videoUploading && <span className="muted" style={{ fontSize: 13 }}>Uploading…</span>}
            </div>
            <p className="muted" style={{ fontSize: 12, marginTop: 4 }}>
              MP4, WebM or MOV, up to 50MB.
            </p>
            {videoUploadError && <p className="error-text" style={{ fontSize: 13 }}>{videoUploadError}</p>}
          </div>
        </>
      )}
    </div>
  );
}
