
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Pencil,
  Trash2,
  Users,
  CalendarDays,
  MapPin,
  Ticket,
  ArrowLeft,
  X,
  RefreshCw,
} from 'lucide-react';
import api from '../services/api';

const initialForm = {
  eventCode: '',
  name: '',
  venue: '',
  category: 'conference',
  date: '',
  ticketPrice: '',
  seatsAvailable: '',
};

// Convert UTC date to local datetime-local input format
const toLocalDateTime = (date) => {
  const d = new Date(date);
  const offset = d.getTimezoneOffset() * 60000;

  return new Date(d.getTime() - offset)
    .toISOString()
    .slice(0, 16);
};

// Get current local date and time
const getCurrentLocalDateTime = () => {
  return toLocalDateTime(new Date());
};

function Admin() {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);

  const [addingSeatsId, setAddingSeatsId] = useState(null);
  const [seatsToAdd, setSeatsToAdd] = useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  // Load events
  const loadEvents = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('/events');

      const data =
        response.data.events ||
        response.data.data ||
        response.data;

      setEvents(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to load events.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  // Handle form inputs
  const handleChange = (e) => {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  // Reset form
  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  // Create or update event
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setNotice('');

    // Validate event date
    if (!form.date) {
      setError('Please select an event date and time.');
      return;
    }

    const selectedDate = new Date(form.date);

    if (
      Number.isNaN(selectedDate.getTime()) ||
      selectedDate <= new Date()
    ) {
      setError(
        'Event date and time must be in the future.'
      );
      return;
    }

    // Validate price and seats
    if (
      form.ticketPrice === '' ||
      !Number.isFinite(Number(form.ticketPrice)) ||
      Number(form.ticketPrice) < 0
    ) {
      setError('Enter a valid ticket price.');
      return;
    }

    if (
      form.seatsAvailable === '' ||
      !Number.isInteger(Number(form.seatsAvailable)) ||
      Number(form.seatsAvailable) < 0
    ) {
      setError('Enter a valid number of available seats.');
      return;
    }

    setSaving(true);

    try {
      const payload = {
        ...form,
        date: selectedDate.toISOString(),
        ticketPrice: Number(form.ticketPrice),
        seatsAvailable: Number(form.seatsAvailable),
      };

      if (editingId) {
        await api.put(`/events/${editingId}`, payload);
        setNotice('Event updated successfully.');
      } else {
        await api.post('/events', payload);
        setNotice('Event created successfully.');
      }

      resetForm();
      await loadEvents();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Could not save event.'
      );
    } finally {
      setSaving(false);
    }
  };

  // Edit event
  const handleEdit = (event) => {
    setEditingId(event._id);

    setForm({
      eventCode: event.eventCode,
      name: event.name,
      venue: event.venue,
      category: event.category,
      date: toLocalDateTime(event.date),
      ticketPrice: event.ticketPrice,
      seatsAvailable: event.seatsAvailable,
    });

    setError('');
    setNotice('');

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  // Delete event
  const handleDelete = async (id) => {
    if (
      !window.confirm(
        'Are you sure you want to delete this event?'
      )
    ) {
      return;
    }

    setError('');
    setNotice('');

    try {
      await api.delete(`/events/${id}`);

      setNotice('Event deleted successfully.');

      await loadEvents();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Could not delete event.'
      );
    }
  };

  // Add seats
  const handleAddSeats = async (eventId) => {
    const seats = Number(seatsToAdd);

    if (!Number.isInteger(seats) || seats < 1) {
      setError('Enter a valid number of seats.');
      return;
    }

    setError('');
    setNotice('');

    try {
      await api.post(
        `/events/${eventId}/add-seats`,
        { seats }
      );

      setNotice('Seats added successfully.');

      setAddingSeatsId(null);
      setSeatsToAdd('');

      await loadEvents();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Could not add seats.'
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">

      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div>
            <h1 className="text-2xl font-bold">
              Admin Dashboard
            </h1>

            <p className="text-sm text-slate-400">
              Manage events and ticket availability
            </p>
          </div>

          <Link
            to="/"
            className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800"
          >
            <ArrowLeft size={16} />
            Back to Events
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-6 py-8">

        {/* Messages */}
        {notice && (
          <div className="rounded-lg border border-green-700 bg-green-950/50 p-4 text-green-300">
            {notice}
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-red-700 bg-red-950/50 p-4 text-red-300">
            {error}
          </div>
        )}

        {/* Create / Edit Event */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">
                {editingId ? 'Edit Event' : 'Create New Event'}
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                Enter the event details below.
              </p>
            </div>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="flex items-center gap-2 text-sm text-slate-400 hover:text-white"
              >
                <X size={16} />
                Cancel edit
              </button>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="grid gap-5 md:grid-cols-2"
          >

            {/* Event Code */}
            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Event Code
              </label>

              <input
                name="eventCode"
                value={form.eventCode}
                onChange={handleChange}
                required
                disabled={Boolean(editingId)}
                placeholder="EVT002"
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-indigo-500 disabled:opacity-50"
              />
            </div>

            {/* Event Name */}
            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Event Name
              </label>

              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                placeholder="Enter event name"
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-indigo-500"
              />
            </div>

            {/* Venue */}
            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Venue
              </label>

              <input
                name="venue"
                value={form.venue}
                onChange={handleChange}
                required
                placeholder="Enter venue"
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-indigo-500"
              />
            </div>

            {/* Category */}
            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Category
              </label>

              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-indigo-500"
              >
                <option value="concert">Concert</option>
                <option value="conference">Conference</option>
                <option value="sports">Sports</option>
                <option value="theatre">Theatre</option>
              </select>
            </div>

            {/* Date and Time */}
            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Date and Time
              </label>

              <input
                type="datetime-local"
                name="date"
                value={form.date}
                onChange={handleChange}
                min={getCurrentLocalDateTime()}
                required
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-indigo-500"
              />

              <p className="mt-1 text-xs text-slate-500">
                Select a future date and time.
              </p>
            </div>

            {/* Ticket Price */}
            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Ticket Price (₹)
              </label>

              <input
                type="number"
                name="ticketPrice"
                min="0"
                value={form.ticketPrice}
                onChange={handleChange}
                required
                placeholder="1500"
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-indigo-500"
              />
            </div>

            {/* Available Seats */}
            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Available Seats
              </label>

              <input
                type="number"
                name="seatsAvailable"
                min="0"
                step="1"
                value={form.seatsAvailable}
                onChange={handleChange}
                required
                placeholder="200"
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 font-medium hover:bg-indigo-500 disabled:opacity-50"
              >
                <Plus size={18} />

                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Update Event'
                    : 'Create Event'}
              </button>
            </div>

          </form>
        </section>

        {/* Manage Events */}
        <section>

          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">
                Manage Events
              </h2>

              <p className="text-sm text-slate-400">
                {events.length} event(s) found
              </p>
            </div>

            <button
              type="button"
              onClick={loadEvents}
              className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>

          {loading ? (
            <p className="py-10 text-center text-slate-400">
              Loading events...
            </p>
          ) : events.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-10 text-center text-slate-400">
              No events found. Create your first event above.
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">

              {events.map((event) => (
                <div
                  key={event._id}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-5"
                >

                  <div className="mb-4 flex items-start justify-between gap-3">
                    <div>
                      <span className="rounded-md bg-indigo-500/10 px-2 py-1 text-xs capitalize text-indigo-300">
                        {event.category}
                      </span>

                      <h3 className="mt-3 text-lg font-semibold">
                        {event.name}
                      </h3>

                      <p className="text-sm text-slate-500">
                        {event.eventCode}
                      </p>
                    </div>

                    <span className="text-lg font-bold text-indigo-300">
                      ₹{event.ticketPrice}
                    </span>
                  </div>

                  <div className="space-y-2 text-sm text-slate-400">

                    <p className="flex items-center gap-2">
                      <MapPin size={15} />
                      {event.venue}
                    </p>

                    <p className="flex items-center gap-2">
                      <CalendarDays size={15} />
                      {new Date(event.date).toLocaleString('en-IN')}
                    </p>

                    <p className="flex items-center gap-2">
                      <Ticket size={15} />
                      {event.seatsAvailable} seats available
                    </p>

                  </div>

                  <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-800 pt-4">

                    <button
                      type="button"
                      onClick={() => handleEdit(event)}
                      className="flex items-center gap-2 rounded-lg bg-blue-600/20 px-3 py-2 text-sm text-blue-300 hover:bg-blue-600/30"
                    >
                      <Pencil size={15} />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setAddingSeatsId(
                          addingSeatsId === event._id
                            ? null
                            : event._id
                        );

                        setSeatsToAdd('');
                        setError('');
                      }}
                      className="flex items-center gap-2 rounded-lg bg-green-600/20 px-3 py-2 text-sm text-green-300 hover:bg-green-600/30"
                    >
                      <Users size={15} />
                      Add Seats
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(event._id)}
                      className="flex items-center gap-2 rounded-lg bg-red-600/20 px-3 py-2 text-sm text-red-300 hover:bg-red-600/30"
                    >
                      <Trash2 size={15} />
                      Delete
                    </button>

                  </div>

                  {/* Add Seats Form */}
                  {addingSeatsId === event._id && (
                    <div className="mt-4 flex flex-wrap gap-2">

                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={seatsToAdd}
                        onChange={(e) =>
                          setSeatsToAdd(e.target.value)
                        }
                        placeholder="Number of seats"
                        className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          handleAddSeats(event._id)
                        }
                        className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium hover:bg-green-500"
                      >
                        Add
                      </button>

                    </div>
                  )}

                </div>
              ))}

            </div>
          )}

        </section>
      </main>
    </div>
  );
}

export default Admin;
