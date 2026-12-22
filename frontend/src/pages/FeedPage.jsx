import { useEffect, useRef, useState, useCallback } from 'react';
import VideoItem from '../components/VideoItem';
import { getVideos } from '../services/videoService';
import socket from '../services/socket';

export default function FeedPage() {
  const [videos, setVideos] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [activeVideoId, setActiveVideoId] = useState(null);

  const containerRef = useRef(null);
  const videoRefs = useRef({});
  const loadingRef = useRef(false);

  // 📥 Charger une page de vidéos
  const loadMore = useCallback(async () => {
    if (loadingRef.current || !hasMore) return;
    loadingRef.current = true;
    setLoading(true);

    try {
      const data = await getVideos({ limit: 5, cursor });
      setVideos((prev) => [...prev, ...data.videos]);
      setCursor(data.pagination.nextCursor);
      setHasMore(data.pagination.hasMore);
    } catch (e) {
      console.error('Erreur chargement vidéos:', e);
    } finally {
      loadingRef.current = false;
      setLoading(false);
      setInitialLoading(false);
    }
  }, [cursor, hasMore]);

  // 🚀 Premier chargement
  useEffect(() => {
    loadMore();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 📡 Écoute les mises à jour en temps réel (likes + commentaires)
  useEffect(() => {
    const handleLikeUpdate = ({ videoId, likesCount }) => {
      setVideos((prev) =>
        prev.map((v) => (v._id === videoId ? { ...v, likesCount } : v))
      );
    };

    const handleCommentAdded = ({ comment, commentsCount }) => {
      setVideos((prev) =>
        prev.map((v) =>
          v._id === comment.videoId ? { ...v, commentsCount } : v
        )
      );
    };

    socket.on('like_updated', handleLikeUpdate);
    socket.on('comment_added', handleCommentAdded);

    return () => {
      socket.off('like_updated', handleLikeUpdate);
      socket.off('comment_added', handleCommentAdded);
    };
  }, []);

  // 👀 Détecte la vidéo active via IntersectionObserver
  useEffect(() => {
    const observers = [];

    videos.forEach((video) => {
      const el = videoRefs.current[video._id];
      if (!el) return;

      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
            setActiveVideoId(video._id);
          }
        },
        { threshold: [0.5] }
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, [videos]);

  // 📺 Rejoindre la room de la vidéo active
  useEffect(() => {
    if (!activeVideoId) return;
    if (!socket.connected) return;

    socket.emit('join_video_room', activeVideoId);
    console.log('👀 Room rejointe:', activeVideoId);
  }, [activeVideoId]);

  // 🔄 Scroll infini (déclenche loadMore près du bas)
  const handleScroll = () => {
    const el = containerRef.current;
    if (!el) return;

    const { scrollTop, scrollHeight, clientHeight } = el;
    if (scrollTop + clientHeight >= scrollHeight - 500) {
      loadMore();
    }
  };

  if (initialLoading) {
    return (
      <>
        <div style={{ paddingTop: 56 }} />
        <div className="loading-screen">Chargement du feed...</div>
      </>
    );
  }

  if (videos.length === 0) {
    return (
      <>
        <div style={{ paddingTop: 56 }} />
        <div className="loading-screen">
          Aucune vidéo. Lancez le seed : <code>npm run seed</code>
        </div>
      </>
    );
  }

  return (
    <>
      <div style={{ height: 56 }} /> {/* Spacer pour la navbar fixe */}
      <div
        className="feed-container"
        ref={containerRef}
        onScroll={handleScroll}
      >
        {videos.map((video) => (
          <div
            key={video._id}
            ref={(el) => (videoRefs.current[video._id] = el)}
          >
            <VideoItem
              video={video}
              isActive={video._id === activeVideoId}
            />
          </div>
        ))}

        {loading && <div className="feed-loader">Chargement...</div>}
        {!hasMore && (
          <div className="feed-loader" style={{ background: 'transparent' }}>
            Vous êtes à jour ✨
          </div>
        )}
      </div>
    </>
  );
}