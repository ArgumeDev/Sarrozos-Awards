
import { useEffect, useRef, useState } from 'react';
import { supabase } from '../../lib/supabase';
import './ClipSubmission.css';

interface ClipSubmissionProps {
  onSuccess: () => void;
}

const MAX_DURATION = 120;
const MAX_SIZE = 50 * 1024 * 1024;
const ClipSubmission = ({ onSuccess }: ClipSubmissionProps) => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [duration, setDuration] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [progressMessage, setProgressMessage] = useState('');

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleFile = (selected: File | undefined) => {
    if (!selected) return;

    setError('');
    setProgressMessage('');
    setFile(null);
    setDuration(null);

    if (preview) {
      URL.revokeObjectURL(preview);
      setPreview('');
    }

    if (
      selected.type !== 'video/mp4' &&
      !selected.name.toLowerCase().endsWith('.mp4')
    ) {
      setError('Solo se permiten videos en formato MP4.');
      return;
    }

    if (selected.size > MAX_SIZE) {
      setError('El video no puede superar los 100 MB.');
      return;
    }

    const objectUrl = URL.createObjectURL(selected);
    const video = document.createElement('video');

    video.preload = 'metadata';

    video.onloadedmetadata = () => {
      URL.revokeObjectURL(video.src);

      if (!Number.isFinite(video.duration) || video.duration <= 0) {
        URL.revokeObjectURL(objectUrl);
        setError('No se pudo comprobar la duración del video.');
        return;
      }

      if (video.duration > MAX_DURATION) {
        URL.revokeObjectURL(objectUrl);
        setError('Tu video supera los 120 segundos permitidos.');
        return;
      }

      setFile(selected);
      setPreview(objectUrl);
      setDuration(video.duration);
    };

    video.onerror = () => {
      URL.revokeObjectURL(video.src);
      URL.revokeObjectURL(objectUrl);
      setError('No se pudo leer el video. Comprueba que sea un MP4 válido.');
    };

    video.src = objectUrl;
  };

  const handleUpload = async () => {
    if (!file || uploading) return;

    setUploading(true);
    setError('');

    let uploadedPath = '';

    try {
      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError || !userData.user) {
        throw new Error('Debes iniciar sesión para enviar tu clip.');
      }

      const filePath =
        `${userData.user.id}/${crypto.randomUUID()}.mp4`;

      setProgressMessage('Subiendo video a Supabase...');

      const { error: uploadError } = await supabase.storage
        .from('sarrozos-clips')
        .upload(filePath, file, {
          contentType: 'video/mp4',
          upsert: false,
        });

      if (uploadError) throw uploadError;

      uploadedPath = filePath;

      const { data: publicData } = supabase.storage
        .from('sarrozos-clips')
        .getPublicUrl(filePath);

      setProgressMessage('Registrando tu participación...');

      const { data, error: registerError } = await supabase
        .schema('sarrozos')
        .rpc('registrar_clip', {
          p_url: publicData.publicUrl,
        });

      if (registerError) throw registerError;

      if (data?.success === false) {
        throw new Error(data.message || 'No se pudo registrar el clip.');
      }

      setProgressMessage('¡Clip registrado correctamente!');
      onSuccess();

    } catch (err) {
      console.error('Error al subir clip:', err);

      if (uploadedPath) {
        const { error: deleteError } = await supabase.storage
          .from('sarrozos-clips')
          .remove([uploadedPath]);

        if (deleteError) {
          console.error('No se pudo limpiar el archivo:', deleteError);
        }
      }

      setError(
        err instanceof Error
          ? err.message
          : 'Ocurrió un error al subir tu video.'
      );

      setProgressMessage('');

    } finally {
      setUploading(false);
    }
  };

  const handleSkip = () => {
    if (uploading) return;

    setError('');
    setProgressMessage('');
    onSuccess();
  };

  return (
    <section className="clip-submission">
      <div className="clip-submission-header">
        <span>CLIP PARA CLIP DEL AÑO</span>
        <h1>SUBE TU CLIP</h1>

        <p>Elige tu mejor clip para competir por CLIP DEL AÑO.</p>
        <p>Duración máxima: 120 segundos.</p>
        <p>Tamaño máximo: 50 MB.</p>
        <p>Solo se permite un clip por participante.</p>
        <p>El premio se otorgará tanto a ti como a las personas que aparezcan en el clip.</p>
        <p>La participación es opcional.</p>
        
      </div>

      <div className="clip-upload-card">
        <div className="clip-upload-info">
          <h2>SUBE TU VIDEO</h2>
          <p>Formato MP4 · Máximo 120 segundos · Hasta 50 MB</p>
        </div>

        {preview ? (
          <video
            className="clip-upload-preview"
            src={preview}
            controls
          />
        ) : (
          <button
            type="button"
            className="clip-select-area"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
          >
            <span className="clip-upload-icon">↑</span>
            <strong>Seleccionar video</strong>
            <small>Busca un archivo MP4 en tu dispositivo</small>
          </button>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="video/mp4,.mp4"
          hidden
          onChange={(event) => handleFile(event.target.files?.[0])}
        />

        {file && (
          <div className="clip-file-info">
            <strong>{file.name}</strong>
            <span>
              {(file.size / (1024 * 1024)).toFixed(2)} MB
              {duration !== null &&
                ` · ${Math.floor(duration)} segundos`}
            </span>

            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
            >
              Cambiar video
            </button>
          </div>
        )}

        {error && <p className="clip-error">{error}</p>}

        {progressMessage && (
          <p className="clip-progress">{progressMessage}</p>
        )}

        <button
          className="clip-submit-button"
          onClick={handleUpload}
          disabled={!file || uploading}
        >
          {uploading ? 'ENVIANDO...' : 'ENVIAR MI CLIP'}
        </button>

        <div className="clip-skip-divider">
          <span>O</span>
        </div>

        <button
          type="button"
          className="clip-skip-button"
          onClick={handleSkip}
          disabled={uploading}
        >
          NO QUIERO SUBIR UN CLIP
        </button>
      </div>
    </section>
  );
};

export default ClipSubmission;
