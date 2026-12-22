import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { uploadVideo } from '../services/videoService';

export default function UploadPage() {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const navigate = useNavigate();

  const handleFileChange = (e) => {
    const f = e.target.files?.[0];
    if (f) {
      if (!f.type.startsWith('video/')) {
        setError('Le fichier doit être une vidéo');
        return;
      }
      if (f.size > 100 * 1024 * 1024) {
        setError('Fichier trop volumineux (max 100 Mo)');
        return;
      }
      setFile(f);
      setError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file || !title.trim()) return;

    setUploading(true);
    setError('');
    setSuccess('');

    try {
      await uploadVideo(file, title.trim());
      setSuccess('Vidéo publiée avec succès !');
      setTimeout(() => navigate('/'), 1500);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Erreur d'upload");
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <div style={{ height: 56 }} />
      <div className="upload-page">
        <div className="upload-card">
          <h2>📤 Publier une vidéo</h2>

          <form onSubmit={handleSubmit}>
            <div className="file-input-wrapper">
              <input
                type="file"
                accept="video/*"
                onChange={handleFileChange}
                disabled={uploading}
              />
              <div className="file-input-label">
                <span className="icon">🎬</span>
                <span>
                  {file
                    ? 'Cliquez pour changer de vidéo'
                    : 'Cliquez pour choisir une vidéo'}
                </span>
                {file && (
                  <span className="filename">
                    {file.name} ({(file.size / 1024 / 1024).toFixed(1)} Mo)
                  </span>
                )}
              </div>
            </div>

            <input
              type="text"
              placeholder="Titre de la vidéo"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              maxLength={150}
              disabled={uploading}
            />

            {error && (
              <div className="error-msg" style={{ marginTop: 12 }}>
                {error}
              </div>
            )}

            {success && (
              <div className="success-msg">{success}</div>
            )}

            <button
              type="submit"
              className="upload-btn"
              disabled={!file || !title.trim() || uploading}
            >
              {uploading ? 'Publication en cours...' : 'Publier'}
            </button>

            {uploading && (
              <div className="upload-progress">
                <div
                  className="upload-progress-bar"
                  style={{ width: '60%' }}
                />
              </div>
            )}
          </form>
        </div>
      </div>
    </>
  );
}