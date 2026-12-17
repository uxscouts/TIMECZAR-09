import { useState, useEffect } from 'react';

export default function CategoryList({ userId = 1001 }) {
  const [categories, setCategories] = useState([]);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Edit state
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');

  // Delete modal/prompt state
  const [deletingCategory, setDeletingCategory] = useState(null);
  const [reassignTargetId, setReassignTargetId] = useState('');

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(`/api/category/showcategories.php?userid=${userId}`);
        const data = await response.json();
        if (data.ok) {
          setCategories(data.mysql);
        } else {
          setError(data.error || 'Failed to load categories');
        }
      } catch (err) {
        setError('Could not connect to the server.');
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, [userId]);

  // CREATE
  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;

    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch('/api/category/createcategory.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userid: userId, name: newCategoryName.trim() }),
      });
      const data = await response.json();

      if (data.ok) {
        setCategories((prev) =>
          [...prev, data.category].sort((a, b) => a.name.localeCompare(b.name))
        );
        setNewCategoryName('');
      } else {
        setError(data.error || 'Failed to create category');
      }
    } catch (err) {
      setError('Could not connect to the server.');
    } finally {
      setSubmitting(false);
    }
  };

  // EDIT
  const startEditing = (category) => {
    setEditingId(category.id);
    setEditName(category.name);
    setDeletingCategory(null); // Close delete prompt if open
  };

  const handleSaveEdit = async (id) => {
    if (!editName.trim()) return;
    setError(null);

    try {
      const response = await fetch('/api/category/updatecategory.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, userid: userId, name: editName.trim() }),
      });
      const data = await response.json();

      if (data.ok) {
        setCategories((prev) =>
          prev
            .map((cat) => (cat.id === id ? { ...cat, name: editName.trim() } : cat))
            .sort((a, b) => a.name.localeCompare(b.name))
        );
        setEditingId(null);
      } else {
        setError(data.error || 'Failed to update category');
      }
    } catch (err) {
      setError('Could not connect to the server.');
    }
  };

  // DELETE
  const openDeletePrompt = (category) => {
    setDeletingCategory(category);
    setReassignTargetId(''); // Default to "None (Set to NULL)"
    setEditingId(null); // Close edit mode if open
  };

  const handleConfirmDelete = async () => {
    if (!deletingCategory) return;
    setError(null);

    const targetId = reassignTargetId ? Number(reassignTargetId) : null;

    try {
      const response = await fetch('/api/category/deletecategory.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: deletingCategory.id,
          userid: userId,
          reassign_to: targetId,
        }),
      });
      const data = await response.json();

      if (data.ok) {
        const movedCount = Number(deletingCategory.total_usage) || 0;

        setCategories((prev) =>
          prev
            .filter((cat) => cat.id !== deletingCategory.id)
            .map((cat) =>
              cat.id === targetId
                ? { ...cat, total_usage: Number(cat.total_usage) + movedCount }
                : cat
            )
        );
        setDeletingCategory(null);
      } else {
        setError(data.error || 'Failed to delete category');
      }
    } catch (err) {
      setError('Could not connect to the server.');
    }
  };

  if (loading) return <p>Loading categories...</p>;

  return (
    <div>
      <h2>Pomodoro Categories</h2>

      {/* Create Form */}
      <form onSubmit={handleCreateCategory} style={{ marginBottom: '1rem' }}>
        <input
          type="text"
          placeholder="New category name..."
          value={newCategoryName}
          onChange={(e) => setNewCategoryName(e.target.value)}
          disabled={submitting}
        />
        <button type="submit" disabled={submitting || !newCategoryName.trim()}>
          {submitting ? 'Adding...' : 'Add Category'}
        </button>
      </form>

      {error && <p style={{ color: 'red' }}>Error: {error}</p>}

      {/* Delete Confirmation & Reassignment Prompt */}
      {deletingCategory && (
        <div style={{ border: '1px solid #ccc', padding: '1rem', marginBottom: '1rem', borderRadius: '6px' }}>
          <p>
            Delete <strong>{deletingCategory.name}</strong>?
            {Number(deletingCategory.total_usage) > 0 && (
              <span>
                {' '}It currently has <strong>{deletingCategory.total_usage}</strong> pomodoro(s).
              </span>
            )}
          </p>

          {Number(deletingCategory.total_usage) > 0 && (
            <div style={{ marginBottom: '0.75rem' }}>
              <label>
                Move existing pomodoros to:{' '}
                <select
                  value={reassignTargetId}
                  onChange={(e) => setReassignTargetId(e.target.value)}
                >
                  <option value="">None (Leave uncategorized)</option>
                  {categories
                    .filter((c) => c.id !== deletingCategory.id)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                </select>
              </label>
            </div>
          )}

          <button onClick={handleConfirmDelete} style={{ marginRight: '0.5rem' }}>
            Confirm Delete
          </button>
          <button onClick={() => setDeletingCategory(null)}>Cancel</button>
        </div>
      )}

      {/* Category List */}
      {categories.length === 0 ? (
        <p>No categories found.</p>
      ) : (
        <ul>
          {categories.map((category) => (
            <li key={category.id} style={{ marginBottom: '0.5rem' }}>
              {editingId === category.id ? (
                <>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                  />
                  <button onClick={() => handleSaveEdit(category.id)} style={{ marginLeft: '0.5rem' }}>
                    Save
                  </button>
                  <button onClick={() => setEditingId(null)} style={{ marginLeft: '0.25rem' }}>
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <span>
                    {category.name} ({category.total_usage} pomodoros)
                  </span>
                  <button onClick={() => startEditing(category)} style={{ marginLeft: '0.75rem' }}>
                    Edit
                  </button>
                  <button onClick={() => openDeletePrompt(category)} style={{ marginLeft: '0.25rem' }}>
                    Delete
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
