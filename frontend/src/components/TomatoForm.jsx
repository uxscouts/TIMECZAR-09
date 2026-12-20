import { useState, useEffect } from 'react';
import {
  Container,
  Card,
  CardBody,
  CardTitle,
  Form,
  FormGroup,
  Label,
  Input,
  Button,
  Alert,
  Spinner,
  Row,
  Col,
} from 'reactstrap';

const getTodayDate = () => new Date().toISOString().split('T')[0];

export default function TomatoForm({ userId = 1001, onTomatoCreated }) {
  // Form fields
  const [categoryId, setCategoryId] = useState('');
  const [tomatoCount, setTomatoCount] = useState(1);
  const [sessionDate, setSessionDate] = useState(getTodayDate());
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');

  // Dynamic categories & category-linked keywords
  const [categories, setCategories] = useState([]);
  const [availableKeywords, setAvailableKeywords] = useState([]);
  const [selectedKeywordIds, setSelectedKeywordIds] = useState([]);

  // UI states
  const [loadingKeywords, setLoadingKeywords] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });

  // 1. Load user's categories on mount
  useEffect(() => {
    let ignore = false;

    const fetchCategories = async () => {
      try {
        const res = await fetch(`/api/category/getcategories.php?userid=${userId}`);
        const data = await res.json();
        if (!ignore && data.ok) {
          setCategories(data.categories || []);
        }
      } catch (err) {
        console.error('Error loading categories:', err);
      }
    };

    fetchCategories();
    return () => {
      ignore = true;
    };
  }, [userId]);

  // 2. Fetch keywords linked to selected category
  useEffect(() => {
    if (!categoryId) return;

    let ignore = false;

    const fetchLinkedKeywords = async () => {
      setLoadingKeywords(true);
      try {
        const res = await fetch(
          `/api/keyword/getkeywordsbycategory.php?userid=${userId}&category_id=${categoryId}`
        );
        const data = await res.json();
        if (!ignore) {
          setAvailableKeywords(data.ok ? data.keywords || [] : []);
        }
      } catch (err) {
        console.error('Error loading linked keywords:', err);
        if (!ignore) {
          setAvailableKeywords([]);
        }
      } finally {
        if (!ignore) {
          setLoadingKeywords(false);
        }
      }
    };

    fetchLinkedKeywords();
    return () => {
      ignore = true;
    };
  }, [categoryId, userId]);

  // Handle Category dropdown change & reset keywords cleanly
  const handleCategoryChange = (e) => {
    const newCatId = e.target.value;
    setCategoryId(newCatId);
    setSelectedKeywordIds([]);
    if (!newCatId) {
      setAvailableKeywords([]);
    }
  };

  // Toggle individual keyword checkbox
  const handleKeywordToggle = (keywordId) => {
    setSelectedKeywordIds((prev) =>
      prev.includes(keywordId)
        ? prev.filter((id) => id !== keywordId)
        : [...prev, keywordId]
    );
  };

  // 3. Submit form to /backend/tomato/createtomato.php
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus({ type: '', message: '' });

    const countVal = Math.max(1, Number(tomatoCount) || 1);

    const payload = {
      userid: Number(userId),
      categoryid: categoryId ? Number(categoryId) : null,
      tomato_count: countVal,
      duration_mins: countVal * 25,
      session_date: sessionDate || getTodayDate(),
      title: title.trim() || null,
      notes: notes.trim() || null,
      keyword_ids: selectedKeywordIds,
    };

    try {
      const res = await fetch('/api/tomato/createtomato.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.ok) {
        setStatus({
          type: 'success',
          message: `Saved ${countVal} tomato${countVal > 1 ? 'es' : ''} (${countVal * 25} mins)!`,
        });
        setTitle('');
        setTomatoCount(1);
        setSessionDate(getTodayDate());
        setNotes('');
        setSelectedKeywordIds([]);
        if (onTomatoCreated) onTomatoCreated(data);
      } else {
        setStatus({
          type: 'danger',
          message: data.error || 'Failed to save Pomodoro session.',
        });
      }
    } catch (err) {
      console.error('Submit error:', err);
      setStatus({ type: 'danger', message: 'Network error while saving Pomodoro.' });
    } finally {
      setSubmitting(false);
    }
  };

  const calculatedMins = Math.max(1, Number(tomatoCount) || 1) * 25;

  return (
    <Container className="my-4" style={{ maxWidth: '720px' }}>
      <Card className="shadow-sm border-0">
        <CardBody className="p-4">
          <CardTitle tag="h4" className="mb-3 fw-bold" style={{ color: '#cd1010' }}>
            Log a Pomodoro Session
          </CardTitle>

          {status.message && (
            <Alert color={status.type} toggle={() => setStatus({ type: '', message: '' })}>
              {status.message}
            </Alert>
          )}

          <Form onSubmit={handleSubmit}>
            {/* Category Dropdown */}
            <FormGroup>
              <Label for="categorySelect" className="fw-bold">
                Category
              </Label>
              <Input
                id="categorySelect"
                type="select"
                value={categoryId}
                onChange={handleCategoryChange}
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

            {/* Dynamic Keyword Checkboxes */}
            {categoryId && (
              <FormGroup className="p-3 bg-light rounded border">
                <Label className="fw-bold d-block mb-2">
                  Keywords for this Category
                </Label>

                {loadingKeywords ? (
                  <div className="d-flex align-items-center gap-2 text-muted small">
                    <Spinner size="sm" color="danger" /> Loading keywords...
                  </div>
                ) : availableKeywords.length === 0 ? (
                  <p className="text-muted small mb-0">
                    No keywords linked to this category yet.
                  </p>
                ) : (
                  <div className="d-flex flex-wrap gap-3">
                    {availableKeywords.map((kw) => {
                      const kwId = Number(kw.id);
                      const isChecked = selectedKeywordIds.includes(kwId);
                      return (
                        <FormGroup check inline key={kwId} className="m-0">
                          <Input
                            id={`kw-${kwId}`}
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleKeywordToggle(kwId)}
                          />
                          <Label check for={`kw-${kwId}`}>
                            {kw.keyword}
                          </Label>
                        </FormGroup>
                      );
                    })}
                  </div>
                )}
              </FormGroup>
            )}

            {/* Tomatoes Count & Datepicker Row */}
            <Row>
              <Col md={6}>
                <FormGroup>
                  <Label for="tomatoCount" className="fw-bold">
                    Tomatoes (Count){' '}
                    <span className="text-muted fw-normal small">
                      ({calculatedMins} mins)
                    </span>
                  </Label>
                  <Input
                    id="tomatoCount"
                    type="number"
                    min={1}
                    max={48}
                    required
                    value={tomatoCount}
                    onChange={(e) => setTomatoCount(e.target.value)}
                  />
                </FormGroup>
              </Col>

              <Col md={6}>
                <FormGroup>
                  <Label for="sessionDate" className="fw-bold">
                    Date
                  </Label>
                  <Input
                    id="sessionDate"
                    type="date"
                    required
                    value={sessionDate}
                    onChange={(e) => setSessionDate(e.target.value)}
                  />
                </FormGroup>
              </Col>
            </Row>

            {/* Title */}
            <FormGroup>
              <Label for="tomatoTitle" className="fw-bold">
                Session Title
              </Label>
              <Input
                id="tomatoTitle"
                type="text"
                maxLength={100}
                placeholder="e.g., Build Reactstrap Pomodoro form"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </FormGroup>

            {/* Notes */}
            <FormGroup>
              <Label for="tomatoNotes" className="fw-bold">
                Notes
              </Label>
              <Input
                id="tomatoNotes"
                type="textarea"
                rows={3}
                placeholder="What did you accomplish?"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </FormGroup>

            <Button
              type="submit"
              disabled={submitting}
              className="w-100 fw-bold"
              style={{ backgroundColor: '#cd1010', borderColor: '#cd1010' }}
            >
              {submitting ? 'Saving...' : 'SAVE POMODORO'}
            </Button>
          </Form>
        </CardBody>
      </Card>
    </Container>
  );
}
