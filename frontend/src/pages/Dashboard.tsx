import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { LogOut, MapPin, Camera as CameraIcon, Clock, CheckCircle2, XCircle } from 'lucide-react';
import CameraCapture from '../components/CameraCapture';
import { getCurrentLocation } from '../lib/location';
import { format } from 'date-fns';

const Dashboard = () => {
  const [showCamera, setShowCamera] = useState(false);
  const [logType, setLogType] = useState<'CLOCK_IN' | 'CLOCK_OUT' | null>(null);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const queryClient = useQueryClient();

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const token = localStorage.getItem('token');

  const { data: logs, isLoading } = useQuery({
    queryKey: ['attendance'],
    queryFn: async () => {
      const response = await axios.get('http://localhost:5000/api/attendance/my', {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await axios.post('http://localhost:5000/api/attendance/log', data, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
      setStatus({ type: 'success', message: data.message });
      setShowCamera(false);
      setLogType(null);
      setTimeout(() => setStatus(null), 5000);
    },
    onError: (error: any) => {
      setStatus({ 
        type: 'error', 
        message: error.response?.data?.message || 'Failed to log attendance' 
      });
      setShowCamera(false);
      setLogType(null);
    },
  });

  const handleCapture = async (blob: Blob) => {
    try {
      setStatus({ type: 'success', message: 'Fetching location...' });
      const location = await getCurrentLocation();
      
      // Convert blob to base64 for simplicity in this prototype
      // In production, we'd upload to S3/Cloudinary
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onloadend = () => {
        const base64data = reader.result;
        mutation.mutate({
          type: logType,
          latitude: location.latitude,
          longitude: location.longitude,
          photoUrl: base64data,
        });
      };
    } catch (err: any) {
      setStatus({ type: 'error', message: err.message });
      setShowCamera(false);
      setLogType(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  return (
    <div className="flex flex-col min-h-screen max-w-lg mx-auto p-4 pb-20">
      <header className="flex justify-between items-center mb-8 pt-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Hello, {user.name}</h2>
          <p className="text-gray-400 text-sm">ID: {user.employeeId}</p>
        </div>
        <button
          onClick={handleLogout}
          className="p-2 text-gray-400 hover:text-white transition-colors"
        >
          <LogOut size={24} />
        </button>
      </header>

      {status && (
        <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 ${
          status.type === 'success' ? 'bg-green-900/30 text-green-400 border border-green-800' : 'bg-red-900/30 text-red-400 border border-red-800'
        }`}>
          {status.type === 'success' ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
          <p className="text-sm font-medium">{status.message}</p>
        </div>
      )}

      {!showCamera ? (
        <div className="grid grid-cols-2 gap-4 mb-10">
          <button
            onClick={() => { setLogType('CLOCK_IN'); setShowCamera(true); }}
            className="flex flex-col items-center justify-center p-8 bg-accent hover:bg-blue-600 rounded-2xl transition-all active:scale-95 shadow-lg shadow-accent/20"
          >
            <Clock size={32} className="mb-2" />
            <span className="font-bold">CLOCK IN</span>
          </button>
          <button
            onClick={() => { setLogType('CLOCK_OUT'); setShowCamera(true); }}
            className="flex flex-col items-center justify-center p-8 bg-secondary border border-gray-700 hover:bg-gray-800 rounded-2xl transition-all active:scale-95"
          >
            <LogOut size={32} className="mb-2" />
            <span className="font-bold">CLOCK OUT</span>
          </button>
        </div>
      ) : (
        <div className="mb-10 p-6 bg-secondary rounded-3xl border border-gray-800 flex flex-col items-center">
          <div className="flex justify-between w-full mb-6 items-center">
            <h3 className="font-bold text-lg">{logType === 'CLOCK_IN' ? 'Starting Shift' : 'Ending Shift'}</h3>
            <button 
              onClick={() => { setShowCamera(false); setLogType(null); }}
              className="text-gray-400 text-sm font-medium underline"
            >
              Cancel
            </button>
          </div>
          <CameraCapture onCapture={handleCapture} />
          <p className="mt-6 text-gray-400 text-center text-xs px-4">
            Position yourself in good lighting. Gallery uploads are disabled for security.
          </p>
        </div>
      )}

      <section>
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Clock size={20} className="text-accent" />
          Recent Activity
        </h3>
        <div className="space-y-3">
          {isLoading ? (
            <div className="animate-pulse space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-secondary rounded-xl" />
              ))}
            </div>
          ) : logs?.length === 0 ? (
            <p className="text-gray-500 text-center py-10 italic">No attendance records found.</p>
          ) : (
            logs?.map((log: any) => (
              <div
                key={log.id}
                className="bg-secondary p-4 rounded-xl border border-gray-800 flex justify-between items-center"
              >
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-lg ${log.type === 'CLOCK_IN' ? 'bg-green-900/30 text-green-400' : 'bg-orange-900/30 text-orange-400'}`}>
                    {log.type === 'CLOCK_IN' ? <Clock size={20} /> : <LogOut size={20} />}
                  </div>
                  <div>
                    <p className="font-bold text-sm">
                      {log.type === 'CLOCK_IN' ? 'Clocked In' : 'Clocked Out'}
                    </p>
                    <p className="text-xs text-gray-500">
                      {format(new Date(log.timestamp), 'MMM d, h:mm a')}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${log.isVerified ? 'bg-green-900/40 text-green-400' : 'bg-red-900/40 text-red-400'}`}>
                    {log.isVerified ? 'VERIFIED' : 'OUTSIDE ZONE'}
                  </span>
                  <div className="flex items-center gap-1 text-gray-500">
                    <MapPin size={12} />
                    <span className="text-[10px]">Location Tagged</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {user.role !== 'EMPLOYEE' && (
        <nav className="fixed bottom-0 left-0 right-0 bg-secondary/80 backdrop-blur-md border-t border-gray-800 p-2 flex justify-around items-center max-w-lg mx-auto">
          <a href="/dashboard" className="flex flex-col items-center p-2 text-accent">
            <Clock size={20} />
            <span className="text-[10px] mt-1 font-medium">Clock</span>
          </a>
          <a href="/tl-dashboard" className="flex flex-col items-center p-2 text-gray-500 hover:text-white transition-colors">
            <MapPin size={20} />
            <span className="text-[10px] mt-1 font-medium">Team</span>
          </a>
          {user.role === 'ADMIN' && (
            <a href="/admin" className="flex flex-col items-center p-2 text-gray-500 hover:text-white transition-colors">
              <CameraIcon size={20} />
              <span className="text-[10px] mt-1 font-medium">Admin</span>
            </a>
          )}
        </nav>
      )}
    </div>
  );
};

export default Dashboard;
