import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getUserPosts, getSavedPosts, updateProfile } from '../api/axios';
import PostCard from '../components/PostCard';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState('posts');
  const [posts, setPosts] = useState([]);
  const [savedPosts, setSavedPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState({ bio: user?.bio || '' });
  const [profilePic, setProfilePic] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchData();
  }, [user?._id]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [postsRes, savedRes] = await Promise.all([
        getUserPosts(user._id),
        getSavedPosts()
      ]);
      setPosts(postsRes.data);
      setSavedPosts(savedRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
    setLoading(false);
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      const formData = new FormData();
      formData.append('bio', editData.bio);
      if (profilePic) {
        formData.append('profilePic', profilePic);
      }
      
      const { data } = await updateProfile(formData);
      updateUser(data);
      setEditing(false);
      setProfilePic(null);
    } catch (error) {
      console.error('Error updating profile:', error);
    }
    setSaving(false);
  };

  const getTotalLikes = () => {
    return posts.reduce((sum, post) => sum + (post.likesCount || post.likes?.length || 0), 0);
  };

  const displayedPosts = activeTab === 'posts' ? posts : savedPosts;

  return (
    <main className="main-content">
      {/* Profile Header */}
      <div className="profile-header">
        {user?.profilePic ? (
          <img src={user.profilePic} alt={user.username} className="profile-avatar" />
        ) : (
          <div className="profile-avatar-placeholder">
            {user?.username?.charAt(0).toUpperCase()}
          </div>
        )}
        
        <div className="profile-info">
          <h1 className="profile-name">{user?.username}</h1>
          {editing ? (
            <form onSubmit={handleProfileUpdate} style={{ marginBottom: '1rem' }}>
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setProfilePic(e.target.files[0])}
                  className="form-input"
                  style={{ padding: '0.5rem' }}
                />
              </div>
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <textarea
                  value={editData.bio}
                  onChange={(e) => setEditData({ bio: e.target.value })}
                  placeholder="Tell us about yourself..."
                  className="form-textarea"
                  style={{ minHeight: '80px' }}
                  maxLength={200}
                />
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
                  {saving ? 'Saving...' : 'Save'}
                </button>
                <button 
                  type="button" 
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setEditing(false);
                    setEditData({ bio: user?.bio || '' });
                    setProfilePic(null);
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <>
              <p className="profile-bio">{user?.bio || 'No bio yet'}</p>
              <button 
                className="btn btn-secondary btn-sm"
                onClick={() => setEditing(true)}
              >
                Edit Profile
              </button>
            </>
          )}
          
          <div className="profile-stats" style={{ marginTop: '1rem' }}>
            <div className="profile-stat">
              <div className="profile-stat-value">{posts.length}</div>
              <div className="profile-stat-label">Posts</div>
            </div>
            <div className="profile-stat">
              <div className="profile-stat-value">{getTotalLikes()}</div>
              <div className="profile-stat-label">Total Likes</div>
            </div>
            <div className="profile-stat">
              <div className="profile-stat-value">{savedPosts.length}</div>
              <div className="profile-stat-label">Saved</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="profile-tabs">
        <button 
          className={`profile-tab ${activeTab === 'posts' ? 'active' : ''}`}
          onClick={() => setActiveTab('posts')}
        >
          My Posts
        </button>
        <button 
          className={`profile-tab ${activeTab === 'saved' ? 'active' : ''}`}
          onClick={() => setActiveTab('saved')}
        >
          Saved Posts
        </button>
      </div>

      {/* Posts */}
      {loading ? (
        <div className="loading">
          <div className="loading-spinner"></div>
          <p>Loading...</p>
        </div>
      ) : displayedPosts.length === 0 ? (
        <div className="empty-state">
          <svg className="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
            <circle cx="8.5" cy="8.5" r="1.5"/>
            <polyline points="21 15 16 10 5 21"/>
          </svg>
          <h3>{activeTab === 'posts' ? 'No posts yet' : 'No saved posts'}</h3>
          <p>{activeTab === 'posts' 
            ? 'Share your first workout routine!' 
            : 'Save workouts to view them here'}
          </p>
        </div>
      ) : (
        <div className="posts-grid">
          {displayedPosts.map((post) => (
            <PostCard 
              key={post._id} 
              post={post}
              onUpdate={fetchData}
            />
          ))}
        </div>
      )}
    </main>
  );
};

export default Profile;
