
import React from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { mockAtms } from '@/utils/mockData';
import ATMStatusBadge from '@/components/ATMStatusBadge';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/sonner';

const AdminMaintenance = () => {
  const needsMaintenanceAtms = mockAtms.filter(
    atm => atm.maintenanceStatus === 'needs-attention' || atm.maintenanceStatus === 'critical'
  );

  const handleScheduleMaintenance = (atmId: string) => {
    toast.success('Maintenance scheduled successfully');
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold tracking-tight">Maintenance Schedule</h1>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {needsMaintenanceAtms.map((atm) => (
            <Card key={atm.id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">{atm.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Status:</span>
                    <ATMStatusBadge status={atm.maintenanceStatus} type="maintenance" />
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Location:</span>
                    <span className="text-sm">{atm.location.address}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Last Service:</span>
                    <span className="text-sm">
                      {new Date(atm.lastMaintenance).toLocaleDateString()}
                    </span>
                  </div>
                  <Button 
                    className="w-full mt-4" 
                    onClick={() => handleScheduleMaintenance(atm.id)}
                  >
                    Schedule Maintenance
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {needsMaintenanceAtms.length === 0 && (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              No ATMs currently require maintenance
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AdminMaintenance;
