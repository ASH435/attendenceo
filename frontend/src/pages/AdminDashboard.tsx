import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { Settings, Plus, Map, Trash2, Check, X, Clock, Camera as CameraIcon, MapPin } from 'lucide-react';

const AdminDashboard = () => {
  const [isAdding, setIsAdding] = useState(false);
  const [newFence, setNewFence] = useState({ name: '', latitude: '', longitude: '', radius: '100' });
  const token = localStorage.getItem('token');
  const queryClient = useQueryClient();

  const { data: geofences, isLoading: fencesLoading } = useQuery({
    queryKey: ['geofences'],
    queryFn: async () => {
      const response = await axios.get('http://localhost:5000/api/geofence', {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    },
  });

  const addMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await axios.post('http://localhost:5000/api/geofence', data, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['geofences'] });
      setIsAdding(false);
      setNewFence({ name: '', latitude: '', longitude: '', radius: '100' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await axios.delete(`http://localhost:5000/api/geofence/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['geofences'] });
    },
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addMutation.mutate({
      ...newFence,
      latitude: parseFloat(newFence.latitude),
      longitude: parseFloat(newFence.longitude),
      radius: parseFloat(newFence.radius),
    });
  };

  return (
    <div className="flex flex-col min-h-screen max-w-lg mx-auto p-4 pb-20">
      <header className="flex justify-between items-center mb-8 pt-4">
        <div>
          <h2 className="text-2xl font-bold text-white">System Admin</h2>
          <p className="text-gray-400 text-sm">Configure Kripa Work Zones</p>
        </div>
        <div className="p-2 bg-purple-900/30 text-purple-400 rounded-full">
          <Settings size={24} />
        </div>
      </header>

      <section className="mb-10">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <Map size={20} className="text-accent" />
            Geofences
          </h3>
          <button
            onClick={() => setIsAdding(!isAdding)}
            className="p-2 bg-accent text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            {isAdding ? <X size={20} /> : <Plus size={20} />}
          </button>
        </div>

        {isAdding && (
          <form onSubmit={handleAdd} className="bg-secondary p-6 rounded-2xl border border-gray-700 mb-6 space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1 uppercase tracking-wider">Zone Name</label>
              <input
                type="text"
                value={newFence.name}
                onChange={(e) => setNewFence({ ...newFence, name: e.target.value })}
                className="w-full px-4 py-2 bg-primary border border-gray-700 rounded-lg outline-none focus:border-accent"
                placeholder="Main Office"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1 uppercase tracking-wider">Latitude</label>
                <input
                  type="number"
                  step="any"
                  value={newFence.latitude}
                  onChange={(e) => setNewFence({ ...newFence, latitude: e.target.value })}
                  className="w-full px-4 py-2 bg-primary border border-gray-700 rounded-lg outline-none focus:border-accent"
                  placeholder="12.9716"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1 uppercase tracking-wider">Longitude</label>
                <input
                  type="number"
                  step="any"
                  value={newFence.longitude}
                  onChange={(e) => setNewFence({ ...newFence, longitude: e.target.value })}
                  className="w-full px-4 py-2 bg-primary border border-gray-700 rounded-lg outline-none focus:border-accent"
                  placeholder="77.5946"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1 uppercase tracking-wider">Radius (meters)</label>
              <input
                type="number"
                value={newFence.radius}
                onChange={(e) => setNewFence({ ...newFence, radius: e.target.value })}
                className="w-full px-4 py-2 bg-primary border border-gray-700 rounded-lg outline-none focus:border-accent"
                required
              />
            </div>
            <button
              type="submit"
              disabled={addMutation.isPending}
              className="w-full py-3 bg-accent text-white font-bold rounded-xl hover:bg-blue-600 transition-colors disabled:opacity-50"
            >
              {addMutation.isPending ? 'Saving...' : 'Create Work Zone'}
            </button>
          </form>
        )}

        <div className="space-y-3">
          {fencesLoading ? (
            <div className="animate-pulse space-y-3">
              {[1, 2].map((i) => (
                <div key={i} className="h-20 bg-secondary rounded-xl" />
              ))}
            </div>
          ) : geofences?.length === 0 ? (
            <p className="text-gray-500 text-center py-10 italic">No geofences configured.</p>
          ) : (
            geofences?.map((fence: any) => (
              <div key={fence.id} className="bg-secondary p-4 rounded-xl border border-gray-800 flex justify-between items-center">
                <div>
                  <h4 className="font-bold text-white">{fence.name}</h4>
                  <p className="text-xs text-gray-500">
                    {fence.latitude.toFixed(4)}, {fence.longitude.toFixed(4)} • {fence.radius}m
                  </p>
                </div>
                <button
                  onClick={() => deleteMutation.mutate(fence.id)}
                  className="p-2 text-gray-500 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))
          )}
        </div>
      </section>

      <section>
        <h3 className="text-lg font-bold mb-4">Quick Stats</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-secondary p-4 rounded-2xl border border-gray-800">
            <p className="text-gray-500 text-xs font-bold uppercase mb-1">Total Zones</p>
            <p className="text-2xl font-bold text-white">{geofences?.length || 0}</p>
          </div>
          <div className="bg-secondary p-4 rounded-2xl border border-gray-800">
            <p className="text-gray-500 text-xs font-bold uppercase mb-1">Status</p>
            <p className="text-2xl font-bold text-green-500">ACTIVE</p>
          </div>
        </div>
      </section>

      <nav className="fixed bottom-0 left-0 right-0 bg-secondary/80 backdrop-blur-md border-t border-gray-800 p-2 flex justify-around items-center max-w-lg mx-auto">
        <a href="/dashboard" className="flex flex-col items-center p-2 text-gray-500 hover:text-white transition-colors">
          <Clock size={20} />
          <span className="text-[10px] mt-1 font-medium">Clock</span>
        </a>
        <a href="/tl-dashboard" className="flex flex-col items-center p-2 text-gray-500 hover:text-white transition-colors">
          <MapPin size={20} />
          <span className="text-[10px] mt-1 font-medium">Team</span>
        </a>
        <a href="/admin" className="flex flex-col items-center p-2 text-accent">
          <Settings size={20} />
          <span className="text-[10px] mt-1 font-medium">Admin</span>
        </a>
      </nav>
    </div>
  );
};

export default AdminDashboard;
