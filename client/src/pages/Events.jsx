
import { useEffect, useState } from 'react';
import { Search, CalendarDays, MapPin, Ticket, RefreshCw, LogOut } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const initialFilters = {
  name: '',
  venue: '',
  category: '',
  startDate: '',
  endDate: '',
  minPrice: '',
  maxPrice: ''
};

function Events() {
  const [events, setEvents] = useState([]);
  const [filters, setFilters] = useState(initialFilters);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { user, logout } = useAuth();

  const loadEvents = async (searchFilters = null) => {
    try {
      setLoading(true);
      setError('');

      let response;

      if (searchFilters) {
        const params = Object.fromEntries(
          Object.entries(searchFilters).filter(
            ([, value]) => value !== ''
          )
        );

        response = await api.get('/events/search', { params });
      } else {
        response = await api.get('/events');
      }

      const result = response.data.events || response.data.data || response.data;
      setEvents(Array.isArray(result) ? result : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load events. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const handleChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    loadEvents(filters);
  };

  const handleReset = () => {
    setFilters(initialFilters);
    loadEvents();
  };

  const formatDate = (date) =>
    new Date(date).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short'
    });

  const hasStarted = (date) => new Date(date) <= new Date();

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-indigo-700">
              Evently
            </h1>
            <p className="text-xs text-slate-500">
              Discover your next experience
            </p>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden text-sm text-slate-600 sm:block">
              Welcome, {user?.name || 'User'}
            </span>
            <button
              onClick={logout}
              className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-10">
        <section className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-indigo-600">
            Explore events
          </p>
          <h2 className="text-3xl font-bold text-slate-900">
            Find experiences worth remembering.
          </h2>
          <p className="mt-2 text-slate-500">
            Discover upcoming concerts, conferences, sports and theatre events.
          </p>
        </section>

        <form
          onSubmit={handleSearch}
          className="mb-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="mb-5 flex items-center gap-2">
            <Search className="text-indigo-600" size={20} />
            <h3 className="font-semibold text-slate-800">Search and filter</h3>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <input
              name="name"
              value={filters.name}
              onChange={handleChange}
              placeholder="Event name"
              className="rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-indigo-500"
            />

            <input
              name="venue"
              value={filters.venue}
              onChange={handleChange}
              placeholder="Venue"
              className="rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-indigo-500"
            />

            <select
              name="category"
              value={filters.category}
              onChange={handleChange}
              className="rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
            >
              <option value="">All categories</option>
              <option value="concert">Concert</option>
              <option value="conference">Conference</option>
              <option value="sports">Sports</option>
              <option value="theatre">Theatre</option>
            </select>

            <div>
              <label className="mb-1 block text-xs text-slate-500">From date</label>
              <input
                type="date"
                name="startDate"
                value={filters.startDate}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-500">To date</label>
              <input
                type="date"
                name="endDate"
                value={filters.endDate}
                onChange={handleChange}
                min={filters.startDate || undefined}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                name="minPrice"
                min="0"
                value={filters.minPrice}
                onChange={handleChange}
                placeholder="Min price"
                className="min-w-0 rounded-lg border border-slate-300 px-3 py-3 text-sm"
              />
              <input
                type="number"
                name="maxPrice"
                min="0"
                value={filters.maxPrice}
                onChange={handleChange}
                placeholder="Max price"
                className="min-w-0 rounded-lg border border-slate-300 px-3 py-3 text-sm"
              />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="submit"
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Search size={16} />
              Search events
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-2 rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              <RefreshCw size={15} />
              Reset
            </button>
          </div>
        </form>

        <section>
          <div className="mb-5 flex items-center justify-between">
            <h3 className="text-xl font-bold text-slate-900">
              Upcoming events
            </h3>
            <span className="text-sm text-slate-500">
              {events.length} {events.length === 1 ? 'event' : 'events'} found
            </span>
          </div>

          {loading && (
            <p className="py-12 text-center text-slate-500">
              Loading events...
            </p>
          )}

          {!loading && error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
              {error}
              <button
                onClick={() => loadEvents()}
                className="ml-3 font-semibold underline"
              >
                Try again
              </button>
            </div>
          )}

          {!loading && !error && events.length === 0 && (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center">
              <CalendarDays className="mx-auto mb-3 text-slate-400" size={32} />
              <h4 className="font-semibold text-slate-700">No events found</h4>
              <p className="mt-1 text-sm text-slate-500">
                Try changing your search filters.
              </p>
            </div>
          )}

          {!loading && !error && events.length > 0 && (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => {
                const started = hasStarted(event.date);
                const soldOut = event.seatsAvailable <= 0;

                return (
                  <article
                    key={event._id}
                    className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                  >
                    <div className="mb-4 flex items-start justify-between gap-3">
                      <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold capitalize text-indigo-700">
                        {event.category}
                      </span>

                      <span className="text-xs text-slate-400">
                        {event.eventCode}
                      </span>
                    </div>

                    <h4 className="text-lg font-bold text-slate-900">
                      {event.name}
                    </h4>

                    <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                      <MapPin size={16} />
                      {event.venue}
                    </p>

                    <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                      <CalendarDays size={16} />
                      {formatDate(event.date)}
                    </p>

                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                      <div>
                        <p className="text-xs text-slate-500">Ticket price</p>
                        <p className="text-lg font-bold text-slate-900">
                          ₹{event.ticketPrice}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-xs text-slate-500">Available seats</p>
                        <p className="font-semibold text-slate-700">
                          {event.seatsAvailable}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={soldOut || started}
                      className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                    >
                      <Ticket size={16} />
                      {started ? 'Event started' : soldOut ? 'Sold out' : 'Booking coming next'}
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Events;
