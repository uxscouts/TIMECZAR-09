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
  Pagination,
  PaginationItem,
  PaginationLink,
} from 'reactstrap';

const ITEMS_PER_PAGE = 25;

export default function KeywordList({ userId = 1001 }) {
  const [keywords, setKeywords] = useState([]);
  const [newKeywordName, setNewKeywordName] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState(null);

  // Edit state
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');

  // Delete modal state
  const [deletingKeyword, setDeletingKeyword] = useState(null);
  const [reassignTargetId, setReassignTargetId] = useState('');

  // Reusable helper for POST requests
  const postData = async (url, payload) => {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || `Server error: ${response.status}`);
    }
    return data;
  };

  useEffect(() => {
    let isMounted = true;
    const fetchKeywords = async () => {
      try {
        const response = await fetch(`/api/keyword/showkeywords.php?userid=${userId}`);
        const data = await response.json();
        if (!isMounted) return;

        if (data.ok) {
          setKeywords(data.mysql || []);
        } else {
          setError(data.error || 'Failed to load keywords');
        }

{/*
      } catch (err) {
        if (isMounted) setError('Could not connect to the server.');
      } finally {
*/}
            } catch {
        if (isMounted) setError('Could not connect to the server.');
      } finally {
  
        if (isMounted) setLoading(false);
      }
    };

    fetchKeywords();
    return () => {
      isMounted = false;
    };
  }, [userId]);

  const isDuplicateName = (name, excludeId = null) =>
    keywords.some(
      (kw) => kw.id !== excludeId && kw.name.toLowerCase() === name.trim().toLowerCase()
    );

  // CREATE
  const handleCreateKeyword = async (e) => {
    e.preventDefault();
    const trimmed = newKeywordName.trim();
    if (!trimmed) return;

    if (isDuplicateName(trimmed)) {
      setError('This keyword already exists.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const data = await postData('/api/keyword/createkeyword.php', {
        userid: userId,
        name: trimmed,
      });

      if (data.ok) {
        const created = { total_usage: 0, ...data.keyword };
        const updatedList = [...keywords, created].sort((a, b) =>
          a.name.localeCompare(b.name)
        );
        setKeywords(updatedList);
        setNewKeywordName('');
        setSearchTerm('');

        // Jump directly to the page where the new keyword landed
        const newIndex = updatedList.findIndex((kw) => kw.id === created.id);
        if (newIndex !== -1) {
          setCurrentPage(Math.floor(newIndex / ITEMS_PER_PAGE) + 1);
        }
      } else {
        setError(data.error || 'Failed to create keyword');
      }
    } catch (err) {
      setError(err.message || 'Could not connect to the server.');
    } finally {
      setSubmitting(false);
    }
  };
  // EDIT
  const startEditing = (keyword) => {
    setEditingId(keyword.id);
    setEditName(keyword.name);
    setError(null);
  };

  const handleSaveEdit = async (id) => {
    const trimmed = editName.trim();
    if (!trimmed) return;

    if (isDuplicateName(trimmed, id)) {
      setError('This keyword already exists.');
      return;
    }

    setActionLoading(true);
    setError(null);

    try {
      const data = await postData('/api/keyword/updatekeyword.php', {
        id,
        userid: userId,
        name: trimmed,
      });

      if (data.ok) {
        setKeywords((prev) =>
          prev
            .map((kw) => (kw.id === id ? { ...kw, name: trimmed } : kw))
            .sort((a, b) => a.name.localeCompare(b.name))
        );
        setEditingId(null);
      } else {
        setError(data.error || 'Failed to update keyword');
      }
    } catch (err) {
      setError(err.message || 'Could not connect to the server.');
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
  const openDeletePrompt = (keyword) => {
    setDeletingKeyword(keyword);
    setReassignTargetId('');
    setEditingId(null);
    setError(null);
  };

  const handleConfirmDelete = async () => {
    if (!deletingKeyword) return;

    setActionLoading(true);
    setError(null);
    const targetId = reassignTargetId ? Number(reassignTargetId) : null;

    try {
      const data = await postData('/api/keyword/deletekeyword.php', {
        id: deletingKeyword.id,
        userid: userId,
        reassign_to: targetId,
      });

      if (data.ok) {
        const updatedList = keywords
          .filter((kw) => kw.id !== deletingKeyword.id)
          .map((kw) =>
            kw.id === targetId && data.target_usage !== undefined
              ? { ...kw, total_usage: Number(data.target_usage) }
              : kw
          );

        setKeywords(updatedList);
        setDeletingKeyword(null);

        // Step back a page if we just deleted the last item on the current page
        const remainingCount = updatedList.filter((kw) =>
          kw.name.toLowerCase().includes(searchTerm.trim().toLowerCase())
        ).length;
        const maxPage = Math.max(1, Math.ceil(remainingCount / ITEMS_PER_PAGE));
        if (currentPage > maxPage) {
          setCurrentPage(maxPage);
        }
      } else {
        setError(data.error || 'Failed to delete keyword');
      }
    } catch (err) {
      setError(err.message || 'Could not connect to the server.');
    } finally {
      setActionLoading(false);
    }
  };

  // SEARCH & PAGINATION CALCULATIONS
  const filteredKeywords = keywords.filter((kw) =>
    kw.name.toLowerCase().includes(searchTerm.trim().toLowerCase())
  );

  const totalPages = Math.max(1, Math.ceil(filteredKeywords.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedKeywords = filteredKeywords.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner color="primary" />
        <p className="mt-2 text-muted">Loading keywords...</p>
      </Container>
    );
  }

  return (
    <Container className="py-4" style={{ maxWidth: '650px' }}>
      <Card className="shadow-sm">
        <CardHeader className="bg-white d-flex justify-content-between align-items-center">
          <h4 className="mb-0">Pomodoro Keywords</h4>
          <Badge color="secondary" pill>
            {keywords.length} total
          </Badge>
        </CardHeader>

        <CardBody>
          {error && (
            <Alert color="danger" toggle={() => setError(null)}>
              {error}
            </Alert>
          )}

          {/* Create Form */}
          <Form onSubmit={handleCreateKeyword} className="mb-3">
            <InputGroup>
              <Input
                type="text"
                placeholder="New keyword..."
                maxLength={100}
                value={newKeywordName}
                onChange={(e) => setNewKeywordName(e.target.value)}
                disabled={submitting}
              />
              <Button
                color="primary"
                type="submit"
                disabled={submitting || !newKeywordName.trim()}
              >
                {submitting ? <Spinner size="sm" /> : 'Add Keyword'}
              </Button>
            </InputGroup>
          </Form>

          {/* Search Filter Bar */}
          {keywords.length > 0 && (
            <InputGroup size="sm" className="mb-3">
              <Input
                type="text"
                placeholder="Filter keywords..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
              />
              {searchTerm && (
                <Button
                  color="outline-secondary"
                  onClick={() => {
                    setSearchTerm('');
                    setCurrentPage(1);
                  }}
                >
                  Clear
                </Button>
              )}
            </InputGroup>
          )}
          {/* Keyword List */}
          {filteredKeywords.length === 0 ? (
            <p className="text-muted text-center my-4">
              {searchTerm ? 'No keywords match your filter.' : 'No keywords found.'}
            </p>
          ) : (
            <>
              <ListGroup flush>
                {paginatedKeywords.map((kw) => (
                  <ListGroupItem
                    key={kw.id}
                    className="d-flex justify-content-between align-items-center px-0"
                  >
                    {editingId === kw.id ? (
                      <InputGroup size="sm">
                        <Input
                          type="text"
                          maxLength={100}
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          onKeyDown={(e) => handleEditKeyDown(e, kw.id)}
                          disabled={actionLoading}
                          autoFocus
                        />
                        <Button
                          color="success"
                          onClick={() => handleSaveEdit(kw.id)}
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
                          <span className="fw-medium me-2">{kw.name}</span>
                          <Badge color="light" text="dark" pill>
                            {kw.total_usage} pomodoros
                          </Badge>
                        </div>

                        <div>
                          <Button
                            color="outline-secondary"
                            size="sm"
                            className="me-2"
                            onClick={() => startEditing(kw)}
                          >
                            Edit
                          </Button>
                          <Button
                            color="outline-danger"
                            size="sm"
                            onClick={() => openDeletePrompt(kw)}
                          >
                            Delete
                          </Button>
                        </div>
                      </>
                    )}
                  </ListGroupItem>
                ))}
              </ListGroup>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="d-flex justify-content-between align-items-center mt-3 pt-2 border-top">
                  <small className="text-muted">
                    Showing {startIndex + 1}–
                    {Math.min(startIndex + ITEMS_PER_PAGE, filteredKeywords.length)} of{' '}
                    {filteredKeywords.length}
                  </small>

                  <Pagination size="sm" className="mb-0">
                    <PaginationItem disabled={safePage === 1}>
                      <PaginationLink
                        previous
                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      />
                    </PaginationItem>

                    {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((page) => (
                      <PaginationItem key={page} active={page === safePage}>
                        <PaginationLink onClick={() => setCurrentPage(page)}>
                          {page}
                        </PaginationLink>
                      </PaginationItem>
                    ))}

                    <PaginationItem disabled={safePage === totalPages}>
                      <PaginationLink
                        next
                        onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      />
                    </PaginationItem>
                  </Pagination>
                </div>
              )}
            </>
          )}
        </CardBody>
      </Card>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deletingKeyword)}
        toggle={() => !actionLoading && setDeletingKeyword(null)}
      >
        <ModalHeader toggle={() => !actionLoading && setDeletingKeyword(null)}>
          Delete Keyword
        </ModalHeader>

        <ModalBody>
          <p>
            Are you sure you want to delete <strong>{deletingKeyword?.name}</strong>?
            {Number(deletingKeyword?.total_usage) > 0 && (
              <span>
                {' '}
                It is currently tagged on <strong>{deletingKeyword.total_usage}</strong> pomodoro(s).
              </span>
            )}
          </p>

          {Number(deletingKeyword?.total_usage) > 0 && (
            <FormGroup>
              <Label for="reassignKeywordSelect">Reassign tagged pomodoros to:</Label>
              <Input
                id="reassignKeywordSelect"
                type="select"
                value={reassignTargetId}
                onChange={(e) => setReassignTargetId(e.target.value)}
                disabled={actionLoading}
              >
                <option value="">None (Just remove this keyword)</option>
                {keywords
                  .filter((k) => k.id !== deletingKeyword?.id)
                  .map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.name}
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
            onClick={() => setDeletingKeyword(null)}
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
