import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from "../api/api";
import { useTheme } from "../context/ThemeContext";
import BackgroundWrapper from './BackgroundWrapper';

const MyTrips = () => {
  const theme = useTheme();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchTrips();
  }, []);

  const fetchTrips = async () => {
    try {
      const response = await api.get('/trips/my-trips');
      const sortedTrips = response.data.reverse();
      setTrips(sortedTrips);
    } catch (err) {
      console.error(err);
      setError('Failed to load your trips. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleViewTrip = (trip) => {
    navigate('/trip-result', {
      state: {
        itinerary: trip.itinerary,
        destination: trip.destination,
        packing_list: trip.packing_list,
        budget_breakdown: trip.budget_breakdown,
        local_tips: trip.local_tips,
        local_food: trip.local_food
      }
    });
  };

  const handleDeleteTrip = async (e, tripId) => {
    e.stopPropagation();
    if (window.confirm("Are you sure you want to delete this trip?")) {
      try {
        await api.delete(`/trips/${tripId}`);
        setTrips(trips.filter(t => t.id !== tripId));
      } catch (err) {
        alert("Failed to delete trip");
      }
    }
  };

  if (loading) {
    return (
      <BackgroundWrapper>
        <div className="min-h-screen flex items-center justify-center">
          <p className="text-white text-xl animate-pulse font-bold">Loading your adventures...</p>
        </div>
      </BackgroundWrapper>
    );
  }

  return (
    <BackgroundWrapper>
      <div className="min-h-screen font-sans pb-12">

        <div className="p-8 flex flex-col md:flex-row justify-between items-center max-w-7xl mx-auto gap-4">
          <div>
            <h1 className="text-4xl font-black text-white tracking-tight flex items-center gap-3">
              My Journeys 🌍
            </h1>
            <p className="text-blue-100 mt-2 font-medium">Your collection of dream destinations</p>
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            className={`${theme.colors.secondary_btn} px-6 py-2.5 ${theme.radius_sm} font-bold transition shadow-lg`}
          >
            + Plan New Trip
          </button>
        </div>

        <div className="max-w-7xl mx-auto px-8">

          {error && (
            <div className={`bg-red-500/20 text-white p-4 ${theme.radius_sm} mb-6 border border-red-500/30`}>
              {error}
            </div>
          )}

          {trips.length === 0 && !error ? (
            <div className={`text-center py-20 ${theme.colors.card_bg} ${theme.radius}`}>
              <div className="text-6xl mb-4">🧳</div>
              <h2 className="text-2xl font-bold text-white mb-2">No trips saved yet</h2>
              <p className="text-blue-100 mb-6">Go back to the dashboard to create your first itinerary!</p>
              <button
                onClick={() => navigate('/dashboard')}
                className={`${theme.colors.primary_btn} rounded-full shadow-xl`}
              >
                Start Planning
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {trips.map((trip) => (
                <div
                  key={trip.id}
                  onClick={() => handleViewTrip(trip)}
                  className={`${theme.colors.card_bg} ${theme.radius} p-6 shadow-xl cursor-pointer hover:-translate-y-2 transition-all duration-300 relative overflow-hidden group`}
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/20 rounded-full blur-3xl -mr-16 -mt-16 opacity-50"></div>

                  <div className="relative z-10">
                    <div className="flex justify-between items-start mb-4">
                      <div className={`bg-white/10 ${theme.colors.highlight_text} border border-white/20 px-3 py-1 ${theme.radius_xs} text-xs font-black uppercase tracking-wider`}>
                        SAVED TRIP
                      </div>
                      <button
                        onClick={(e) => handleDeleteTrip(e, trip.id)}
                        className="text-white/40 hover:text-red-400 font-bold px-2 text-lg transition-colors"
                        title="Delete Trip"
                      >
                        ✕
                      </button>
                    </div>

                    <h3 className={`text-2xl font-black ${theme.colors.card_text} mb-2 truncate`}>
                      {trip.destination}
                    </h3>

                    <div className={`flex items-center gap-2 ${theme.colors.card_subtext} text-sm mb-6`}>
                      <span>📅</span>
                      <span>Created: {new Date(trip.created_at || Date.now()).toLocaleDateString()}</span>
                    </div>

                    <div className="flex items-center justify-between border-t border-white/10 pt-4">
                      <span className={`text-sm font-bold ${theme.colors.card_subtext} group-hover:${theme.colors.highlight_text} transition`}>
                        View Itinerary
                      </span>
                      <div className={`w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white group-hover:bg-white/20 transition`}>
                        ➜
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </BackgroundWrapper>
  );
};

export default MyTrips;