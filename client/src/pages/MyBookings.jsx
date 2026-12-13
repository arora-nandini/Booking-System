
import { useEffect, useState } from 'react';
import { ArrowLeft, CalendarDays, MapPin, Ticket, XCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  const navigate = useNavigate();

  const loadBookings = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('/bookings/me');
      setBookings(response.data.bookings || []);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load your bookings.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleCancel = async (bookingId) => {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this booking?'
    );

    if (!confirmed) return;

    try {
      setCancellingId(bookingId);
      setError('');
      setNotice('');

      const response = await api.post(`/bookings/${bookingId}/cancel`);

      setBookings((previous) =>
        previous.map((booking) =>
          booking._id === bookingId
            ? { ...booking, status: response.data.booking.status }
            : booking
        )
      );

      setNotice('Your booking has been cancelled successfully. Seats have been restored.');
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to cancel this booking.'
      );
    } finally {
      setCancellingId(null);
    }
  };

  const formatDate = (date) =>
    new Date(date).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short'
    });

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <h1 className="text-2xl font-bold text-indigo-700">Book My Event</h1>
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium hover:bg-slate-50"
          >
            <ArrowLeft size={16} />
            Back to events
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        <section className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
            Your activity
          </p>
          <h2 className="mt-2 text-3xl font-bold text-slate-900">
            My Bookings
          </h2>
          <p className="mt-2 text-slate-500">
            View and manage your event ticket bookings.
          </p>
        </section>

        {notice && (
          <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            {notice}
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading && (
          <p className="py-12 text-center text-slate-500">
            Loading your bookings...
          </p>
        )}

        {!loading && bookings.length === 0 && !error && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
            <Ticket className="mx-auto mb-3 text-slate-400" size={36} />
            <h3 className="font-semibold text-slate-800">
              No bookings yet
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Explore upcoming events and book your tickets.
            </p>
            <button
              onClick={() => navigate('/')}
              className="mt-5 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Explore events
            </button>
          </div>
        )}

        {!loading && bookings.length > 0 && (
          <div className="space-y-4">
            {bookings.map((booking) => {
              const event = booking.event;
              const canCancel =
                booking.status === 'confirmed' &&
                event &&
                new Date(event.date) > new Date();

              return (
                <article
                  key={booking._id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row">
                    <div>
                      <div className="mb-3 flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold capitalize text-indigo-700">
                          {event?.category || 'Event'}
                        </span>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            booking.status === 'confirmed'
                              ? 'bg-green-50 text-green-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {booking.status}
                        </span>
                      </div>

                      <h3 className="text-xl font-bold text-slate-900">
                        {event?.name || 'Event details unavailable'}
                      </h3>

                      {event && (
                        <>
                          <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                            <MapPin size={16} />
                            {event.venue}
                          </p>
                          <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                            <CalendarDays size={16} />
                            {formatDate(event.date)}
                          </p>
                        </>
                      )}
                    </div>

                    <div className="min-w-44 rounded-xl bg-slate-50 p-4">
                      <p className="text-xs text-slate-500">Tickets</p>
                      <p className="text-lg font-bold text-slate-900">
                        {booking.tickets}
                      </p>

                      <p className="mt-3 text-xs text-slate-500">Total paid</p>
                      <p className="text-xl font-bold text-indigo-700">
                        ₹{booking.totalPrice}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                    <p className="text-xs text-slate-500">
                      Booked on: {formatDate(booking.bookingDate)}
                    </p>

                    {canCancel && (
                      <button
                        onClick={() => handleCancel(booking._id)}
                        disabled={cancellingId === booking._id}
                        className="flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                      >
                        <XCircle size={16} />
                        {cancellingId === booking._id
                          ? 'Cancelling...'
                          : 'Cancel booking'}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

export default MyBookings;
