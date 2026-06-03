import { useState, useEffect } from 'react'

const API = 'http://localhost:4000'

function formatDate(date) {
  return new Date(date).toLocaleString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })
}

// ── PostCard Component ────────────────────────────────────────
function PostCard({ post, onDelete, onEdit, onReadMore }) {
  return (
    <div style={{
      background: 'white',
      borderRadius: '12px',
      padding: '1.5rem',
      marginBottom: '1rem',
      boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
      borderLeft: '4px solid #3498db'
    }}>
      <h2 style={{ color: '#2c3e50', fontSize: '1.2rem', marginBottom: '8px' }}>
        📌 {post.title}
      </h2>
      <p style={{ color: '#999', fontSize: '12px', marginBottom: '12px' }}>
        🕐 {formatDate(post.createdAt)}
      </p>
      <p style={{ color: '#555', lineHeight: '1.6', marginBottom: '1rem' }}>
        {post.content.length > 100 ? post.content.substring(0, 100) + '...' : post.content}
      </p>

      {/* Buttons */}
      <div style={{ display: 'flex', gap: '8px' }}>
        <button onClick={() => onReadMore(post)}
          style={{ background: '#eaf4fb', color: '#3498db', border: '1px solid #aed6f1', padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' }}>
          👁️ Read More
        </button>
        <button onClick={() => onEdit(post)}
          style={{ background: '#fef9e7', color: '#f39c12', border: '1px solid #fad7a0', padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' }}>
          ✏️ Edit
        </button>
        <button onClick={() => onDelete(post._id)}
          style={{ background: '#fee', color: '#e74c3c', border: '1px solid #fcc', padding: '6px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' }}>
          🗑️ Delete
        </button>
      </div>
    </div>
  )
}

// ── Read More Modal ───────────────────────────────────────────
function PostModal({ post, onClose }) {
  if (!post) return null
  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.5)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 1000, padding: '1rem'
    }}>
      <div style={{
        background: 'white', borderRadius: '16px', padding: '2rem',
        maxWidth: '600px', width: '100%', maxHeight: '80vh', overflowY: 'auto'
      }}>
        <h2 style={{ color: '#2c3e50', marginBottom: '8px' }}>📌 {post.title}</h2>
        <p style={{ color: '#999', fontSize: '12px', marginBottom: '1.5rem' }}>
          🕐 {formatDate(post.createdAt)}
        </p>
        <p style={{ color: '#555', lineHeight: '1.8', marginBottom: '1.5rem' }}>
          {post.content}
        </p>
        <button onClick={onClose}
          style={{ background: '#3498db', color: 'white', border: 'none', padding: '10px 24px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
          Close
        </button>
      </div>
    </div>
  )
}

// ── Edit Modal ────────────────────────────────────────────────
function EditModal({ post, onClose, onSave }) {
  const [title, setTitle] = useState(post.title)
  const [content, setContent] = useState(post.content)

  const handleSave = () => {
    if (!title.trim() || !content.trim()) return
    onSave(post._id, { title, content })
  }

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.5)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 1000, padding: '1rem'
    }}>
      <div style={{
        background: 'white', borderRadius: '16px', padding: '2rem',
        maxWidth: '600px', width: '100%'
      }}>
        <h2 style={{ color: '#2c3e50', marginBottom: '1rem' }}>✏️ Edit Post</h2>
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '2px solid #ddd', fontSize: '15px', marginBottom: '10px', outline: 'none' }}
        />
        <textarea
          value={content}
          onChange={e => setContent(e.target.value)}
          rows={5}
          style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '2px solid #ddd', fontSize: '15px', marginBottom: '10px', outline: 'none', resize: 'vertical', fontFamily: 'Segoe UI, sans-serif' }}
        />
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={handleSave}
            style={{ flex: 1, padding: '10px', background: '#2ecc71', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
            💾 Save
          </button>
          <button onClick={onClose}
            style={{ flex: 1, padding: '10px', background: '#eee', color: '#333', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Main App ──────────────────────────────────────────────────
function App() {
  const [posts, setPosts] = useState([])
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [selectedPost, setSelectedPost] = useState(null)
  const [editPost, setEditPost] = useState(null)

  useEffect(() => { fetchPosts() }, [])

  const fetchPosts = async () => {
    try {
      setLoading(true)
      const res = await fetch(`${API}/posts`)
      const data = await res.json()
      setPosts(data)
    } catch (err) {
      setError('Could not connect to server!')
    }
    setLoading(false)
  }

  const showMessage = (msg) => {
    setMessage(msg)
    setTimeout(() => setMessage(''), 3000)
  }

  const addPost = async (e) => {
    e.preventDefault()
    if (!title.trim() || !content.trim()) return
    try {
      const res = await fetch(`${API}/posts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content })
      })
      const newPost = await res.json()
      setPosts([newPost, ...posts])
      setTitle('')
      setContent('')
      showMessage('✅ Post added successfully!')
    } catch (err) {
      setError('Could not add post!')
    }
  }

  const deletePost = async (id) => {
    try {
      await fetch(`${API}/posts/${id}`, { method: 'DELETE' })
      setPosts(posts.filter(post => post._id !== id))
      showMessage('🗑️ Post deleted!')
    } catch (err) {
      setError('Could not delete post!')
    }
  }

  const saveEdit = async (id, updated) => {
    try {
      const res = await fetch(`${API}/posts/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      })
      const updatedPost = await res.json()
      setPosts(posts.map(p => p._id === id ? updatedPost : p))
      setEditPost(null)
      showMessage('✅ Post updated!')
    } catch (err) {
      setError('Could not update post!')
    }
  }

  // Filter posts by search
  const filteredPosts = posts.filter(post =>
    post.title.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div style={{ maxWidth: '700px', margin: '0 auto' }}>

      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h1 style={{ color: '#2c3e50', fontSize: '2rem' }}>📝 My Blog</h1>
        <p style={{ color: '#999', marginTop: '4px' }}>Write your thoughts, share your journey</p>
      </div>

      {/* Messages */}
      {message && (
        <div style={{ background: '#2ecc71', color: 'white', padding: '12px', borderRadius: '8px', marginBottom: '1rem', textAlign: 'center', fontWeight: 'bold' }}>
          {message}
        </div>
      )}
      {error && (
        <div style={{ background: '#e74c3c', color: 'white', padding: '12px', borderRadius: '8px', marginBottom: '1rem', textAlign: 'center' }}>
          ❌ {error}
        </div>
      )}

      {/* Add Post Form */}
      <div style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', marginBottom: '1.5rem' }}>
        <h2 style={{ color: '#2c3e50', marginBottom: '1rem', fontSize: '1rem' }}>✍️ Write a New Post</h2>
        <form onSubmit={addPost}>
          <input type="text" placeholder="Post title..." value={title}
            onChange={e => setTitle(e.target.value)}
            style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '2px solid #ddd', fontSize: '15px', marginBottom: '10px', outline: 'none' }}
          />
          <textarea placeholder="Write your post here..." value={content}
            onChange={e => setContent(e.target.value)} rows={4}
            style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '2px solid #ddd', fontSize: '15px', marginBottom: '10px', outline: 'none', resize: 'vertical', fontFamily: 'Segoe UI, sans-serif' }}
          />
          <button type="submit"
            style={{ width: '100%', padding: '12px', background: '#3498db', color: 'white', border: 'none', borderRadius: '8px', fontSize: '15px', fontWeight: 'bold', cursor: 'pointer' }}>
            📤 Add Post
          </button>
        </form>
      </div>

      {/* Search Bar */}
      <input type="text" placeholder="🔍 Search posts by title..."
        value={search} onChange={e => setSearch(e.target.value)}
        style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '2px solid #ddd', fontSize: '15px', marginBottom: '1.5rem', outline: 'none' }}
      />

      {/* Posts List */}
      <h2 style={{ color: '#2c3e50', marginBottom: '1rem', fontSize: '1rem' }}>
        📚 All Posts ({filteredPosts.length})
      </h2>

      {loading ? (
        <div style={{ textAlign: 'center', color: '#999', padding: '3rem', background: 'white', borderRadius: '12px' }}>⏳ Loading posts...</div>
      ) : filteredPosts.length === 0 ? (
        <div style={{ textAlign: 'center', color: '#999', padding: '3rem', background: 'white', borderRadius: '12px' }}>
          {search ? `No posts found for "${search}"` : 'No posts yet. Write your first post above!'}
        </div>
      ) : (
        filteredPosts.map(post => (
          <PostCard key={post._id} post={post}
            onDelete={deletePost}
            onEdit={setEditPost}
            onReadMore={setSelectedPost}
          />
        ))
      )}

      {/* Read More Modal */}
      {selectedPost && <PostModal post={selectedPost} onClose={() => setSelectedPost(null)} />}

      {/* Edit Modal */}
      {editPost && <EditModal post={editPost} onClose={() => setEditPost(null)} onSave={saveEdit} />}

    </div>
  )
}

export default App
