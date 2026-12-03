import { useEffect, useState } from 'react';
import { imageService } from '../services/imageService';

export const useCarPhoto = (title) => {
  const [photo, setPhoto] = useState(() => imageService.getCached(title));
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setFailed(false);
    setPhoto(imageService.getCached(title));
    imageService
      .getPhoto(title)
      .then((result) => {
        if (active) setPhoto(result);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [title]);

  return { src: failed ? null : photo?.src || null, page: photo?.page || null, loading: !photo && !failed && Boolean(title), markBroken: () => setFailed(true) };
};
