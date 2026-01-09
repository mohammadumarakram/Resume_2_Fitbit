import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPost } from '../api/axios';

const CreatePost = () => {
  const [formData, setFormData] = useState({
    title: '',
    workoutPlan: '',
    hashtags: ''
  });
  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    
    if (files.length + images.length > 3) {
      setError('Maximum 3 images allowed');
      return;
    }

    const newImages = [...images, ...files].slice(0, 3);
    setImages(newImages);

    // Create previews
    const newPreviews = newImages.map(file => URL.createObjectURL(file));
    setImagePreviews(newPreviews);
    setError('');
  };

  const removeImage = (index) => {
    const newImages = images.filter((_, i) => i !== index);
    const newPreviews = imagePreviews.filter((_, i) => i !== index);
    setImages(newImages);
    setImagePreviews(newPreviews);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.title.trim()) {
      setError('Title is required');
      return;
    }

    if (!formData.workoutPlan.trim()) {
      setError('Workout plan is required');
      return;
    }

    setLoading(true);

    try {
      const data = new FormData();
      data.append('title', formData.title);
      data.append('workoutPlan', formData.workoutPlan);
      data.append('hashtags', formData.hashtags);
      
      images.forEach(image => {
        data.append('images', image);
      });

      await createPost(data);
      navigate('/browse');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create post');
    }
    setLoading(false);
  };

  return (
    <main className="main-content">
      <div style={{ maxWidth: '700px', margin: '0 auto' }}>
        <h1 style={{ marginBottom: '2rem' }}>
          <span className="text-gradient">Share Your Workout</span>
        </h1>

        <div className="card">
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              {error && (
                <div className="form-error mb-2" style={{ textAlign: 'center', padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: 'var(--radius-md)' }}>
                  {error}
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Title</label>
                <input
                  type="text"
                  name="title"
                  className="form-input"
                  placeholder="e.g., Full Body HIIT Workout"
                  value={formData.title}
                  onChange={handleChange}
                  maxLength={100}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Workout Plan</label>
                <textarea
                  name="workoutPlan"
                  className="form-textarea"
                  placeholder="Describe your workout routine...

Example:
🏋️ 20 Push-ups (3 sets)
🦵 30 Squats (3 sets)
🏃 1 min Jumping Jacks
💪 15 Burpees (3 sets)
🧘 5 min Cool down stretch"
                  value={formData.workoutPlan}
                  onChange={handleChange}
                  style={{ minHeight: '200px' }}
                  maxLength={2000}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Hashtags (comma separated)</label>
                <input
                  type="text"
                  name="hashtags"
                  className="form-input"
                  placeholder="hiit, fullbody, homeworkout, fitness"
                  value={formData.hashtags}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Images (up to 3)</label>
                
                {imagePreviews.length > 0 && (
                  <div className="image-previews mb-2">
                    {imagePreviews.map((preview, index) => (
                      <div key={index} className="image-preview">
                        <img src={preview} alt={`Preview ${index + 1}`} />
                        <button 
                          type="button"
                          className="image-preview-remove"
                          onClick={() => removeImage(index)}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {images.length < 3 && (
                  <label className="image-upload">
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageChange}
                      style={{ display: 'none' }}
                    />
                    <svg className="image-upload-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                      <circle cx="8.5" cy="8.5" r="1.5"/>
                      <polyline points="21 15 16 10 5 21"/>
                    </svg>
                    <p className="image-upload-text">Click to upload images</p>
                    <p className="image-upload-hint">PNG, JPG, GIF up to 5MB ({3 - images.length} remaining)</p>
                  </label>
                )}
              </div>

              <button 
                type="submit" 
                className="btn btn-primary btn-lg" 
                style={{ width: '100%' }}
                disabled={loading}
              >
                {loading ? 'Posting...' : '🚀 Share Workout'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
};

export default CreatePost;
