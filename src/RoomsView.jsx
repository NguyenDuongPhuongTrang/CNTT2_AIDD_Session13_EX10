import {useEffect, useState} from 'react';
import {parseMinCapacity} from './capacity.js';
import DateField from './DateField.jsx';

export default function RoomsView({onBookRoom}) {
  const [date, setDate] = useState('2027-03-15');
  const [minCapacity, setMinCapacity] = useState('');
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const parsedCapacity = parseMinCapacity(minCapacity);
  const normalizedCapacity = parsedCapacity.ok && parsedCapacity.value !== null ? String(parsedCapacity.value) : '';
  const validationError = parsedCapacity.ok ? '' : parsedCapacity.error;

  useEffect(() => {
    if (!parsedCapacity.ok) {
      setRooms([]);
      setLoading(false);
      setError(validationError);
      return undefined;
    }

    const controller = new AbortController();
    let cancelled = false;
    setLoading(true);
    setError('');

    const params = new URLSearchParams({date});
    if (normalizedCapacity !== '') params.set('minCapacity', normalizedCapacity);

    fetch(`/api/rooms?${params.toString()}`, {signal: controller.signal})
      .then(async (response) => {
        const data = await response.json().catch(() => null);
        if (!response.ok) {
          throw new Error(data?.error || 'Không tải được danh sách phòng');
        }
        if (!Array.isArray(data)) {
          throw new Error('Dữ liệu phòng họp không hợp lệ');
        }
        return data;
      })
      .then((data) => {
        if (!cancelled) setRooms(data);
      })
      .catch((err) => {
        if (err?.name === 'AbortError') return;
        if (!cancelled) {
          setRooms([]);
          setError(err.message || 'Không tải được danh sách phòng');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [date, normalizedCapacity, parsedCapacity.ok, validationError]);

  const errorId = 'rooms-filter-error';

  return (
    <section className="page-section">
      <h1 className="page-title">Phòng họp</h1>

      <div className="filter-bar">
        <DateField
          value={date}
          onChange={setDate}
          prefix="Ngày: "
          className="date-pill"
          ariaLabel="Lọc theo ngày"
        />
        <label className="capacity-filter">
          <span className="capacity-filter-label">Số người dự họp:</span>
          <input
            type="text"
            inputMode="numeric"
            className="capacity-input"
            value={minCapacity}
            onChange={(event) => setMinCapacity(event.target.value)}
            placeholder="Tất cả"
            aria-invalid={Boolean(validationError)}
            aria-describedby={error ? errorId : undefined}
          />
        </label>
      </div>

      {error && (
        <p id={errorId} className="feedback error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="muted-text" role="status">
          Đang tải danh sách phòng...
        </p>
      ) : error ? null : rooms.length === 0 ? (
        <p className="muted-text" role="status">
          Không có phòng nào đáp ứng sức chứa yêu cầu.
        </p>
      ) : (
        <div className="card-grid">
          {rooms.map((room) => {
            const slots = room.bookedSlots || [];
            return (
              <article key={room.id} className="card">
                <h2 className="card-title">{room.name}</h2>
                <p className="card-meta">Sức chứa: {room.capacity} người</p>
                <div className="slot-list">
                  {slots.length === 0 ? (
                    <p className="slot-empty">Còn trống cả ngày</p>
                  ) : (
                    slots.map((slot, index) => (
                      <p key={`${slot.startTime}-${slot.endTime}-${index}`} className="slot-booked">
                        {slot.startTime}–{slot.endTime} đã đặt
                      </p>
                    ))
                  )}
                </div>
                <div className="card-actions">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => onBookRoom(String(room.id), date)}
                  >
                    Đặt phòng này
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
