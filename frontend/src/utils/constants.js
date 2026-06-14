export const ROLES = {
  ADMIN: 'ADMIN',
  TEHSIL_OFFICER: 'TEHSIL_OFFICER',
  NGO_COORDINATOR: 'NGO_COORDINATOR',
  VOLUNTEER: 'VOLUNTEER',
  CITIZEN: 'CITIZEN',
};

export const INCIDENT_TYPES = ['FLOOD', 'FIRE', 'MEDICAL', 'FOOD', 'RESCUE', 'SHELTER', 'ROAD', 'OTHER'];
export const SEVERITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
export const INCIDENT_STATUSES = ['REPORTED', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
export const RESOURCE_STATUSES = ['AVAILABLE', 'DEPLOYED', 'DEPLETED', 'DAMAGED'];
export const ASSIGNMENT_STATUSES = ['PENDING', 'ACCEPTED', 'EN_ROUTE', 'ON_SITE', 'RESOLVED', 'DECLINED'];
export const ZONES = ['North', 'South', 'Central'];

export const statusTransitions = {
  PENDING: ['ACCEPTED', 'DECLINED'],
  ACCEPTED: ['EN_ROUTE', 'DECLINED'],
  EN_ROUTE: ['ON_SITE', 'DECLINED'],
  ON_SITE: ['RESOLVED', 'DECLINED'],
  RESOLVED: [],
  DECLINED: [],
};

export const severityStyles = {
  CRITICAL: 'bg-red-100 text-red-700 border-red-200',
  HIGH: 'bg-orange-100 text-orange-700 border-orange-200',
  MEDIUM: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  LOW: 'bg-green-100 text-green-700 border-green-200',
};

export const incidentStatusStyles = {
  REPORTED: 'bg-sky-100 text-sky-700',
  ASSIGNED: 'bg-indigo-100 text-indigo-700',
  IN_PROGRESS: 'bg-amber-100 text-amber-700',
  RESOLVED: 'bg-slate-200 text-slate-700',
  CLOSED: 'bg-zinc-200 text-zinc-700',
};

export const resourceStatusStyles = {
  AVAILABLE: 'bg-green-100 text-green-700',
  DEPLOYED: 'bg-blue-100 text-blue-700',
  DEPLETED: 'bg-red-100 text-red-700',
  DAMAGED: 'bg-red-100 text-red-700',
};

export const mapCenter = [17.36, 78.47];
