import { useState, useEffect } from 'react';
import { getTopUsers } from '../api/axios';

const TopUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTopUsers = async () => {
      try {
        const { data } = await getTopUsers();
        setUsers(data);
      } catch (error) {
        console.error('Error fetching top users:', error);
      }
      setLoading(false);
    };
    fetchTopUsers();
  }, []);

  const getRankClass = (index) => {
    if (index === 0) return 'gold';
    if (index === 1) return 'silver';
    if (index === 2) return 'bronze';
    return '';
  };

  if (loading) {
    return (
      <div className="top-users-card">
        <div className="top-users-header">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
          </svg>
          <h3>Top Fitness Stars</h3>
        </div>
        <div className="loading" style={{ padding: '2rem' }}>
          <div className="loading-spinner"></div>
        </div>
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div className="top-users-card">
        <div className="top-users-header">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
          </svg>
          <h3>Top Fitness Stars</h3>
        </div>
        <div className="empty-state" style={{ padding: '2rem' }}>
          <p>No users yet</p>
        </div>
      </div>
    );
  }

  return (
    <div className="top-users-card">
      <div className="top-users-header">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" strokeWidth="2">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
        </svg>
        <h3>Top Fitness Stars</h3>
      </div>
      <div className="top-users-list">
        {users.map((user, index) => (
          <div key={user._id} className="top-user-item">
            <div className={`top-user-rank ${getRankClass(index)}`}>
              {index + 1}
            </div>
            {user.profilePic ? (
              <img src={user.profilePic} alt={user.username} className="top-user-avatar" />
            ) : (
              <div className="user-avatar-placeholder" style={{ width: '40px', height: '40px', fontSize: '1rem' }}>
                {user.username?.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="top-user-info">
              <div className="top-user-name">{user.username}</div>
              <div className="top-user-likes">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                </svg>
                {user.totalLikes} likes
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TopUsers;
