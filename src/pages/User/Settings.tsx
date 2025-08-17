
import React, { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';

const Settings = () => {
  const { user, updateUser } = useAuth();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    notificationPreferences: {
      email: true,
      sms: true,
      push: false,
    },
    alertTypes: {
      nearbyAtm: true,
      lowCash: true,
      maintenance: false,
      queueAlerts: true,
    }
  });
  
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };
  
  const handleNotificationChange = (type: keyof typeof formData.notificationPreferences, checked: boolean) => {
    setFormData({
      ...formData,
      notificationPreferences: {
        ...formData.notificationPreferences,
        [type]: checked
      }
    });
  };
  
  const handleAlertTypeChange = (type: keyof typeof formData.alertTypes, checked: boolean) => {
    setFormData({
      ...formData,
      alertTypes: {
        ...formData.alertTypes,
        [type]: checked
      }
    });
  };
  
  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Update user profile
    
    // Simulate API call
    setTimeout(() => {
      updateUser({
        ...user,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
      });
      
      toast("Profile updated successfully");
    }, 500);
  };
  
  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate passwords
    if (newPassword !== confirmPassword) {
      toast("Passwords do not match");
      return;
    }
    
    if (newPassword.length < 8) {
      toast("Password must be at least 8 characters");
      return;
    }
    
    // Simulate API call
    setTimeout(() => {
      toast("Password updated successfully");
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }, 500);
  };
  
  const handleNotificationsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Simulate API call
    setTimeout(() => {
      toast("Notification preferences updated");
    }, 500);
  };
  
  // Handle account deletion (just a demo)
  const handleDeleteAccount = () => {
    // Show a warning toast
    toast("Account deletion not implemented", { 
      description: "This is just a demo. Account deletion would require additional confirmation."
    });
  };
  
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Account Settings</h1>
          <p className="text-muted-foreground">
            Manage your account settings and preferences
          </p>
        </div>
        
        <Tabs defaultValue="profile" className="space-y-4">
          <TabsList>
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
            <TabsTrigger value="security">Security</TabsTrigger>
          </TabsList>
          
          <TabsContent value="profile">
            <form onSubmit={handleProfileSubmit}>
              <Card>
                <CardHeader>
                  <CardTitle>Personal Information</CardTitle>
                  <CardDescription>
                    Update your personal information and contact details
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input 
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                    />
                  </div>
                  
                  <div className="grid gap-2">
                    <Label htmlFor="email">Email</Label>
                    <Input 
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange}
                    />
                  </div>
                  
                  <div className="grid gap-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input 
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                    />
                    <p className="text-xs text-muted-foreground">
                      Your phone number is used for SMS notifications.
                    </p>
                  </div>
                </CardContent>
                <CardFooter className="flex justify-between">
                  <Button variant="outline">Cancel</Button>
                  <Button type="submit">Save Changes</Button>
                </CardFooter>
              </Card>
            </form>
          </TabsContent>
          
          <TabsContent value="notifications">
            <form onSubmit={handleNotificationsSubmit}>
              <Card>
                <CardHeader>
                  <CardTitle>Notification Preferences</CardTitle>
                  <CardDescription>
                    Choose how you want to receive notifications
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">Notification Methods</h3>
                    <div className="grid gap-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <Label htmlFor="email-notifications" className="font-medium">
                            Email Notifications
                          </Label>
                          <p className="text-sm text-muted-foreground">
                            Receive notifications via email
                          </p>
                        </div>
                        <Switch 
                          id="email-notifications" 
                          checked={formData.notificationPreferences.email}
                          onCheckedChange={(checked) => 
                            handleNotificationChange('email', checked)
                          }
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <Label htmlFor="sms-notifications" className="font-medium">
                            SMS Notifications
                          </Label>
                          <p className="text-sm text-muted-foreground">
                            Receive notifications via SMS
                          </p>
                        </div>
                        <Switch 
                          id="sms-notifications" 
                          checked={formData.notificationPreferences.sms}
                          onCheckedChange={(checked) => 
                            handleNotificationChange('sms', checked)
                          }
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <Label htmlFor="push-notifications" className="font-medium">
                            Push Notifications
                          </Label>
                          <p className="text-sm text-muted-foreground">
                            Receive push notifications (mobile app only)
                          </p>
                        </div>
                        <Switch 
                          id="push-notifications" 
                          checked={formData.notificationPreferences.push}
                          onCheckedChange={(checked) => 
                            handleNotificationChange('push', checked)
                          }
                        />
                      </div>
                    </div>
                  </div>
                  
                  <Separator />
                  
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">Alert Types</h3>
                    <div className="grid gap-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <Label htmlFor="nearby-atm" className="font-medium">
                            Nearby ATM Alerts
                          </Label>
                          <p className="text-sm text-muted-foreground">
                            Notify me about ATMs near my location
                          </p>
                        </div>
                        <Switch 
                          id="nearby-atm" 
                          checked={formData.alertTypes.nearbyAtm}
                          onCheckedChange={(checked) => 
                            handleAlertTypeChange('nearbyAtm', checked)
                          }
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <Label htmlFor="low-cash" className="font-medium">
                            Low Cash Alerts
                          </Label>
                          <p className="text-sm text-muted-foreground">
                            Notify me when ATMs are running low on cash
                          </p>
                        </div>
                        <Switch 
                          id="low-cash" 
                          checked={formData.alertTypes.lowCash}
                          onCheckedChange={(checked) => 
                            handleAlertTypeChange('lowCash', checked)
                          }
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <Label htmlFor="maintenance" className="font-medium">
                            Maintenance Alerts
                          </Label>
                          <p className="text-sm text-muted-foreground">
                            Notify me about ATM maintenance schedules
                          </p>
                        </div>
                        <Switch 
                          id="maintenance" 
                          checked={formData.alertTypes.maintenance}
                          onCheckedChange={(checked) => 
                            handleAlertTypeChange('maintenance', checked)
                          }
                        />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <Label htmlFor="queue-alerts" className="font-medium">
                            Queue Alerts
                          </Label>
                          <p className="text-sm text-muted-foreground">
                            Notify me about ATM queue lengths
                          </p>
                        </div>
                        <Switch 
                          id="queue-alerts" 
                          checked={formData.alertTypes.queueAlerts}
                          onCheckedChange={(checked) => 
                            handleAlertTypeChange('queueAlerts', checked)
                          }
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button type="submit" className="ml-auto">
                    Save Preferences
                  </Button>
                </CardFooter>
              </Card>
            </form>
          </TabsContent>
          
          <TabsContent value="security">
            <div className="space-y-6">
              <form onSubmit={handlePasswordSubmit}>
                <Card>
                  <CardHeader>
                    <CardTitle>Change Password</CardTitle>
                    <CardDescription>
                      Update your password to keep your account secure
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-2">
                      <Label htmlFor="old-password">Current Password</Label>
                      <Input 
                        id="old-password"
                        type="password"
                        value={oldPassword}
                        onChange={(e) => setOldPassword(e.target.value)}
                      />
                    </div>
                    
                    <div className="grid gap-2">
                      <Label htmlFor="new-password">New Password</Label>
                      <Input 
                        id="new-password"
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                      />
                    </div>
                    
                    <div className="grid gap-2">
                      <Label htmlFor="confirm-password">Confirm New Password</Label>
                      <Input 
                        id="confirm-password"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                      />
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button type="submit" className="ml-auto">Update Password</Button>
                  </CardFooter>
                </Card>
              </form>
              
              <Card className="border-destructive border-2">
                <CardHeader>
                  <CardTitle className="text-destructive">Danger Zone</CardTitle>
                  <CardDescription>
                    These actions are irreversible
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <h3 className="font-medium">Delete Account</h3>
                    <p className="text-sm text-muted-foreground">
                      Permanently delete your account and all associated data
                    </p>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button 
                    variant="destructive" 
                    onClick={handleDeleteAccount}
                  >
                    Delete Account
                  </Button>
                </CardFooter>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default Settings;
