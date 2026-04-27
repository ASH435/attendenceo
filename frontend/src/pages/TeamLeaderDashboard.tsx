import React from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { MapPin, Clock, LogOut, ExternalLink, ShieldCheck, ShieldAlert, User as UserIcon } from 'lucide-react';
import { format } from 'date-fns';

const TeamLeaderDashboard = () => {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const { data: logs, isLoading } = useQuery({
    queryKey: ['team-attendance'],
    queryFn: async () => {
      const response = await axios.get('http://localhost:5000/api/attendance/team', {
        headers: { Authorization: `Bearer ${token}` },
      });
      return response.data;
    },
  });

  return (
    <div className="flex flex-col min-h-screen max-w-lg mx-auto p-4 pb-20">
      <header className="flex justify-between items-center mb-8 pt-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Team Ledger</h2>
          <p className="text-gray-400 text-sm">{user.name} • TL View</p>
        </div>
        <div className="p-2 bg-accent/20 text-accent rounded-full">
          <ShieldCheck size={24} />
        </div>
      </header>

      <section className="flex-1">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold">Daily Activity</h3>
          <span className="text-xs text-gray-500 bg-secondary px-2 py-1 rounded-md">Live Updates</span>
        </div>

        <div className="space-y-4">
          {isLoading ? (
            <div className="animate-pulse space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-24 bg-secondary rounded-2xl" />
              ))}
            </div>
          ) : logs?.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-500">
              <Clock size={48} className="mb-4 opacity-20" />
              <p className="italic text-sm">No activity recorded today yet.</p>
            </div>
          ) : (
            logs?.map((log: any) => (
              <div
                key={log.id}
                className={`bg-secondary p-5 rounded-2xl border ${
                  log.isVerified ? 'border-gray-800' : 'border-red-900/50 bg-red-900/5'
                }`}
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary border border-gray-700 flex items-center justify-center overflow-hidden">
                      {log.photoUrl ? (
                        <img src={log.photoUrl} alt={log.user.name} className="w-full h-full object-cover" />
                      ) : (
                        <UserIcon size={20} className="text-gray-500" />
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-sm text-white">{log.user.name}</p>
                      <p className="text-[10px] text-gray-500 uppercase tracking-wider">{log.user.employeeId}</p>
                    </div>
                  </div>
                  <div className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 ${
                    log.type === 'CLOCK_IN' ? 'bg-green-900/30 text-green-400' : 'bg-orange-900/30 text-orange-400'
                  }`}>
                    {log.type === 'CLOCK_IN' ? 'IN' : 'OUT'}
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1 text-gray-400">
                      <Clock size={14} />
                      <span className="text-xs">{format(new Date(log.timestamp), 'h:mm a')}</span>
                    </div>
                    <a
                      href={`https://www.google.com/maps?q=${log.latitude},${log.longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-accent hover:underline"
                    >
                      <MapPin size={14} />
                      <span className="text-xs font-medium">Map View</span>
                      <ExternalLink size={10} />
                    </a>
                  </div>

                  {log.isVerified ? (
                    <div className="flex items-center gap-1 text-green-500">
                      <ShieldCheck size={14} />
                      <span className="text-[10px] font-bold">VERIFIED</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 text-red-500 animate-pulse">
                      <ShieldAlert size={14} />
                      <span className="text-[10px] font-bold">WRONG ZONE</span>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <nav className="fixed bottom-0 left-0 right-0 bg-secondary/80 backdrop-blur-md border-t border-gray-800 p-2 flex justify-around items-center max-w-lg mx-auto">
        <a href="/dashboard" className="flex flex-col items-center p-2 text-gray-500 hover:text-white transition-colors">
          <Clock size={20} />
          <span className="text-[10px] mt-1 font-medium">Clock</span>
        </a>
        <a href="/tl-dashboard" className="flex flex-col items-center p-2 text-accent">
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
    </div>
  );
};

export default TeamLeaderDashboard;
