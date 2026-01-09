import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { likePost, savePost } from '../api/axios';

const PostCard = ({ post, onHashtagClick, onUpdate }) => {
  const { user } = useAuth();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [likes, setLikes] = useState(post.likes || []);
  const [isSaved, setIsSaved] = useState(user?.savedPosts?.includes(post._id) || false);
  const [isLiking, setIsLiking] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const isLiked = likes.includes(user?._id);

  const handleLike = async () => {
    if (isLiking) return;
    setIsLiking(true);
    try {
      const { data } = await likePost(post._id);
      setLikes(data.likes);
      if (onUpdate) onUpdate();
    } catch (error) {
      console.error('Error liking post:', error);
    }
    setIsLiking(false);
  };

  const handleSave = async () => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      await savePost(post._id);
      setIsSaved(!isSaved);
      if (onUpdate) onUpdate();
    } catch (error) {
      console.error('Error saving post:', error);
    }
    setIsSaving(false);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="post-card fade-in">
      {/* Images Section */}
      {post.images && post.images.length > 0 && (
        <div className="post-images">
          <img 
            src={post.images[currentImageIndex]?.url} 
            alt={post.title}
          />
          {post.images.length > 1 && (
            <>
              <div className="post-image-counter">
                {currentImageIndex + 1} / {post.images.length}
              </div>
              <div className="post-image-nav">
                {post.images.map((_, idx) => (
                  <div 
                    key={idx}
                    className={`post-image-dot ${idx === currentImageIndex ? 'active' : ''}`}
                    onClick={() => setCurrentImageIndex(idx)}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      )}

      <div className="post-content">
        {/* Author Header */}
        <div className="post-header">
          {post.author?.profilePic ? (
            <img 
              src={post.author.profilePic} 
              alt={post.author.username} 
              className="post-author-pic" 
            />
          ) : (
            <div className="user-avatar-placeholder" style={{ width: '44px', height: '44px' }}>
              {post.author?.username?.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="post-author-info">
            <div className="post-author-name">{post.author?.username}</div>
            <div className="post-date">{formatDate(post.createdAt)}</div>
          </div>
        </div>

        {/* Post Content */}
        <h3 className="post-title">{post.title}</h3>
        <p className="post-workout">{post.workoutPlan}</p>

        {/* Hashtags */}
        {post.hashtags && post.hashtags.length > 0 && (
          <div className="post-hashtags">
            {post.hashtags.map((tag, idx) => (
              <span 
                key={idx} 
                className="hashtag"
                onClick={() => onHashtagClick && onHashtagClick(tag)}
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="post-actions">
          <button 
            className={`action-btn ${isLiked ? 'liked' : ''}`} 
            onClick={handleLike}
            disabled={isLiking}
          >
            <svg viewBox="0 0 24 24" fill={isLiked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
            {likes.length}
          </button>
          
          <button 
            className={`action-btn ${isSaved ? 'saved' : ''}`}
            onClick={handleSave}
            disabled={isSaving}
          >
            <svg viewBox="0 0 24 24" fill={isSaved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
            </svg>
            {isSaved ? 'Saved' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PostCard;
