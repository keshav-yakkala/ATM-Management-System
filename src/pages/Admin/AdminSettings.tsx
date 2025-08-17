
import React from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/components/ui/sonner';

const AdminSettings = () => {
  const handleSave = () => {
    toast.success('Settings saved successfully');
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold tracking-tight">System Settings</h1>
          <Button onClick={handleSave}>Save Changes</Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="alerts-email">Email Alerts</Label>
              <Switch id="alerts-email" defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="alerts-sms">SMS Alerts</Label>
              <Switch id="alerts-sms" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>ATM Thresholds</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="low-cash">Low Cash Threshold (%)</Label>
              <Input id="low-cash" type="number" defaultValue={20} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="maintenance-interval">Maintenance Interval (days)</Label>
              <Input id="maintenance-interval" type="number" defaultValue={30} />
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default AdminSettings;
