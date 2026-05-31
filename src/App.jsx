import { useState, useEffect } from 'react';
import { roomService } from './services/api';
import { INITIAL_ROOM_STATE } from './constants/roomConstants';

function App() {
  const [rooms, setRooms] = useState([]);
  const [formData, setFormData] = useState(INITIAL_ROOM_STATE);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState({ message: '', type: '' });

  // Helper for triggering temporary UI alerts
  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification({ message: '', type: '' }), 4000);
  };

  // Fetch Rooms
  const fetchRooms = async () => {
    setLoading(true);
    try {
      const response = await roomService.getAll();
      setRooms(response.data);
    } catch (error) {
      console.error("Error fetching rooms:", error);
      showNotification("Failed to load rooms.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Create or Update Room
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingId) {
        const response = await roomService.update(editingId, formData);
        showNotification(response.data.message || "Room updated successfully!");
        setEditingId(null);
      } else {
        const response = await roomService.create(formData);
        showNotification(response.data.message || "Room added successfully!");
      }
      setFormData(INITIAL_ROOM_STATE);
      fetchRooms();
    } catch (error) {
      const errorMsg = error.response?.data?.message || "Something went wrong!";
      showNotification(errorMsg, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (room) => {
    setEditingId(room.id);
    setFormData({
      room_number: room.room_number,
      room_type: room.room_type,
      capacity: room.capacity,
      price: room.price
    });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData(INITIAL_ROOM_STATE);
  };

  // Delete Room
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this room?")) return;
    
    setLoading(true);
    try {
      const response = await roomService.delete(id);
      showNotification(response.data.message || "Room deleted successfully!");
      fetchRooms();
    } catch (error) {
      console.error("Error deleting room:", error);
      showNotification("Failed to delete room.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black p-4 sm:p-8 text-slate-100 antialiased selection:bg-indigo-500/30">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header Block */}
        <header className="relative py-6 px-8 rounded-2xl bg-slate-900/40 border border-slate-800/60 backdrop-blur-xl shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
              Hostel Management System
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 font-medium">Manage and track your accommodation directory efficiently</p>
          </div>
          <div className="flex items-center gap-2 bg-slate-950/60 border border-slate-800/80 px-4 py-2 rounded-xl text-xs font-semibold text-slate-300">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            System Live
          </div>
        </header>
        
        {/* Alerts & Notifications */}
        {notification.message && (
          <div className={`border p-4 rounded-xl shadow-xl backdrop-blur-md transition-all duration-300 ${
            notification.type === 'error' 
              ? 'bg-rose-950/30 border-rose-800/50 text-rose-300' 
              : 'bg-emerald-950/30 border-emerald-800/50 text-emerald-300'
          }`}>
            <div className="flex items-center gap-3">
              <span className={`h-2 w-2 rounded-full ${notification.type === 'error' ? 'bg-rose-500' : 'bg-emerald-500'}`} />
              <p className="text-sm font-semibold tracking-wide">{notification.message}</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* Form Card */}
          <section className="bg-slate-900/40 border border-slate-800/60 backdrop-blur-xl p-6 rounded-2xl shadow-2xl relative">
            <div className="absolute -top-px left-10 right-10 h-px bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent"></div>
            <h2 className="text-lg font-bold tracking-wide text-white mb-6 flex items-center gap-2">
              <span className={`h-1.5 w-1.5 rounded-full ${editingId ? 'bg-amber-400 shadow-[0_0_8px_#fbbf24]' : 'bg-indigo-400 shadow-[0_0_8px_#818cf8]'}`} />
              {editingId ? "Modify Room Details" : "Register New Room"}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-1.5">Room Number</label>
                <input type="text" name="room_number" value={formData.room_number} onChange={handleChange} required className="w-full p-3 bg-slate-950/80 border border-slate-800 rounded-xl text-white placeholder-slate-700 focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 outline-none transition-all font-medium text-sm" placeholder="e.g. 101-A" />
              </div>
              
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-1.5">Room Type</label>
                <div className="relative">
                  <select name="room_type" value={formData.room_type} onChange={handleChange} className="w-full p-3 bg-slate-950/80 border border-slate-800 rounded-xl text-white focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 outline-none transition-all font-medium text-sm appearance-none cursor-pointer">
                    <option value="Non-AC">Non-AC</option>
                    <option value="AC">AC</option>
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none text-xs">▼</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-1.5">Capacity</label>
                  <input type="number" name="capacity" value={formData.capacity} onChange={handleChange} min="1" required className="w-full p-3 bg-slate-950/80 border border-slate-800 rounded-xl text-white focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 outline-none transition-all font-medium text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-1.5">Price ($)</label>
                  <input type="number" name="price" value={formData.price} onChange={handleChange} min="0" required className="w-full p-3 bg-slate-950/80 border border-slate-800 rounded-xl text-white placeholder-slate-700 focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 outline-none transition-all font-medium text-sm" placeholder="0.00" />
                </div>
              </div>

              <div className="pt-4 space-y-2.5">
                <button type="submit" disabled={loading} className={`w-full text-white py-3 px-4 rounded-xl transition-all font-semibold text-sm tracking-wide shadow-lg disabled:opacity-40 disabled:cursor-not-allowed ${
                  editingId 
                    ? 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 shadow-amber-950/40' 
                    : 'bg-gradient-to-r from-indigo-600 to-violet-700 hover:from-indigo-500 hover:to-violet-600 shadow-indigo-950/40'
                }`}>
                  {loading ? "Processing..." : editingId ? "Update Room" : "Save Room"}
                </button>
                {editingId && (
                  <button type="button" onClick={handleCancelEdit} className="w-full bg-slate-950/40 text-slate-400 border border-slate-800/80 py-3 px-4 rounded-xl hover:bg-slate-900 hover:text-white transition-all font-semibold text-sm tracking-wide">
                    Cancel Selection
                  </button>
                )}
              </div>
            </form>
          </section>

          {/* Directory Table Card */}
          <section className="lg:col-span-2 bg-slate-900/40 border border-slate-800/60 backdrop-blur-xl rounded-2xl shadow-2xl overflow-hidden relative">
            <div className="absolute -top-px left-10 right-10 h-px bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent"></div>
            <div className="p-6 border-b border-slate-800/60 flex justify-between items-center bg-slate-950/20">
              <h2 className="text-lg font-bold tracking-wide text-white">Room Directory</h2>
              {loading && (
                <span className="text-[11px] text-indigo-400 bg-indigo-950/60 border border-indigo-900/50 px-2.5 py-1 rounded-lg animate-pulse font-bold tracking-widest uppercase">
                  Syncing...
                </span>
              )}
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-950/40 border-b border-slate-800/60">
                    <th className="py-4 px-6 text-xs font-bold uppercase tracking-widest text-slate-400">Room #</th>
                    <th className="py-4 px-6 text-xs font-bold uppercase tracking-widest text-slate-400">Type</th>
                    <th className="py-4 px-6 text-xs font-bold uppercase tracking-widest text-slate-400">Capacity</th>
                    <th className="py-4 px-6 text-xs font-bold uppercase tracking-widest text-slate-400">Price</th>
                    <th className="py-4 px-6 text-xs font-bold uppercase tracking-widest text-slate-400 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40">
                  {rooms.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="py-16 px-6 text-center text-slate-500 text-sm font-medium tracking-wide">
                        {loading ? "Loading data..." : "No records found in directory."}
                      </td>
                    </tr>
                  ) : (
                    rooms.map((room) => (
                      <tr key={room.id} className="hover:bg-slate-950/30 transition-colors group">
                        <td className="py-4 px-6 text-sm font-bold text-white group-hover:text-indigo-400 transition-colors">{room.room_number}</td>
                        <td className="py-4 px-6 text-sm">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold tracking-wider ${
                            room.room_type === 'AC' 
                              ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' 
                              : 'bg-slate-800/80 text-slate-400 border border-slate-700/50'
                          }`}>
                            {room.room_type}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-sm text-slate-300 font-medium">{room.capacity} {room.capacity > 1 ? 'Beds' : 'Bed'}</td>
                        <td className="py-4 px-6 text-sm font-semibold text-emerald-400">${parseFloat(room.price).toFixed(2)}</td>
                        <td className="py-4 px-6 text-sm text-right space-x-2 whitespace-nowrap">
                          <button onClick={() => handleEdit(room)} className="text-xs bg-slate-950/40 hover:bg-amber-500/10 text-slate-400 hover:text-amber-400 px-3 py-1.5 rounded-lg border border-slate-800 hover:border-amber-500/30 font-bold transition-all">
                            Edit
                          </button>
                          <button onClick={() => handleDelete(room.id)} className="text-xs bg-slate-950/40 hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 px-3 py-1.5 rounded-lg border border-slate-800 hover:border-rose-500/30 font-bold transition-all">
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default App;