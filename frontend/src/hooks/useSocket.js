import { useEffect } from 'react';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import { useAuthStore } from '../stores/authStore';
import { useIncidentStore } from '../stores/incidentStore';
import { useSocketStore } from '../stores/socketStore';

export const useSocket = () => {
  const token = useAuthStore((state) => state.token);
  const upsertIncident = useIncidentStore((state) => state.upsertIncident);
  const setSocket = useSocketStore((state) => state.setSocket);
  const setConnected = useSocketStore((state) => state.setConnected);

  useEffect(() => {
    if (!token) return undefined;

    const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000', {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    setSocket(socket);
    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.on('new_incident', (incident) => {
      upsertIncident(incident);
      toast.success(`New ${incident.type} incident reported`);
    });
    socket.on('incident_updated', (incident) => {
      upsertIncident(incident);
      toast(`Incident ${incident.status.toLowerCase().replaceAll('_', ' ')}`);
    });
    socket.on('new_assignment', () => toast.success('New assignment received'));
    socket.on('assignment_updated', () => toast('Assignment updated'));

    return () => {
      socket.disconnect();
      setSocket(null);
      setConnected(false);
    };
  }, [setConnected, setSocket, token, upsertIncident]);
};
