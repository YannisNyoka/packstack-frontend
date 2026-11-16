import { platformFetch, platformUpload } from './platformClient.js';

export function getHeroContent() {
  return platformFetch('/site-content');
}

export function setHeroMediaType(heroMediaType) {
  return platformFetch('/site-content/hero-media-type', { method: 'PATCH', body: { heroMediaType } });
}

export function uploadHeroImage(file) {
  const formData = new FormData();
  formData.append('image', file);
  return platformUpload('/site-content/hero-images', formData);
}

export function removeHeroImage(url) {
  return platformFetch('/site-content/hero-images', { method: 'DELETE', body: { url } });
}

export function uploadHeroVideo(file) {
  const formData = new FormData();
  formData.append('video', file);
  return platformUpload('/site-content/hero-video', formData);
}

export function removeHeroVideo() {
  return platformFetch('/site-content/hero-video', { method: 'DELETE' });
}
