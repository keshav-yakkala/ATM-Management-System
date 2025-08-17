import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { mockAtms, generateMaintenancePredictions, generateAlerts } from '@/utils/mockData';
import { toast } from '@/components/ui/sonner';
import ATMCard from '@/components/ATMCard';
import { useNavigate } from 'react-router-dom';

const AdminDashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Simulate API loading
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  // Count ATMs by status
  const atmsByStatus = mockAtms.reduce((acc, atm) => {
    acc[atm.status] = (acc[atm.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Cash level distribution data
  const cashLevelData = [
    { name: 'Full', value: mockAtms.filter(atm => atm.cashLevel === 'full').length },
    { name: 'Medium', value: mockAtms.filter(atm => atm.cashLevel === 'medium').length },
    { name: 'Low', value: mockAtms.filter(atm => atm.cashLevel === 'low').length },
    { name: 'Empty', value: mockAtms.filter(atm => atm.cashLevel === 'empty').length },
  ];

  // Queue distribution by ATM
  const queueData = mockAtms.map(atm => ({
    name: atm.name.replace(' ATM', ''),
    queue: atm.queueLength,
  }));

  // Get alerts
  const alerts = generateAlerts().filter(alert => 
    alert.severity === 'high' || alert.severity === 'critical'
  ).slice(0, 3);

  // Get predictions
  const predictions = generateMaintenancePredictions()
    .filter(pred => pred.cashRefillPrediction.daysRemaining <= 3)
    .slice(0, 2);

  // Handle sending test alerts
  const handleTestAlert = () => {
    toast.success('Test alert sent to all admin devices');
  };
  
  // Find ATMs that need attention
  const attentionNeededAtms = mockAtms.filter(
    atm => atm.status !== 'operational' || atm.cashLevel === 'low' || atm.maintenanceStatus !== 'good'
  ).slice(0, 3);

  // Filter ATMs based on selected status
  const filteredAttentionNeededAtms = selectedStatus
    ? mockAtms.filter(atm => atm.status === selectedStatus)
    : attentionNeededAtms;

  const handleStatusCardClick = (status: string) => {
    setSelectedStatus(status === selectedStatus ? null : status);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold tracking-tight">Admin Dashboard</h1>
          <Button onClick={handleTestAlert}>Send Test Alert</Button>
        </div>

        {/* ATM Status Summary Cards - Now Clickable */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card 
            className={`bg-finGreen-50 border-finGreen-200 cursor-pointer transition-all ${
              selectedStatus === 'operational' ? 'ring-2 ring-finGreen-500' : ''
            }`}
            onClick={() => handleStatusCardClick('operational')}
          >
            <CardHeader className="py-3 px-4">
              <CardTitle className="text-sm font-medium text-finGreen-800">Operational</CardTitle>
            </CardHeader>
            <CardContent className="py-2 px-4">
              <p className="text-2xl font-bold text-finGreen-800">{atmsByStatus['operational'] || 0}</p>
            </CardContent>
          </Card>
          
          <Card 
            className={`bg-amber-50 border-amber-200 cursor-pointer transition-all ${
              selectedStatus === 'low-cash' ? 'ring-2 ring-amber-500' : ''
            }`}
            onClick={() => handleStatusCardClick('low-cash')}
          >
            <CardHeader className="py-3 px-4">
              <CardTitle className="text-sm font-medium text-amber-800">Low Cash</CardTitle>
            </CardHeader>
            <CardContent className="py-2 px-4">
              <p className="text-2xl font-bold text-amber-800">{atmsByStatus['low-cash'] || 0}</p>
            </CardContent>
          </Card>
          
          <Card 
            className={`bg-amber-50 border-amber-200 cursor-pointer transition-all ${
              selectedStatus === 'maintenance' ? 'ring-2 ring-amber-500' : ''
            }`}
            onClick={() => handleStatusCardClick('maintenance')}
          >
            <CardHeader className="py-3 px-4">
              <CardTitle className="text-sm font-medium text-amber-800">Maintenance</CardTitle>
            </CardHeader>
            <CardContent className="py-2 px-4">
              <p className="text-2xl font-bold text-amber-800">{atmsByStatus['maintenance'] || 0}</p>
            </CardContent>
          </Card>
          
          <Card 
            className={`bg-red-50 border-red-200 cursor-pointer transition-all ${
              selectedStatus === 'offline' ? 'ring-2 ring-red-500' : ''
            }`}
            onClick={() => handleStatusCardClick('offline')}
          >
            <CardHeader className="py-3 px-4">
              <CardTitle className="text-sm font-medium text-red-800">Offline</CardTitle>
            </CardHeader>
            <CardContent className="py-2 px-4">
              <p className="text-2xl font-bold text-red-800">{atmsByStatus['offline'] || 0}</p>
            </CardContent>
          </Card>
        </div>

        {/* Attention Needed and Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* ATMs Needing Attention */}
          <div className="lg:col-span-1">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">
                {selectedStatus ? `${selectedStatus.replace('-', ' ').toUpperCase()} ATMs` : 'Attention Needed'}
              </h2>
              {selectedStatus && (
                <Button variant="ghost" size="sm" onClick={() => setSelectedStatus(null)}>
                  Clear Filter
                </Button>
              )}
            </div>
            <div className="space-y-4">
              {filteredAttentionNeededAtms.map((atm) => (
                <ATMCard key={atm.id} atm={atm} showDetails />
              ))}
              {filteredAttentionNeededAtms.length === 0 && (
                <Card>
                  <CardContent className="py-8 text-center text-muted-foreground">
                    No ATMs found with the selected status
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
          
          {/* Charts */}
          <div className="lg:col-span-2 space-y-6">
            {/* Queue Length Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Current Queue Lengths</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={queueData}
                      margin={{ top: 10, right: 30, left: 0, bottom: 30 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="name" 
                        angle={-45} 
                        textAnchor="end" 
                        height={70}
                      />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="queue" name="Queue Length" fill="#1890FF" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
            
            {/* Cash Levels & Predictions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Cash Level Composition */}
              <Card>
                <CardHeader>
                  <CardTitle>Cash Levels</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-44">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={cashLevelData}
                        margin={{ top: 5, right: 30, left: 0, bottom: 5 }}
                        layout="vertical"
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" />
                        <YAxis dataKey="name" type="category" />
                        <Tooltip />
                        <Bar dataKey="value" name="ATMs" fill="#28C387" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
              
              {/* AI Predictions */}
              <Card className="bg-blue-50 border-blue-200">
                <CardHeader className="pb-2">
                  <CardTitle className="text-blue-800">AI Predictions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {predictions.map((pred, i) => (
                      <div key={i} className="bg-white p-3 rounded-md shadow-sm">
                        <div className="font-medium text-sm mb-1">{pred.atmName}</div>
                        <div className="text-sm text-muted-foreground">
                          Cash will run out in <span className="font-semibold text-red-600">{pred.cashRefillPrediction.daysRemaining} days</span>
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          {pred.cashRefillPrediction.confidence}% confidence
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
        
        {/* Recent Alerts */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle>Recent Critical Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {alerts.map(alert => (
                <div 
                  key={alert.id}
                  className={`p-4 border rounded-md ${
                    alert.severity === 'critical' ? 'border-red-200 bg-red-50' : 'border-amber-200 bg-amber-50'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-medium">
                        {alert.atmName} - {alert.type.charAt(0).toUpperCase() + alert.type.slice(1)} Alert
                      </h4>
                      <p className="text-sm mt-1">{alert.message}</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      alert.severity === 'critical' ? 'bg-red-200 text-red-800' : 'bg-amber-200 text-amber-800'
                    }`}>
                      {alert.severity.toUpperCase()}
                    </span>
                  </div>
                  <div className="mt-2 text-xs text-muted-foreground">
                    {new Date(alert.timestamp).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
