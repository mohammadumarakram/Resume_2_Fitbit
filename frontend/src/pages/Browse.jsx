import { useState, useEffect } from 'react';
import { getPosts, getHashtags } from '../api/axios';
import PostCard from '../components/PostCard';
import TopUsers from '../components/TopUsers';

const Browse = () => {
  const [posts, setPosts] = useState([]);
  const [hashtags, setHashtags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedHashtag, setSelectedHashtag] = useState('');

  const fetchPosts = async (page = 1, hashtag = '') => {
    setLoading(true);
    try {
      const { data } = await getPosts(page, hashtag);
      setPosts(data.posts);
      setTotalPages(data.totalPages);
      setCurrentPage(data.currentPage);
    } catch (error) {
      console.error('Error fetching posts:', error);
    }
    setLoading(false);
  };

  const fetchHashtags = async () => {
    try {
      const { data } = await getHashtags();
      setHashtags(data);
    } catch (error) {
      console.error('Error fetching hashtags:', error);
    }
  };

  useEffect(() => {
    fetchPosts();
    fetchHashtags();
  }, []);

  const handleHashtagClick = (tag) => {
    const newTag = selectedHashtag === tag ? '' : tag;
    setSelectedHashtag(newTag);
    setCurrentPage(1);
    fetchPosts(1, newTag);
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      fetchPosts(newPage, selectedHashtag);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <main className="main-content">
      <div className="page-grid">
        <div>
          {/* Hashtag Filters */}
          {hashtags.length > 0 && (
            <div className="hashtags-filter">
              <h3>🔥 Trending Hashtags</h3>
              <div className="hashtags-list">
                {selectedHashtag && (
                  <button 
                    className="hashtag-filter"
                    onClick={() => handleHashtagClick('')}
                  >
                    ✕ Clear filter
                  </button>
                )}
                {hashtags.map((tag) => (
                  <button
                    key={tag._id}
                    className={`hashtag-filter ${selectedHashtag === tag._id ? 'active' : ''}`}
                    onClick={() => handleHashtagClick(tag._id)}
                  >
                    #{tag._id} ({tag.count})
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Posts Grid */}
          {loading ? (
            <div className="loading">
              <div className="loading-spinner"></div>
              <p>Loading workouts...</p>
            </div>
          ) : posts.length === 0 ? (
            <div className="empty-state">
              <svg className="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                <circle cx="8.5" cy="8.5" r="1.5"/>
                <polyline points="21 15 16 10 5 21"/>
              </svg>
              <h3>No workouts found</h3>
              <p>Be the first to share your workout routine!</p>
            </div>
          ) : (
            <>
              <div className="posts-grid">
                {posts.map((post) => (
                  <PostCard 
                    key={post._id} 
                    post={post} 
                    onHashtagClick={handleHashtagClick}
                  />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="pagination">
                  <button 
                    className="pagination-btn"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    ← Previous
                  </button>
                  <span className="pagination-info">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button 
                    className="pagination-btn"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                  >
                    Next →
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Sidebar */}
        <aside className="sidebar">
          <TopUsers />
        </aside>
      </div>
    </main>
  );
};

export default Browse;
