import { useState, useEffect } from 'react';
import {
  Container,
  Card,
  CardBody,
  CardHeader,
  Form,
  InputGroup,
  Input,
  Button,
  ListGroup,
  ListGroupItem,
  Badge,
  Alert,
  Spinner,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  FormGroup,
  Label,
} from 'reactstrap';

export default function CategoryList({ userId = 1001 }) {
  const [categories, setCategories] = useState([]);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState(null);

  // Edit state
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');

  // Delete modal state
  const [deletingCategory, setDeletingCategory] = useState(null);
  const [reassignTargetId, setReassignTargetId] = useState('');

  // Reusable helper for POST requests
  const postData = async (url, payload) => {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error(`Server error: ${response.status}`);
    return response.json();
  };

  useEffect(() => {
    let isMounted = true;
    const fetchCategories = async () => {
      try {
        const response = await fetch(`/api/category/showcategories.php?userid=${userId}`);
        const data = await response.json();
        if (!isMounted) return;

        if (data.ok) {
          setCategories(data.mysql || []);
        } else {
          setError(data.error || 'Failed to load categories');
        }
      } catch (err) {
        if (isMounted) setError('Could not connect to the server.');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchCategories();
    return () => {
      isMounted = false;
    };
  }, [userId]);

  const isDuplicateName = (name, excludeId = null) =>
    categories.some(
      (cat) => cat.id !== excludeId && cat.name.toLowerCase() === name.trim().toLowerCase()
    );

  // CREATE
  const handleCreateCategory = async (e) => {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;

    if (isDuplicateName(trimmed)) {
      setError('A category with this name already exists.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const data = await postData('/api/category/createcategory.php', {
        userid: userId,
        name: trimmed,
      });

      if (data.ok) {
        const created = { total_usage: 0, ...data.category };
        setCategories((prev) =>
          [...prev, created].sort((a, b) => a.name.localeCompare(b.name))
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
    setError(null);
  };

  const handleSaveEdit = async (id) => {
    const trimmed = editName.trim();
    if (!trimmed) return;

    if (isDuplicateName(trimmed, id)) {
      setError('A category with this name already exists.');
      return;
    }

    setActionLoading(true);
    setError(null);

    try {
      const data = await postData('/api/category/updatecategory.php', {
        id,
        userid: userId,
        name: trimmed,
      });

      if (data.ok) {
        setCategories((prev) =>
          prev
            .map((cat) => (cat.id === id ? { ...cat, name: trimmed } : cat))
            .sort((a, b) => a.name.localeCompare(b.name))
        );
        setEditingId(null);
      } else {
        setError(data.error || 'Failed to update category');
      }
    } catch (err) {
      setError('Could not connect to the server.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleEditKeyDown = (e, id) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSaveEdit(id);
    } else if (e.key === 'Escape') {
      setEditingId(null);
    }
  };

  // DELETE
  const openDeletePrompt = (category) => {
    setDeletingCategory(category);
    setReassignTargetId('');
    setEditingId(null);
    setError(null);
  };

  const handleConfirmDelete = async () => {
    if (!deletingCategory) return;

    setActionLoading(true);
    setError(null);
    const targetId = reassignTargetId ? Number(reassignTargetId) : null;

    try {
      const data = await postData('/api/category/deletecategory.php', {
        id: deletingCategory.id,
        userid: userId,
        reassign_to: targetId,
      });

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
    } finally {
      setActionLoading(false);
    }
  };
  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner color="primary" />
        <p className="mt-2 text-muted">Loading categories...</p>
      </Container>
    );
  }

  return (
    <Container className="py-4" style={{ maxWidth: '650px' }}>
      <Card className="shadow-sm">
        <CardHeader className="bg-white">
          <h4 className="mb-0">Pomodoro Categories</h4>
        </CardHeader>

        <CardBody>
          {error && (
            <Alert color="danger" toggle={() => setError(null)}>
              {error}
            </Alert>
          )}

          {/* Create Form */}
          <Form onSubmit={handleCreateCategory} className="mb-4">
            <InputGroup>
              <Input
                type="text"
                placeholder="New category name..."
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                disabled={submitting}
              />
              <Button
                color="primary"
                type="submit"
                disabled={submitting || !newCategoryName.trim()}
              >
                {submitting ? <Spinner size="sm" /> : 'Add Category'}
              </Button>
            </InputGroup>
          </Form>

          {/* Category List */}
          {categories.length === 0 ? (
            <p className="text-muted text-center my-4">No categories found.</p>
          ) : (
            <ListGroup flush>
              {categories.map((category) => (
                <ListGroupItem
                  key={category.id}
                  className="d-flex justify-content-between align-items-center px-0"
                >
                  {editingId === category.id ? (
                    <InputGroup size="sm">
                      <Input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        onKeyDown={(e) => handleEditKeyDown(e, category.id)}
                        disabled={actionLoading}
                        autoFocus
                      />
                      <Button
                        color="success"
                        onClick={() => handleSaveEdit(category.id)}
                        disabled={actionLoading || !editName.trim()}
                      >
                        Save
                      </Button>
                      <Button
                        color="secondary"
                        outline
                        onClick={() => setEditingId(null)}
                        disabled={actionLoading}
                      >
                        Cancel
                      </Button>
                    </InputGroup>
                  ) : (
                    <>
                      <div>
                        <span className="fw-medium me-2">{category.name}</span>
                        <Badge color="light" text="dark" pill>
                          {category.total_usage} pomodoros
                        </Badge>
                      </div>

                      <div>
                        <Button
                          color="outline-secondary"
                          size="sm"
                          className="me-2"
                          onClick={() => startEditing(category)}
                        >
                          Edit
                        </Button>
                        <Button
                          color="outline-danger"
                          size="sm"
                          onClick={() => openDeletePrompt(category)}
                        >
                          Delete
                        </Button>
                      </div>
                    </>
                  )}
                </ListGroupItem>
              ))}
            </ListGroup>
          )}
        </CardBody>
      </Card>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deletingCategory)}
        toggle={() => !actionLoading && setDeletingCategory(null)}
      >
        <ModalHeader toggle={() => !actionLoading && setDeletingCategory(null)}>
          Delete Category
        </ModalHeader>

        <ModalBody>
          <p>
            Are you sure you want to delete <strong>{deletingCategory?.name}</strong>?
            {Number(deletingCategory?.total_usage) > 0 && (
              <span>
                {' '}
                It currently has <strong>{deletingCategory.total_usage}</strong> pomodoro(s).
              </span>
            )}
          </p>

          {Number(deletingCategory?.total_usage) > 0 && (
            <FormGroup>
              <Label for="reassignSelect">Move existing pomodoros to:</Label>
              <Input
                id="reassignSelect"
                type="select"
                value={reassignTargetId}
                onChange={(e) => setReassignTargetId(e.target.value)}
                disabled={actionLoading}
              >
                <option value="">None (Leave uncategorized)</option>
                {categories
                  .filter((c) => c.id !== deletingCategory?.id)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
              </Input>
            </FormGroup>
          )}
        </ModalBody>

        <ModalFooter>
          <Button
            color="secondary"
            outline
            onClick={() => setDeletingCategory(null)}
            disabled={actionLoading}
          >
            Cancel
          </Button>
          <Button color="danger" onClick={handleConfirmDelete} disabled={actionLoading}>
            {actionLoading ? <Spinner size="sm" /> : 'Confirm Delete'}
          </Button>
        </ModalFooter>
      </Modal>
    </Container>
  );
}
