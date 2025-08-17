
import React from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { generateAlerts } from '@/utils/mockData';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { AlertOctagon, AlertTriangle, Settings } from 'lucide-react';

const AdminAlerts = () => {
  const alerts = generateAlerts();

  const getAlertIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <AlertOctagon className="h-5 w-5" />;
      case 'high':
        return <AlertTriangle className="h-5 w-5" />;
      default:
        return <Settings className="h-5 w-5" />;
    }
  };

  const getAlertStyle = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'border-red-500 bg-red-50 text-red-800';
      case 'high':
        return 'border-amber-500 bg-amber-50 text-amber-800';
      default:
        return 'border-blue-500 bg-blue-50 text-blue-800';
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold tracking-tight">System Alerts</h1>
        </div>

        <div className="space-y-4">
          {alerts.map((alert) => (
            <Alert key={alert.id} className={getAlertStyle(alert.severity)}>
              <div className="flex items-start gap-4">
                {getAlertIcon(alert.severity)}
                <div>
                  <AlertTitle className="flex items-center gap-2">
                    {alert.atmName} - {alert.type}
                    <span className="text-xs px-2 py-1 rounded-full bg-white/50">
                      {alert.severity.toUpperCase()}
                    </span>
                  </AlertTitle>
                  <AlertDescription>
                    {alert.message}
                    <div className="text-xs mt-1 opacity-70">
                      {new Date(alert.timestamp).toLocaleString()}
                    </div>
                  </AlertDescription>
                </div>
              </div>
            </Alert>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminAlerts;
