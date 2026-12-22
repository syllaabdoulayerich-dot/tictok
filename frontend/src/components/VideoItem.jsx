import { useEffect, useRef, useState } from 'react';
import socket from '../services/socket';
import { toggleLike } from '../services/videoService';
import CommentModal from './CommentModal';

export default function VideoItem({ video, isActive, onUpdate }) {
  const videoRef = useRef(null);
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(video.likesCount || 0);
  const [commentsCount, setCommentsCount] = useState(video.commentsCount || 0);
  const [showComments, setShowComments] = useState(false);

  // 🎬 Play/pause selon la vidéo active
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    if (isActive) {
      v.currentTime = 0;
      v.play().catch(() => {
        // Autoplay bloqué par le navigateur → l'utilisateur doit cliquer
      });
    } else {
      v.pause();
    }
  }, [isActive]);

  // 🔄 Sync depuis le parent (socket updates)
  useEffect(() => {
    setLikesCount(video.likesCount || 0);
    setCommentsCount(video.commentsCount || 0);
  }, [video.likesCount, video.commentsCount]);

  // ❤️ Gestion du like
  const handleLike = async () => {
    // Optimistic UI
    const newLiked = !liked;
    const newCount = newLiked ? likesCount + 1 : Math.max(0, likesCount - 1);
    setLiked(newLiked);
    setLikesCount(newCount);

    try {
      const res = await toggleLike(video._id);
      // Le serveur nous confirme le vrai état
      setLiked(res.liked);
      setLikesCount(res.likesCount);
    } catch (e) {
      console.error('Erreur like:', e);
      // Revert en cas d'échec
      setLiked(!newLiked);
      setLikesCount(likesCount);
    }
  };

  return (
    <div className="video-item" data-video-id={video._id}>
      <video
        ref={videoRef}
        src={video.videoUrl}
        muted
        loop
        playsInline
        preload="metadata"
        poster={video.thumbnail}
      />

      {/* 📝 Infos bas-gauche */}
      <div className="video-overlay-bottom">
        <div className="video-username">
          <span className="at">@</span>
          {video.userId?.username || 'anonyme'}
        </div>
        <div className="video-title">{video.title}</div>
      </div>

      {/* ❤️ Panel actions droite */}
      <div className="video-overlay-right">
        <button
          className={`action-btn ${liked ? 'liked' : ''}`}
          onClick={handleLike}
          title="J'aime"
        >
          <span className="icon">{liked ? '❤️' : '🤍'}</span>
          <span className="count">{likesCount}</span>
        </button>

        <button
          className="action-btn"
          onClick={() => setShowComments(true)}
          title="Commentaires"
        >
          <span className="icon">💬</span>
          <span className="count">{commentsCount}</span>
        </button>
      </div>

      {/* 💬 Modal commentaires */}
      {showComments && (
        <CommentModal
          videoId={video._id}
          onClose={() => setShowComments(false)}
          onCommentAdded={() => setCommentsCount((c) => c + 1)}
        />
      )}
    </div>
  );
}