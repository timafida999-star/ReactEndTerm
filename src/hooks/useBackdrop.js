import { useEffect } from 'react';
import { imageService } from '../services/imageService';

export const BACKDROP_TITLE = 'Automobile repair shop';

export const useBackdrop = (title = BACKDROP_TITLE) => {
  useEffect(() => {
    let active = true;
    imageService
      .getPhoto(title)
      .then((photo) => {
        if (!active || !photo?.src) return;
        const image = new Image();
        image.onload = () => {
          if (!active) return;
          document.documentElement.style.setProperty('--backdrop', `url("${photo.src}")`);
          document.documentElement.classList.add('has-backdrop');
        };
        image.referrerPolicy = 'no-referrer';
        image.src = photo.src;
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, [title]);
};
