import { supabase } from "@/integrations/supabase/client";
import { ATM, ATMStatus, CashLevel, MaintenanceStatus } from "@/utils/mockData";

export interface ATMDB {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  address: string;
  status: ATMStatus;
  cash_level: CashLevel;
  maintenance_status: MaintenanceStatus;
  queue_length: number;
  avg_wait_time: number;
  last_updated: string;
  uptime: number;
  last_maintenance: string;
}

export const fetchATMs = async (): Promise<ATM[]> => {
  const { data, error } = await supabase
    .from('atms')
    .select('*');
    
  if (error) {
    console.error("Error fetching ATMs:", error);
    throw error;
  }
  
  return (data as ATMDB[]).map((atm: ATMDB) => ({
    id: atm.id,
    name: atm.name,
    location: {
      latitude: atm.latitude,
      longitude: atm.longitude,
      address: atm.address
    },
    status: atm.status,
    cashLevel: atm.cash_level,
    maintenanceStatus: atm.maintenance_status,
    queueLength: atm.queue_length,
    avgWaitTime: atm.avg_wait_time,
    lastUpdated: atm.last_updated,
    uptime: atm.uptime,
    lastMaintenance: atm.last_maintenance
  }));
};

export const getATMsByDistance = async (latitude: number, longitude: number): Promise<(ATM & { distance: number })[]> => {
  const atms = await fetchATMs();
  
  return atms.map(atm => {
    const distance = calculateDistance(
      latitude, 
      longitude, 
      atm.location.latitude, 
      atm.location.longitude
    );
    return { ...atm, distance };
  }).sort((a, b) => a.distance - b.distance);
};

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

export const recommendBestAtm = async (latitude: number, longitude: number): Promise<ATM | undefined> => {
  const sortedAtms = await getATMsByDistance(latitude, longitude);
  
  const operationalAtms = sortedAtms.filter(atm => atm.status === 'operational');
  
  if (operationalAtms.length === 0) {
    return undefined; // No operational ATMs found
  }
  
  operationalAtms.sort((a, b) => a.queueLength - b.queueLength);
  
  return operationalAtms[0];
};

export const logTransaction = async (
  atmId: string, 
  userId: string | undefined, 
  type: string, 
  amount: number | null,
  status: string
) => {
  const { data, error } = await supabase
    .from('atm_transactions')
    .insert({
      atm_id: atmId,
      user_id: userId,
      transaction_type: type,
      amount: amount,
      status: status
    });
    
  if (error) {
    console.error("Error logging transaction:", error);
    throw error;
  }
  
  return data;
};
