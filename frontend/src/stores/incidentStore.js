import { create } from 'zustand';
import { incidentsApi } from '../api/incidents';

export const useIncidentStore = create((set, get) => ({
  incidents: [],
  selectedIncident: null,
  loading: false,
  filters: {},
  setFilters: (filters) => set({ filters: { ...get().filters, ...filters } }),
  fetchIncidents: async (filters = get().filters) => {
    set({ loading: true });
    const incidents = await incidentsApi.getAll(filters);
    set({ incidents, loading: false, filters });
    return incidents;
  },
  fetchIncident: async (id) => {
    const incident = await incidentsApi.getById(id);
    set({ selectedIncident: incident });
    return incident;
  },
  upsertIncident: (incident) => {
    const items = get().incidents;
    const exists = items.some((item) => item.id === incident.id);
    set({ incidents: exists ? items.map((item) => (item.id === incident.id ? incident : item)) : [incident, ...items] });
  },
  clearSelected: () => set({ selectedIncident: null }),
}));
