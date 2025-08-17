
import React, { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { toast } from '@/components/ui/sonner';
import { generateAlerts } from '@/utils/mockData';
import { useAuth } from '@/contexts/AuthContext';

const Notifications: React.FC = () => {
  const { user } = useAuth();
  const [emailNotifications, setEmailNotifications] = useState({
    transactions: true,
    atmAvailability: true,
    personalBanking: false,
  });
  
  const [smsNotifications, setSmsNotifications] = useState({
    transactions: true,
    atmAvailability: false,
    personalBanking: false,
  });
  
  const [contactInfo, setContactInfo] = useState({
    email: user?.email || '',
    phone: '+91 98765 43210' // Mock phone number
  });
  
  const [alerts, setAlerts] = useState(
    generateAlerts()
      .filter(alert => alert.type === 'transaction' || alert.type === 'low-cash')
      .slice(0, 5)
  );
  
  const handleToggleEmailNotification = (key: keyof typeof emailNotifications) => {
    setEmailNotifications(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };
  
  const handleToggleSmsNotification = (key: keyof typeof smsNotifications) => {
    setSmsNotifications(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };
  
  const handleSaveContactInfo = () => {
    toast.success('Contact information updated');
  };
  
  const handleSaveNotificationPreferences = () => {
    toast.success('Notification preferences updated');
  };
  
  const handleMarkAllAsRead = () => {
    setAlerts(alerts.map(alert => ({ ...alert, read: true })));
    toast('All notifications marked as read');
  };
  
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold tracking-tight">Notifications</h1>
          <Button variant="outline" onClick={handleMarkAllAsRead}>Mark All As Read</Button>
        </div>
        
        <Tabs defaultValue="alerts">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="alerts">Recent Alerts</TabsTrigger>
            <TabsTrigger value="preferences">Notification Preferences</TabsTrigger>
          </TabsList>
          
          <TabsContent value="alerts" className="space-y-4">
            {alerts.length > 0 ? (
              alerts.map((alert) => (
                <Card key={alert.id} className={`${!alert.read ? 'border-l-4 border-l-finBlue-600' : ''}`}>
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-base">
                        {alert.type === 'transaction' ? 'Transaction Alert' : 'ATM Status Update'}
                      </CardTitle>
                      <span className="text-xs text-muted-foreground">
                        {new Date(alert.timestamp).toLocaleString()}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p>{alert.message}</p>
                  </CardContent>
                  <CardFooter className="pt-2 text-sm text-muted-foreground">
                    {!alert.read ? (
                      <span className="text-finBlue-600">New</span>
                    ) : (
                      <span>Read</span>
                    )}
                  </CardFooter>
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="py-8">
                  <div className="text-center">
                    <h3 className="text-lg font-medium mb-2">No Notifications</h3>
                    <p className="text-muted-foreground">You don't have any notifications at this time.</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
          
          <TabsContent value="preferences" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Contact Information</CardTitle>
                <CardDescription>
                  Update your email and phone number for notifications
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input 
                    id="email" 
                    type="email" 
                    value={contactInfo.email}
                    onChange={(e) => setContactInfo({...contactInfo, email: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input 
                    id="phone" 
                    type="tel" 
                    value={contactInfo.phone}
                    onChange={(e) => setContactInfo({...contactInfo, phone: e.target.value})}
                  />
                </div>
              </CardContent>
              <CardFooter>
                <Button onClick={handleSaveContactInfo}>Save Contact Info</Button>
              </CardFooter>
            </Card>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Email Notifications</CardTitle>
                  <CardDescription>
                    Choose which notifications to receive via email
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Transaction Alerts</Label>
                      <p className="text-sm text-muted-foreground">Receive alerts about your transactions</p>
                    </div>
                    <Switch
                      checked={emailNotifications.transactions}
                      onCheckedChange={() => handleToggleEmailNotification('transactions')}
                    />
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>ATM Availability</Label>
                      <p className="text-sm text-muted-foreground">Updates about nearby ATM status</p>
                    </div>
                    <Switch
                      checked={emailNotifications.atmAvailability}
                      onCheckedChange={() => handleToggleEmailNotification('atmAvailability')}
                    />
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Personal Banking</Label>
                      <p className="text-sm text-muted-foreground">Updates about your banking services</p>
                    </div>
                    <Switch
                      checked={emailNotifications.personalBanking}
                      onCheckedChange={() => handleToggleEmailNotification('personalBanking')}
                    />
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>SMS Notifications</CardTitle>
                  <CardDescription>
                    Choose which notifications to receive via SMS
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Transaction Alerts</Label>
                      <p className="text-sm text-muted-foreground">Receive alerts about your transactions</p>
                    </div>
                    <Switch
                      checked={smsNotifications.transactions}
                      onCheckedChange={() => handleToggleSmsNotification('transactions')}
                    />
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>ATM Availability</Label>
                      <p className="text-sm text-muted-foreground">Updates about nearby ATM status</p>
                    </div>
                    <Switch
                      checked={smsNotifications.atmAvailability}
                      onCheckedChange={() => handleToggleSmsNotification('atmAvailability')}
                    />
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Personal Banking</Label>
                      <p className="text-sm text-muted-foreground">Updates about your banking services</p>
                    </div>
                    <Switch
                      checked={smsNotifications.personalBanking}
                      onCheckedChange={() => handleToggleSmsNotification('personalBanking')}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
            
            <Button 
              onClick={handleSaveNotificationPreferences}
              className="w-full bg-finBlue-600 hover:bg-finBlue-700"
            >
              Save Notification Preferences
            </Button>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default Notifications;
