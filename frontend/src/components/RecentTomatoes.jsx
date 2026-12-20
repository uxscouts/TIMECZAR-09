import { useState, useEffect, useCallback } from 'react';
import {
  Container,
  Card,
  CardBody,
  CardTitle,
  ListGroup,
  ListGroupItem,
  Badge,
  Button,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Form,
  FormGroup,
  Label,
  Input,
  Row,
  Col,
  Spinner,
  Alert,
} from 'reactstrap';

export default function RecentTomatoes({ userId = 1001, refreshTrigger = 0 }) {
  const [tomatoes, setTomatoes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Edit Modal State
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingTomato, setEditingTomato] = useState(null);
  const [editAvailableKeywords, setEditAvailableKeywords] = useState([]);
  const [editSelectedKeywords, setEditSelectedKeywords] = useState([]);
  const [loadingEditKeywords, setLoadingEditKeywords] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete Modal State
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletingTomato, setDeletingTomato] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Fetch last 5 tomatoes
  const fetchRecentTomatoes = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/tomato/getrecenttomatoes.php?userid=${userId}&limit=5`);
      const data = await res.json();
      if (data.ok) {
        setTomatoes(data.tomatoes || []);
      } else {
        setError(data.error || 'Could not load recent tomatoes.');
      }
    } catch (err) {
      console.error('Error fetching recent tomatoes:', err);
      setError('Network error loading recent tomatoes.');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  // Load categories once for the Edit Modal dropdown
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch(`/api/category/getcategories.php?userid=${userId}`);
        const data = await res.json();
        if (data.ok) setCategories(data.categories || []);
      } catch (err) {
        console.error('Error loading categories:', err);
      }
    };
    fetchCategories();
  }, [userId]);

  useEffect(() => {
    fetchRecentTomatoes();
  }, [fetchRecentTomatoes, refreshTrigger]);

  // Load linked keywords whenever the Edit Modal's category changes (uses singular /api/keyword/)
  const loadKeywordsForCategory = useCallback(
    async (catId) => {
      if (!catId) {
        setEditAvailableKeywords([]);
        return;
      }
      setLoadingEditKeywords(true);
      try {
        const res = await fetch(
          `/api/keyword/getkeywordsbycategory.php?userid=${userId}&category_id=${catId}`
        );
        const data = await res.json();
        setEditAvailableKeywords(data.ok ? data.keywords || [] : []);
      } catch (err) {
        console.error('Error loading edit keywords:', err);
        setEditAvailableKeywords([]);
      } finally {
        setLoadingEditKeywords(false);
      }
    },
    [userId]
  );


useEffect(() => {
  const handleExternalCreate = () => fetchRecentTomatoes();
  window.addEventListener('tomatoCreated', handleExternalCreate);
  return () => window.removeEventListener('tomatoCreated', handleExternalCreate);
}, [fetchRecentTomatoes]);


  // Open Edit Modal and pre-fill fields
  const openEditModal = (tom) => {
    const count = Math.max(1, Math.round((Number(tom.duration_mins) || 25) / 25));
    const datePart = (tom.created_at || '').split(' ')[0];

    setEditingTomato({
      id: tom.id,
      categoryid: tom.categoryid ? String(tom.categoryid) : '',
      tomato_count: count,
      session_date: datePart,
      title: tom.title || '',
      notes: tom.notes || '',
    });

    const existingKwIds = (tom.keywords || []).map((k) => Number(k.id));
    setEditSelectedKeywords(existingKwIds);
    loadKeywordsForCategory(tom.categoryid);
    setEditModalOpen(true);
  };

  const handleEditCategoryChange = (newCatId) => {
    setEditingTomato((prev) => ({ ...prev, categoryid: newCatId }));
    setEditSelectedKeywords([]);
    loadKeywordsForCategory(newCatId);
  };

  const toggleEditKeyword = (kwId) => {
    setEditSelectedKeywords((prev) =>
      prev.includes(kwId) ? prev.filter((id) => id !== kwId) : [...prev, kwId]
    );
  };

  // Submit Edit Modal -> /backend/tomato/updatetomato.php
  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingTomato) return;
    setSavingEdit(true);

    const countVal = Math.max(1, Number(editingTomato.tomato_count) || 1);

    try {
      const res = await fetch('/api/tomato/updatetomato.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: Number(editingTomato.id),
          userid: Number(userId),
          categoryid: editingTomato.categoryid ? Number(editingTomato.categoryid) : null,
          tomato_count: countVal,
          duration_mins: countVal * 25,
          session_date: editingTomato.session_date,
          title: editingTomato.title.trim() || null,
          notes: editingTomato.notes.trim() || null,
          keyword_ids: editSelectedKeywords,
        }),
      });

      const data = await res.json();
      if (data.ok) {
        setEditModalOpen(false);
        fetchRecentTomatoes();
      } else {
        alert(data.error || 'Failed to update tomato.');
      }
    } catch (err) {
      console.error('Update error:', err);
      alert('Network error updating tomato.');
    } finally {
      setSavingEdit(false);
    }
  };

  // Open Delete Confirmation Modal
  const openDeleteModal = (tom) => {
    setDeletingTomato(tom);
    setDeleteModalOpen(true);
  };

  // Confirm Delete -> /backend/tomato/deletetomato.php
  const handleConfirmDelete = async () => {
    if (!deletingTomato) return;
    setDeleting(true);

    try {
      const res = await fetch('/api/tomato/deletetomato.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: Number(deletingTomato.id),
          userid: Number(userId),
        }),
      });

      const data = await res.json();
      if (data.ok) {
        setDeleteModalOpen(false);
        fetchRecentTomatoes();
      } else {
        alert(data.error || 'Failed to delete tomato.');
      }
    } catch (err) {
      console.error('Delete error:', err);
      alert('Network error deleting tomato.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Container className="my-4" style={{ maxWidth: '720px' }}>
      <Card className="shadow-sm border-0">
        <CardBody className="p-4">
          <CardTitle tag="h5" className="mb-3 fw-bold" style={{ color: '#cd1010' }}>
            Last 5 Pomodoro Sessions
          </CardTitle>

          {error && <Alert color="danger">{error}</Alert>}

          {loading ? (
            <div className="text-center py-3">
              <Spinner color="danger" size="sm" /> Loading recent sessions...
            </div>
          ) : tomatoes.length === 0 ? (
            <p className="text-muted mb-0">No Pomodoro sessions found yet.</p>
          ) : (
            <ListGroup flush>
              {tomatoes.map((tom) => {
                const count = Math.max(1, Math.round((Number(tom.duration_mins) || 25) / 25));
                const dateDisplay = (tom.created_at || '').split(' ')[0];

                return (
                  <ListGroupItem key={tom.id} className="px-0 py-3">
                    <div className="d-flex justify-content-between align-items-start gap-2">
                      <div>
                        <div className="d-flex align-items-center flex-wrap gap-2 mb-1">
                          <Badge color="danger" pill>
                            {count} 🍅 ({tom.duration_mins}m)
                          </Badge>
                          <Badge color="secondary">
                            {tom.category_name || 'Uncategorized'}
                          </Badge>
                          <span className="text-muted small">{dateDisplay}</span>
                        </div>

                        <h6 className="mb-1 fw-bold">
                          {tom.title || <em className="text-muted">Untitled Session</em>}
                        </h6>

                        {tom.notes && (
                          <p className="text-muted small mb-1">{tom.notes}</p>
                        )}

                        {tom.keywords && tom.keywords.length > 0 && (
                          <div className="d-flex flex-wrap gap-1 mt-1">
                            {tom.keywords.map((kw) => (
                              <Badge key={kw.id} color="light" className="text-dark border">
                                #{kw.keyword}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Edit & Delete Links */}
                      <div className="d-flex gap-2 flex-shrink-0">
                        <Button
                          color="link"
                          size="sm"
                          className="p-0 text-decoration-none"
                          onClick={() => openEditModal(tom)}
                        >
                          Edit
                        </Button>
                        <span className="text-muted">|</span>
                        <Button
                          color="link"
                          size="sm"
                          className="p-0 text-danger text-decoration-none"
                          onClick={() => openDeleteModal(tom)}
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  </ListGroupItem>
                );
              })}
            </ListGroup>
          )}
        </CardBody>
      </Card>

      {/* EDIT MODAL */}
      <Modal isOpen={editModalOpen} toggle={() => setEditModalOpen(!editModalOpen)} size="lg">
        <ModalHeader toggle={() => setEditModalOpen(false)}>
          Edit Pomodoro Session
        </ModalHeader>
        {editingTomato && (
          <Form onSubmit={handleSaveEdit}>
            <ModalBody>
              <FormGroup>
                <Label for="editCategory" className="fw-bold">
                  Category
                </Label>
                <Input
                  id="editCategory"
                  type="select"
                  value={editingTomato.categoryid}
                  onChange={(e) => handleEditCategoryChange(e.target.value)}
                >
                  <option value="">-- Uncategorized --</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.favorite ? '★ ' : ''}
                      {cat.category_name}
                    </option>
                  ))}
                </Input>
              </FormGroup>

              {editingTomato.categoryid && (
                <FormGroup className="p-3 bg-light rounded border">
                  <Label className="fw-bold d-block mb-2">Keywords</Label>
                  {loadingEditKeywords ? (
                    <Spinner size="sm" color="danger" />
                  ) : editAvailableKeywords.length === 0 ? (
                    <span className="text-muted small">No keywords for this category.</span>
                  ) : (
                    <div className="d-flex flex-wrap gap-3">
                      {editAvailableKeywords.map((kw) => {
                        const kwId = Number(kw.id);
                        return (
                          <FormGroup check inline key={kwId} className="m-0">
                            <Input
                              id={`edit-kw-${kwId}`}
                              type="checkbox"
                              checked={editSelectedKeywords.includes(kwId)}
                              onChange={() => toggleEditKeyword(kwId)}
                            />
                            <Label check for={`edit-kw-${kwId}`}>
                              {kw.keyword}
                            </Label>
                          </FormGroup>
                        );
                      })}
                    </div>
                  )}
                </FormGroup>
              )}

              <Row>
                <Col md={6}>
                  <FormGroup>
                    <Label for="editCount" className="fw-bold">
                      Tomatoes (Count) ({(Number(editingTomato.tomato_count) || 1) * 25} mins)
                    </Label>
                    <Input
                      id="editCount"
                      type="number"
                      min={1}
                      max={48}
                      required
                      value={editingTomato.tomato_count}
                      onChange={(e) =>
                        setEditingTomato({ ...editingTomato, tomato_count: e.target.value })
                      }
                    />
                  </FormGroup>
                </Col>
                <Col md={6}>
                  <FormGroup>
                    <Label for="editDate" className="fw-bold">
                      Date
                    </Label>
                    <Input
                      id="editDate"
                      type="date"
                      required
                      value={editingTomato.session_date}
                      onChange={(e) =>
                        setEditingTomato({ ...editingTomato, session_date: e.target.value })
                      }
                    />
                  </FormGroup>
                </Col>
              </Row>

              <FormGroup>
                <Label for="editTitle" className="fw-bold">
                  Session Title
                </Label>
                <Input
                  id="editTitle"
                  type="text"
                  maxLength={100}
                  value={editingTomato.title}
                  onChange={(e) =>
                    setEditingTomato({ ...editingTomato, title: e.target.value })
                  }
                />
              </FormGroup>

              <FormGroup>
                <Label for="editNotes" className="fw-bold">
                  Notes
                </Label>
                <Input
                  id="editNotes"
                  type="textarea"
                  rows={3}
                  value={editingTomato.notes}
                  onChange={(e) =>
                    setEditingTomato({ ...editingTomato, notes: e.target.value })
                  }
                />
              </FormGroup>
            </ModalBody>

            <ModalFooter>
              <Button color="secondary" onClick={() => setEditModalOpen(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={savingEdit}
                style={{ backgroundColor: '#cd1010', borderColor: '#cd1010' }}
              >
                {savingEdit ? 'Saving...' : 'Save Changes'}
              </Button>
            </ModalFooter>
          </Form>
        )}
      </Modal>

      {/* DELETE CONFIRMATION MODAL */}
      <Modal isOpen={deleteModalOpen} toggle={() => setDeleteModalOpen(!deleteModalOpen)}>
        <ModalHeader toggle={() => setDeleteModalOpen(false)}>
          Delete Pomodoro Session
        </ModalHeader>
        <ModalBody>
          Are you sure you want to delete{' '}
          <strong>{deletingTomato?.title || 'this Pomodoro session'}</strong>? This will also
          remove its linked keywords and cannot be undone.
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" onClick={() => setDeleteModalOpen(false)}>
            Cancel
          </Button>
          <Button color="danger" disabled={deleting} onClick={handleConfirmDelete}>
            {deleting ? 'Deleting...' : 'Delete'}
          </Button>
        </ModalFooter>
      </Modal>
    </Container>
  );
}
