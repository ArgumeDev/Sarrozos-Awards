
import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import './ClipSubmission.css';

interface ClipSubmissionProps {
  onSuccess: () => void;
}
export default function ClipSubmission({
  onSuccess
}: ClipSubmissionProps) {
  const [url, setUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setMessage('');
    setSuccess(false);

    const cleanUrl = url.trim();

    try {
      const parsedUrl = new URL(cleanUrl);

      if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
        throw new Error('Introduce un enlace válido.');
      }

      setSaving(true);

      const { data, error } = await supabase
        .schema('sarrozos')
        .rpc('registrar_clip', {
          p_url: cleanUrl
        });

      if (error) throw error;

      if (!data?.success) {
        throw new Error('No se pudo registrar el clip.');
      }

      setSuccess(true);
      setMessage('¡Tu clip se registró correctamente!');
      setUrl('');
      onSuccess();
    } catch (error) {
      setSuccess(false);
      setMessage(
        error instanceof Error
          ? error.message
          : 'Ocurrió un error al registrar el clip.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="clip-submission">
      <h2>CLIP DEL AÑO</h2>

      <p>
        Comparte tu mejor clip para competir por el premio
        de Clip del Año.
      </p>

      <form onSubmit={handleSubmit}>
        <label htmlFor="clip-url">Enlace de tu clip</label>

        <input
          id="clip-url"
          type="url"
          placeholder="https://..."
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          required
          disabled={saving}
        />

        <button type="submit" disabled={saving || !url.trim()}>
          {saving ? 'Registrando...' : 'REGISTRAR CLIP'}
        </button>
      </form>

      {message && (
        <p className={success ? 'clip-success' : 'clip-error'}>
          {message}
        </p>
      )}

      <small>
        Recuerda: solamente puedes registrar un clip por edición.
      </small>
    </section>
  );
}
