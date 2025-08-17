import { faker } from '@faker-js/faker';

export type ATMStatus = 'operational' | 'low-cash' | 'maintenance' | 'offline';
export type CashLevel = 'high' | 'medium' | 'low' | 'empty';
export type MaintenanceStatus = 'up-to-date' | 'due-soon' | 'overdue';

export interface ATM {
  id: string;
  name: string;
  location: {
    latitude: number;
    longitude: number;
    address: string;
  };
  status: ATMStatus;
  cashLevel: CashLevel;
  maintenanceStatus: MaintenanceStatus;
  queueLength: number;
  avgWaitTime: number;
  lastUpdated: string;
  uptime: number;
  lastMaintenance: string;
}

// Function to generate a single ATM object
const generateATM = (): ATM => {
  const statusOptions: ATMStatus[] = ['operational', 'low-cash', 'maintenance', 'offline'];
  const cashLevelOptions: CashLevel[] = ['high', 'medium', 'low', 'empty'];
  const maintenanceStatusOptions: MaintenanceStatus[] = ['up-to-date', 'due-soon', 'overdue'];

  const latitude = faker.location.latitude({ min: 12.90, max: 13.00 });
  const longitude = faker.location.longitude({ min: 77.50, max: 77.70 });

  return {
    id: faker.string.uuid(),
    name: faker.company.name() + ' ATM',
    location: {
      latitude: latitude,
      longitude: longitude,
      address: faker.location.streetAddress()
    },
    status: faker.helpers.arrayElement(statusOptions),
    cashLevel: faker.helpers.arrayElement(cashLevelOptions),
    maintenanceStatus: faker.helpers.arrayElement(maintenanceStatusOptions),
    queueLength: faker.number.int({ min: 0, max: 10 }),
    avgWaitTime: faker.number.int({ min: 5, max: 30 }),
    lastUpdated: faker.date.recent().toISOString(),
    uptime: faker.number.float({ min: 95, max: 100, fractionDigits: 1 }),
    lastMaintenance: faker.date.past().toISOString()
  };
};

// Function to generate multiple ATM objects
export const generateATMs = (count: number): ATM[] => {
  const atms: ATM[] = [];
  for (let i = 0; i < count; i++) {
    atms.push(generateATM());
  }
  return atms;
};

// Generate a set of mock ATMs
export const mockAtms = generateATMs(20);

// Function to calculate distance between two coordinates
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371; // Radius of the Earth in kilometers
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c; // Distance in kilometers
  return distance;
};

const deg2rad = (deg: number): number => {
  return deg * (Math.PI / 180);
};

// Function to get ATMs sorted by distance from a given location
export const getAtmsByDistance = (latitude: number, longitude: number): (ATM & { distance: number })[] => {
  return mockAtms.map(atm => ({
    ...atm,
    distance: calculateDistance(latitude, longitude, atm.location.latitude, atm.location.longitude)
  })).sort((a, b) => a.distance - b.distance);
};

// Function to recommend the best ATM based on status, queue length, and distance
export const recommendBestAtm = (latitude: number, longitude: number): ATM | undefined => {
  const sortedAtms = getAtmsByDistance(latitude, longitude);

  // Filter out ATMs that are not operational
  const operationalAtms = sortedAtms.filter(atm => atm.status === 'operational');

  if (operationalAtms.length === 0) {
    return undefined; // No operational ATMs found
  }

  // Sort by queue length (lower is better)
  operationalAtms.sort((a, b) => a.queueLength - b.queueLength);

  // The first ATM in the sorted list is the recommended one
  return operationalAtms[0];
};

// Function to generate maintenance predictions
export const generateMaintenancePredictions = () => {
  return mockAtms.slice(0, 5).map(atm => ({
    atmName: atm.name,
    hardwareFailureProbability: {
      probability: Math.random(),
      nextMaintenanceDate: faker.date.future().toLocaleDateString(),
    },
    cashRefillPrediction: {
      daysRemaining: faker.number.int({ min: 1, max: 14 }),
      confidence: faker.number.int({ min: 60, max: 95 }),
    }
  }));
};

// Function to generate alert data
export const generateAlerts = () => {
  const alerts = [];
  for (let i = 0; i < 5; i++) {
    alerts.push({
      id: faker.string.uuid(),
      atmName: faker.company.name() + ' ATM',
      type: faker.helpers.arrayElement(['Low Cash', 'Maintenance', 'Network Issue']),
      message: faker.lorem.sentence(),
      severity: faker.helpers.arrayElement(['critical', 'high', 'medium']),
      timestamp: faker.date.recent().toISOString(),
    });
  }
  return alerts;
};
