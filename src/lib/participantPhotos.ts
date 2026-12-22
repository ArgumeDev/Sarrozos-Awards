
import { supabase } from './supabase';

export const getParticipantPhoto = (filename: string | null | undefined) => {
  if (!filename) return '/default-avatar.png';

  const { data } = supabase.storage
    .from('participantes')
    .getPublicUrl(filename);

  return data.publicUrl;
};

export const preloadParticipantPhotos = async () => {
  const { data, error } = await supabase
    .schema('sarrozos')
    .from('participantes')
    .select('foto')
    .eq('activo', true);

  if (error) {
    console.error('Error obteniendo fotos para precarga:', error);
    return;
  }

  const photos = (data ?? [])
    .map((participant) => getParticipantPhoto(participant.foto))
    .filter((url) => url !== '/default-avatar.png');

  await Promise.all(
    photos.map((url) => {
      return new Promise<void>((resolve) => {
        const img = new Image();

        img.onload = () => resolve();
        img.onerror = () => resolve();

        img.src = url;

        if (img.complete) {
          resolve();
        }
      });
    })
  );

  console.log('Precarga de fotografías finalizada.');
};
