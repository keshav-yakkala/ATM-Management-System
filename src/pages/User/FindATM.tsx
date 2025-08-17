import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import DashboardLayout from '@/components/DashboardLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import ATMCard from '@/components/ATMCard';
import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/LoadingSpinner';
import { fetchATMs, getATMsByDistance } from '@/services/atmService';
import { ATM } from '@/utils/mockData';
import { Map, Search } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

// OpenStreetMap components
import 'leaflet/dist/leaflet.css';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';

// Fix Leaflet marker icon issue
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

// Custom marker icons for different ATM statuses
const greenIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const yellowIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-gold.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const redIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const blueIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Map recenter component
const ChangeView = ({ center, zoom }: { center: [number, number], zoom: number }) => {
  const map = useMap();
  map.setView(center, zoom);
  return null;
};

const FindATM: React.FC = () => {
  const { user, updateUserLocation } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [nearbyAtms, setNearbyAtms] = useState<(ATM & { distance: number })[]>([]);
  const [selectedAtm, setSelectedAtm] = useState<(ATM & { distance: number }) | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [mapCenter, setMapCenter] = useState<[number, number]>([12.9716, 77.5946]);
  const [mapZoom, setMapZoom] = useState(12);

  // Set up real-time subscription
  useEffect(() => {
    const channel = supabase
      .channel('atm-updates')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'atms' },
        async (payload) => {
          console.log('Real-time update received:', payload);
          // Refresh ATMs when there's an update
          if (user?.location) {
            const updatedAtms = await getATMsByDistance(
              user.location.latitude,
              user.location.longitude
            );
            setNearbyAtms(updatedAtms);
            
            // Update selected ATM if it was modified
            if (selectedAtm && payload.new.id === selectedAtm.id) {
              const updatedAtm = updatedAtms.find(atm => atm.id === selectedAtm.id);
              if (updatedAtm) {
                setSelectedAtm(updatedAtm);
              }
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.location, selectedAtm]);

  // Get ATMs on component mount
  useEffect(() => {
    getUserLocation();
    
    const selectedId = searchParams.get('selected');
    if (selectedId) {
      const fetchSelectedATM = async () => {
        try {
          const atms = await fetchATMs();
          const atm = atms.find(a => a.id === selectedId);
          if (atm && user?.location) {
            const atmWithDistance = {
              ...atm,
              distance: 0 // Placeholder distance
            };
            setSelectedAtm(atmWithDistance);
            setMapCenter([atm.location.latitude, atm.location.longitude]);
            setMapZoom(15);
          }
        } catch (error) {
          console.error("Error fetching selected ATM:", error);
        }
      };
      
      fetchSelectedATM();
    }
  }, [searchParams]);
  
  const getUserLocation = () => {
    setLoading(true);
    
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          
          updateUserLocation(latitude, longitude);
          setMapCenter([latitude, longitude]);
          
          try {
            const atms = await getATMsByDistance(latitude, longitude);
            setNearbyAtms(atms);
            
            setLoading(false);
            toast("Location updated", {
              description: "Found nearby ATMs based on your location"
            });
          } catch (error) {
            console.error("Error fetching ATMs:", error);
            setLoading(false);
            toast.error("Failed to fetch ATMs");
          }
        },
        (error) => {
          console.error('Error getting location:', error);
          toast("Location error", {
            description: "Unable to get your location. Using default location instead."
          });
          
          const defaultLat = 12.9716;
          const defaultLng = 77.5946;
          
          loadDefaultATMs(defaultLat, defaultLng);
        }
      );
    } else {
      toast("Location not supported", {
        description: "Geolocation is not supported by your browser."
      });
      
      const defaultLat = 12.9716;
      const defaultLng = 77.5946;
      
      loadDefaultATMs(defaultLat, defaultLng);
    }
  };
  
  const loadDefaultATMs = async (latitude: number, longitude: number) => {
    try {
      const atms = await getATMsByDistance(latitude, longitude);
      setNearbyAtms(atms);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching ATMs:", error);
      setLoading(false);
      toast.error("Failed to fetch ATMs");
    }
  };
  
  const handleSelectAtm = (atmId: string) => {
    const atm = nearbyAtms.find(a => a.id === atmId);
    if (atm) {
      setSelectedAtm(atm);
      setSearchParams({ selected: atmId });
      setMapCenter([atm.location.latitude, atm.location.longitude]);
      setMapZoom(15);
    }
  };
  
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    
    setLoading(true);
    
    try {
      const allAtms = await fetchATMs();
      const filteredAtms = allAtms.filter(
        atm => atm.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
              atm.location.address.toLowerCase().includes(searchTerm.toLowerCase())
      ).map(atm => {
        const distance = user?.location ? 
          calculateDistance(
            user.location.latitude,
            user.location.longitude,
            atm.location.latitude,
            atm.location.longitude
          ) : 0;
        
        return { ...atm, distance };
      });
      
      if (filteredAtms.length > 0) {
        setNearbyAtms(filteredAtms);
        toast(`Found ${filteredAtms.length} ATMs matching "${searchTerm}"`);
      } else {
        toast("No ATMs found", {
          description: `No ATMs match "${searchTerm}". Please try a different search term.`
        });
      }
    } catch (error) {
      console.error("Error searching ATMs:", error);
      toast.error("Failed to search ATMs");
    } finally {
      setLoading(false);
    }
  };
  
  const getDirectionsToATM = () => {
    if (!selectedAtm || !user?.location) {
      toast("Error", {
        description: "Unable to get directions. Location data is missing."
      });
      return;
    }
    
    const url = `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${user.location.latitude},${user.location.longitude};${selectedAtm.location.latitude},${selectedAtm.location.longitude}`;
    
    window.open(url, '_blank');
  };

  // Helper function to calculate distance
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371; // Radius of the Earth in km
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c; // Distance in km
    return distance;
  };
  
  const deg2rad = (deg: number): number => {
    return deg * (Math.PI / 180);
  };
  
  const getMarkerIcon = (status: string) => {
    switch (status) {
      case 'operational':
        return greenIcon;
      case 'low-cash':
        return yellowIcon;
      case 'maintenance':
        return yellowIcon;
      case 'offline':
        return redIcon;
      default:
        return blueIcon;
    }
  };
  
  const renderATMDetails = () => {
    if (!selectedAtm) return null;

    return (
      <div className="space-y-4">
        <ATMCard atm={selectedAtm} distance={selectedAtm.distance} showDetails />
        <Card className="p-4 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Services</h3>
              <ul className="mt-2 space-y-1">
                <li className="text-sm">✓ Cash Withdrawal</li>
                <li className="text-sm">✓ Balance Enquiry</li>
                <li className="text-sm">✓ Mini Statement</li>
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-medium text-muted-foreground">Features</h3>
              <ul className="mt-2 space-y-1">
                <li className="text-sm">✓ 24/7 Access</li>
                <li className="text-sm">✓ CCTV Surveillance</li>
                <li className="text-sm">✓ Wheelchair Accessible</li>
              </ul>
            </div>
          </div>
          <div className="pt-4 border-t">
            <h3 className="text-sm font-medium text-muted-foreground mb-2">Current Status</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-sm">
                <span className="text-muted-foreground">Network:</span>{' '}
                <span className="font-medium text-green-600">Connected</span>
              </div>
              <div className="text-sm">
                <span className="text-muted-foreground">Cash Level:</span>{' '}
                <span className="font-medium">
                  {selectedAtm.cashLevel === 'high' ? '90%' : 
                   selectedAtm.cashLevel === 'medium' ? '60%' : 
                   selectedAtm.cashLevel === 'low' ? '30%' : '0%'}
                </span>
              </div>
              <div className="text-sm">
                <span className="text-muted-foreground">Last Transaction:</span>{' '}
                <span className="font-medium">5 mins ago</span>
              </div>
              <div className="text-sm">
                <span className="text-muted-foreground">Next Maintenance:</span>{' '}
                <span className="font-medium">In 7 days</span>
              </div>
            </div>
          </div>
        </Card>
        <Button 
          className="w-full bg-finBlue-600 hover:bg-finBlue-700"
          onClick={getDirectionsToATM}
        >
          Get Directions
        </Button>
      </div>
    );
  };

  // Custom map center component
  const MapCenter = () => {
    const map = useMap();
    map.setView(mapCenter, mapZoom);
    return null;
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <h1 className="text-2xl font-bold tracking-tight">Find ATM</h1>
          <div className="flex items-center gap-2 w-full md:w-auto">
            <form onSubmit={handleSearch} className="flex-1 flex gap-2">
              <Input
                placeholder="Search ATMs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
              <Button type="submit">
                <Search className="h-4 w-4 mr-2" />
                Search
              </Button>
            </form>
            <Button 
              onClick={getUserLocation} 
              variant="outline"
            >
              <Map className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>
        
        <Tabs defaultValue="map">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="map">Map View</TabsTrigger>
            <TabsTrigger value="list">List View</TabsTrigger>
          </TabsList>
          
          <TabsContent value="map" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <Card className="overflow-hidden h-[500px]">
                  <MapContainer 
                    center={mapCenter} 
                    zoom={mapZoom} 
                    style={{ height: '100%', width: '100%' }}
                  >
                    <ChangeView center={mapCenter} zoom={mapZoom} />
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    
                    {/* User location marker */}
                    {user?.location && (
                      <Marker 
                        position={[user.location.latitude, user.location.longitude]}
                        icon={blueIcon}
                      >
                        <Popup>
                          <div>
                            <h3 className="font-bold">Your Location</h3>
                          </div>
                        </Popup>
                      </Marker>
                    )}
                    
                    {/* ATM markers */}
                    {nearbyAtms.map((atm) => (
                      <Marker 
                        key={atm.id}
                        position={[atm.location.latitude, atm.location.longitude]}
                        icon={getMarkerIcon(atm.status)}
                        eventHandlers={{
                          click: () => {
                            handleSelectAtm(atm.id);
                          },
                        }}
                      >
                        <Popup>
                          <div>
                            <h3 className="font-bold">{atm.name}</h3>
                            <p>{atm.location.address}</p>
                            <p>Queue: {atm.queueLength} people</p>
                            <p>Wait time: {atm.avgWaitTime} min</p>
                            <Button 
                              className="mt-2 w-full" 
                              size="sm"
                              onClick={() => handleSelectAtm(atm.id)}
                            >
                              View Details
                            </Button>
                          </div>
                        </Popup>
                      </Marker>
                    ))}
                  </MapContainer>
                </Card>
              </div>
              
              <div className="md:col-span-1">
                {selectedAtm ? renderATMDetails() : (
                  <Card className="h-full flex items-center justify-center p-6">
                    <div className="text-center">
                      <h3 className="text-lg font-medium mb-2">No ATM Selected</h3>
                      <p className="text-muted-foreground">Select an ATM from the map or list to see details.</p>
                    </div>
                  </Card>
                )}
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="list">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {nearbyAtms.map((atm) => (
                <div 
                  key={atm.id} 
                  onClick={() => handleSelectAtm(atm.id)}
                  className={`cursor-pointer transition-all ${selectedAtm?.id === atm.id ? 'ring-2 ring-finBlue-500 ring-offset-2' : ''}`}
                >
                  <ATMCard 
                    atm={atm} 
                    distance={atm.distance} 
                    onViewMap={() => handleSelectAtm(atm.id)}
                    onViewDetails={() => handleSelectAtm(atm.id)}
                  />
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default FindATM;
