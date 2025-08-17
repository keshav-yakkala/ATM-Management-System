import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import ATMCard from '@/components/ATMCard';
import { getAtmsByDistance, recommendBestAtm } from '@/utils/mockData';
import LoadingSpinner from '@/components/LoadingSpinner';

const UserDashboard: React.FC = () => {
  const { user, updateUserLocation } = useAuth();
  const [loading, setLoading] = useState(true);
  const [locationLoading, setLocationLoading] = useState(false);
  const [nearbyAtms, setNearbyAtms] = useState<any[]>([]);
  const [recommendedAtm, setRecommendedAtm] = useState<any>(null);
  const navigate = useNavigate();

  // Get user location and nearby ATMs
  const getUserLocation = () => {
    setLocationLoading(true);
    
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          
          // Update user location in auth context
          updateUserLocation(latitude, longitude);
          
          // Get nearby ATMs sorted by distance
          const atms = getAtmsByDistance(latitude, longitude).slice(0, 5);
          setNearbyAtms(atms);
          
          // Get AI recommendation
          const recommended = recommendBestAtm(latitude, longitude);
          setRecommendedAtm(recommended);
          
          setLocationLoading(false);
          toast("Location updated", {
            description: "Found nearby ATMs based on your current location",
          });
        },
        (error) => {
          console.error('Error getting location:', error);
          toast("Location error", {
            description: "Unable to get your location. Please enable location services.",
          });
          setLocationLoading(false);
          
          // Use a default location (Bangalore center)
          const defaultLat = 12.9716;
          const defaultLng = 77.5946;
          
          const atms = getAtmsByDistance(defaultLat, defaultLng).slice(0, 5);
          setNearbyAtms(atms);
          
          const recommended = recommendBestAtm(defaultLat, defaultLng);
          setRecommendedAtm(recommended);
        }
      );
    } else {
      toast("Location not supported", {
        description: "Geolocation is not supported by your browser.",
      });
      setLocationLoading(false);
    }
  };
  
  useEffect(() => {
    // Simulating loading
    setTimeout(() => {
      setLoading(false);
      getUserLocation();
    }, 1000);
  }, []);

  const handleViewATM = (atmId: string) => {
    navigate(`/find-atm?selected=${atmId}`);
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold tracking-tight">Welcome, {user?.name}</h1>
          <Button 
            onClick={getUserLocation} 
            disabled={locationLoading}
            className="bg-finBlue-600 hover:bg-finBlue-700"
          >
            {locationLoading ? 'Updating...' : 'Update Location'}
          </Button>
        </div>

        {/* Recommended ATM */}
        {recommendedAtm && (
          <Card className="border-finGreen-200 bg-finGreen-50">
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-finGreen-800">Recommended ATM</CardTitle>
                  <CardDescription>AI suggests this is your best option right now</CardDescription>
                </div>
                <div className="bg-finGreen-100 text-finGreen-800 px-3 py-1 rounded-full text-xs font-medium">
                  Best Choice
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <ATMCard 
                atm={recommendedAtm} 
                distance={recommendedAtm.distance} 
                onViewDetails={handleViewATM}
                onViewMap={handleViewATM}
              />
            </CardContent>
          </Card>
        )}

        {/* Nearby ATMs */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Nearby ATMs</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {nearbyAtms.map((atm) => (
              <ATMCard 
                key={atm.id} 
                atm={atm} 
                distance={atm.distance}
                onViewDetails={handleViewATM}
                onViewMap={handleViewATM}
              />
            ))}
          </div>
        </div>

        {/* Quick Access Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="bg-blue-50 border-blue-200 hover:bg-blue-100 transition-colors cursor-pointer" 
            onClick={() => navigate('/find-atm')}>
            <CardHeader className="pb-2">
              <CardTitle className="text-blue-800">Find ATM</CardTitle>
              <CardDescription>Find ATMs near you on map</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-blue-600">View all ATMs and get directions</p>
            </CardContent>
          </Card>
          
          <Card className="bg-indigo-50 border-indigo-200 hover:bg-indigo-100 transition-colors cursor-pointer"
            onClick={() => navigate('/notifications')}>
            <CardHeader className="pb-2">
              <CardTitle className="text-indigo-800">Notifications</CardTitle>
              <CardDescription>Manage your alert preferences</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-indigo-600">Set up SMS and email alerts</p>
            </CardContent>
          </Card>
          
          <Card className="bg-purple-50 border-purple-200 hover:bg-purple-100 transition-colors cursor-pointer"
            onClick={() => navigate('/settings')}>
            <CardHeader className="pb-2">
              <CardTitle className="text-purple-800">Settings</CardTitle>
              <CardDescription>Manage your account settings</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-purple-600">Update profile and preferences</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default UserDashboard;
