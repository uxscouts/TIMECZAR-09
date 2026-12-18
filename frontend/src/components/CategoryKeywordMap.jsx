import { useState, useEffect, useMemo } from 'react';
import {
  Container,
  Row,
  Col,
  Card,
  CardBody,
  CardHeader,
  ListGroup,
  ListGroupItem,
  Badge,
  Form,
  InputGroup,
  Input,
  Button,
  Alert,
  Spinner,
  Pagination,
  PaginationItem,
  PaginationLink,
} from 'reactstrap';

const ITEMS_PER_PAGE = 25;

export default function CategoryKeywordMap({ userId = 1001 }) {
  const [categories, setCategories] = useState([]);
  const [keywords, setKeywords] = useState([]);
  // Map of categoryId -> array of linked keywordIds
  const [linksByCategory, setLinksByCategory] = useState({});

  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [newKeywordName, setNewKeywordName] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [pendingKeywordIds, setPendingKeywordIds] = useState({});
  const [error, setError] = useState(null);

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
    const fetchMap = async () => {
      try {
        const response = await fetch(`/api/category_keywords/get_map.php?userid=${userId}`);
        const data = await response.json();
        if (!isMounted) return;

        if (data.ok) {
          const cats = (data.categories || []).map((c) => ({
            ...c,
            id: Number(c.id),
          }));
          const kws = (data.keywords || []).map((k) => ({
            ...k,
            id: Number(k.id),
          }));

          const grouped = {};
          (data.links || []).forEach((row) => {
            const catId = Number(row.category_id);
            const kwId = Number(row.keyword_id);
            if (!grouped[catId]) grouped[catId] = [];
            if (!grouped[catId].includes(kwId)) {
              grouped[catId].push(kwId);
            }
          });

          setCategories(cats);
          setKeywords(kws);
          setLinksByCategory(grouped);
          if (cats.length > 0) {
            setSelectedCategoryId((prev) => prev ?? cats[0].id);
          }
        } else {
          setError(data.error || 'Failed to load category-keyword map.');
        }
      } catch {
        if (isMounted) setError('Could not connect to the server.');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchMap();
    return () => {
      isMounted = false;
    };
  }, [userId]);

  // Toggle link on/off (optimistic update with rollback on error)
  const handleToggleLink = async (keywordId, nextLinked) => {
    if (!selectedCategoryId) return;
    const catId = selectedCategoryId;

    setError(null);
    setPendingKeywordIds((prev) => ({ ...prev, [keywordId]: true }));

    // Optimistic UI update
    setLinksByCategory((prev) => {
      const current = prev[catId] || [];
      const updated = nextLinked
        ? Array.from(new Set([...current, keywordId]))
        : current.filter((id) => id !== keywordId);
      return { ...prev, [catId]: updated };
    });

    try {
      const data = await postData('/api/category_keywords/toggle_link.php', {
        userid: userId,
        category_id: catId,
        keyword_id: keywordId,
        linked: nextLinked,
      });

      if (!data.ok) {
        throw new Error(data.error || 'Failed to update link.');
      }
    } catch (err) {
      // Revert optimistic update on failure
      setLinksByCategory((prev) => {
        const current = prev[catId] || [];
        const reverted = !nextLinked
          ? Array.from(new Set([...current, keywordId]))
          : current.filter((id) => id !== keywordId);
        return { ...prev, [catId]: reverted };
      });
      setError(err.message || 'Could not update keyword link.');
    } finally {
      setPendingKeywordIds((prev) => {
        const copy = { ...prev };
        delete copy[keywordId];
        return copy;
      });
    }
  };
  // Create a new keyword (or reuse existing) and link to the selected category
  const handleCreateAndLink = async (e) => {
    e.preventDefault();
    const trimmed = newKeywordName.trim();
    if (!trimmed || !selectedCategoryId) return;

    const catId = selectedCategoryId;
    setCreating(true);
    setError(null);

    try {
      const data = await postData('/api/category_keywords/create_and_link.php', {
        userid: userId,
        category_id: catId,
        name: trimmed,
      });

      if (data.ok && data.keyword) {
        const kwObj = {
          id: Number(data.keyword.id),
          name: data.keyword.name,
        };

        if (data.is_new) {
          setKeywords((prev) =>
            [...prev, kwObj].sort((a, b) => a.name.localeCompare(b.name))
          );
        }

        setLinksByCategory((prev) => {
          const current = prev[catId] || [];
          if (current.includes(kwObj.id)) return prev;
          return { ...prev, [catId]: [...current, kwObj.id] };
        });

        setNewKeywordName('');
      } else {
        setError(data.error || 'Failed to create and link keyword.');
      }
    } catch (err) {
      setError(err.message || 'Could not connect to the server.');
    } finally {
      setCreating(false);
    }
  };

  const selectedCategory = useMemo(
    () => categories.find((c) => c.id === selectedCategoryId) || null,
    [categories, selectedCategoryId]
  );

  const linkedIdsSet = useMemo(
    () => new Set(linksByCategory[selectedCategoryId] || []),
    [linksByCategory, selectedCategoryId]
  );

  const linkedKeywords = useMemo(
    () =>
      keywords
        .filter((kw) => linkedIdsSet.has(kw.id))
        .sort((a, b) => a.name.localeCompare(b.name)),
    [keywords, linkedIdsSet]
  );

  const filteredKeywords = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return keywords;
    return keywords.filter((kw) => kw.name.toLowerCase().includes(query));
  }, [keywords, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filteredKeywords.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedKeywords = filteredKeywords.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner color="primary" />
        <p className="mt-2 text-muted">Loading category-keyword map...</p>
      </Container>
    );
  }

  return (
    <Container className="py-4" style={{ maxWidth: '1050px' }}>
      {error && (
        <Alert color="danger" toggle={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Row className="g-4">
        {/* LEFT COLUMN: Categories */}
        <Col md="4">
          <Card className="shadow-sm">
            <CardHeader className="bg-white d-flex justify-content-between align-items-center">
              <h5 className="mb-0">Categories</h5>
              <Badge color="secondary" pill>
                {categories.length}
              </Badge>
            </CardHeader>

            {categories.length === 0 ? (
              <CardBody>
                <p className="text-muted mb-0">No categories found.</p>
              </CardBody>
            ) : (
              <ListGroup flush>
                {categories.map((cat) => {
                  const count = (linksByCategory[cat.id] || []).length;
                  const isSelected = cat.id === selectedCategoryId;

                  return (
                    <ListGroupItem
                      key={cat.id}
                      action
                      active={isSelected}
                      onClick={() => {
                        setSelectedCategoryId(cat.id);
                        setError(null);
                      }}
                      className="d-flex justify-content-between align-items-center"
                      style={{ cursor: 'pointer' }}
                    >
                      <span className="text-truncate me-2">{cat.name}</span>
                      <Badge color={isSelected ? 'light' : 'secondary'} text={isSelected ? 'dark' : undefined} pill>
                        {count}
                      </Badge>
                    </ListGroupItem>
                  );
                })}
              </ListGroup>
            )}
          </Card>
        </Col>
        {/* RIGHT COLUMN: Mapped Keywords & Checkbox Checklist */}
        <Col md="8">
          <Card className="shadow-sm">
            <CardHeader className="bg-white d-flex justify-content-between align-items-center">
              <h5 className="mb-0">
                {selectedCategory ? (
                  <>
                    Keywords for <span className="text-primary">{selectedCategory.name}</span>
                  </>
                ) : (
                  'Select a Category'
                )}
              </h5>
              {selectedCategory && (
                <Badge color="primary" pill>
                  {linkedKeywords.length} linked
                </Badge>
              )}
            </CardHeader>

            <CardBody>
              {!selectedCategory ? (
                <p className="text-muted text-center my-5">
                  Select a category on the left to view and manage its keywords.
                </p>
              ) : (
                <>
                  {/* Currently Mapped Keywords (Removable Badges) */}
                  <div className="mb-4">
                    <small className="text-uppercase text-muted fw-semibold d-block mb-2">
                      Currently Associated Keywords
                    </small>

                    {linkedKeywords.length === 0 ? (
                      <div className="p-3 bg-light rounded text-muted small">
                        No keywords linked to this category yet. Check boxes below or add a new one.
                      </div>
                    ) : (
                      <div className="d-flex flex-wrap gap-2 p-2 border rounded bg-light">
                        {linkedKeywords.map((kw) => {
                          const isBusy = Boolean(pendingKeywordIds[kw.id]);
                          return (
                            <Badge
                              key={kw.id}
                              color="primary"
                              pill
                              className="d-inline-flex align-items-center py-2 px-3 fs-6 fw-normal"
                            >
                              <span className="me-2">{kw.name}</span>
                              <button
                                type="button"
                                aria-label={`Remove ${kw.name}`}
                                disabled={isBusy}
                                onClick={() => handleToggleLink(kw.id, false)}
                                className="btn-close btn-close-white"
                                style={{ fontSize: '0.6rem' }}
                              />
                            </Badge>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Quick-Create & Link Brand New Keyword */}
                  <Form onSubmit={handleCreateAndLink} className="mb-4">
                    <small className="text-uppercase text-muted fw-semibold d-block mb-2">
                      Create & Link New Keyword
                    </small>
                    <InputGroup>
                      <Input
                        type="text"
                        placeholder={`Add new keyword to "${selectedCategory.name}"...`}
                        maxLength={100}
                        value={newKeywordName}
                        onChange={(e) => setNewKeywordName(e.target.value)}
                        disabled={creating}
                      />
                      <Button
                        color="success"
                        type="submit"
                        disabled={creating || !newKeywordName.trim()}
                      >
                        {creating ? <Spinner size="sm" /> : 'Add & Link'}
                      </Button>
                    </InputGroup>
                  </Form>

                  {/* Search Filter for All Keywords */}
                  <div className="mb-3">
                    <small className="text-uppercase text-muted fw-semibold d-block mb-2">
                      All Keywords ({keywords.length})
                    </small>
                    <InputGroup size="sm">
                      <Input
                        type="text"
                        placeholder="Filter keywords to check or uncheck..."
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
                  </div>

                  {/* Checkbox List */}
                  {filteredKeywords.length === 0 ? (
                    <p className="text-muted text-center my-4">
                      {searchTerm ? 'No keywords match your filter.' : 'No keywords available.'}
                    </p>
                  ) : (
                    <>
                      <ListGroup flush className="border-top border-bottom">
                        {paginatedKeywords.map((kw) => {
                          const isChecked = linkedIdsSet.has(kw.id);
                          const isBusy = Boolean(pendingKeywordIds[kw.id]);
                          const checkboxId = `cat-${selectedCategory.id}-kw-${kw.id}`;

                          return (
                            <ListGroupItem
                              key={kw.id}
                              tag="label"
                              htmlFor={checkboxId}
                              className="d-flex justify-content-between align-items-center mb-0"
                              style={{ cursor: isBusy ? 'wait' : 'pointer' }}
                            >
                              <div className="d-flex align-items-center">
                                <Input
                                  id={checkboxId}
                                  type="checkbox"
                                  className="me-3 mt-0"
                                  checked={isChecked}
                                  disabled={isBusy}
                                  onChange={(e) => handleToggleLink(kw.id, e.target.checked)}
                                />
                                <span className={isChecked ? 'fw-semibold text-primary' : ''}>
                                  {kw.name}
                                </span>
                              </div>

                              {isBusy && <Spinner size="sm" color="primary" />}
                            </ListGroupItem>
                          );
                        })}
                      </ListGroup>

                      {/* Pagination Controls */}
                      {totalPages > 1 && (
                        <div className="d-flex justify-content-between align-items-center mt-3">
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
                </>
              )}
            </CardBody>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}
