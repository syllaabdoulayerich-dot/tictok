import { useEffect, useState } from 'react';
import { getComments, createComment } from '../services/videoService';
import socket from '../services/socket';

export default function CommentModal({ videoId, onClose, onCommentAdded }) {
  const [comments, setComments] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // 📥 Charger les commentaires à l'ouverture
  useEffect(() => {
    (async () => {
      try {
        const data = await getComments(videoId);
        setComments(data.comments || []);
      } catch (e) {
        console.error('Erreur comments:', e);
      } finally {
        setLoading(false);
      }
    })();
  }, [videoId]);

  // 📡 Écouter les nouveaux commentaires en temps réel
  useEffect(() => {
    const handler = ({ comment }) => {
      // Ajoute seulement si pas déjà dans la liste
      setComments((prev) => {
        if (prev.some((c) => c._id === comment._id)) return prev;
        return [comment, ...prev];
      });
    };
    socket.on('comment_added', handler);
    return () => socket.off('comment_added', handler);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim() || submitting) return;

    setSubmitting(true);
    try {
      const comment = await createComment(videoId, text.trim());
      setComments((prev) => [comment, ...prev]);
      setText('');
      onCommentAdded?.();
    } catch (err) {
      console.error('Erreur envoi:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Commentaires ({comments.length})</h3>
          <button onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          {loading ? (
            <p className="no-comments">Chargement...</p>
          ) : comments.length === 0 ? (
            <p className="no-comments">Aucun commentaire pour le moment</p>
          ) : (
            comments.map((c) => (
              <div key={c._id} className="comment-item">
                <span className="username">@{c.userId?.username || 'anonyme'}</span>
                <p className="text">{c.text}</p>
              </div>
            ))
          )}
        </div>

        <form className="modal-footer" onSubmit={handleSubmit}>
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Ajouter un commentaire..."
            maxLength={300}
            disabled={submitting}
          />
          <button type="submit" disabled={!text.trim() || submitting}>
            {submitting ? '...' : 'Envoyer'}
          </button>
        </form>
      </div>
    </div>
  );
}