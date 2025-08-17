import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { generateMaintenancePredictions, mockAtms } from '@/utils/mockData';
import { toast } from 'sonner';

const AdminPredictions: React.FC = () => {
  const [predictions, setPredictions] = useState(generateMaintenancePredictions());
  const [loading, setLoading] = useState(false);

  const generateUsageForecast = () => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const hours = Array.from({ length: 24 }, (_, i) => i);
    
    const weeklyForecast = days.map(day => {
      const base = day === 'Sat' || day === 'Sun' ? 70 : 100;
      return {
        day,
        transactions: Math.floor(base * (0.8 + Math.random() * 0.4)),
        visitors: Math.floor((base * (0.8 + Math.random() * 0.4)) * 1.2),
      };
    });
    
    const hourlyForecast = hours.map(hour => {
      let activity;
      if (hour < 6) activity = 0.1;
      else if (hour < 9) activity = 0.3 + (hour - 6) * 0.2;
      else if (hour < 12) activity = 0.7 + (hour - 9) * 0.1;
      else if (hour < 14) activity = 1.0;
      else if (hour < 17) activity = 0.8;
      else if (hour < 20) activity = 0.6;
      else activity = 0.3;
      
      activity = activity * (0.9 + Math.random() * 0.2);
      
      return {
        hour: `${hour}:00`,
        activity: Math.floor(activity * 100),
        waitTime: Math.floor(activity * 8),
      };
    });
    
    return { weeklyForecast, hourlyForecast };
  };

  const generateCashForecast = () => {
    const days = Array.from({ length: 14 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() + i);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    });
    
    const forecasts = mockAtms.slice(0, 5).map(atm => {
      let initialCash;
      switch (atm.cashLevel) {
        case 'full': initialCash = 100; break;
        case 'medium': initialCash = 60; break;
        case 'low': initialCash = 30; break;
        case 'empty': initialCash = 5; break;
        default: initialCash = 50;
      }
      
      const dailyUsage = 5 + Math.random() * 10;
      
      const forecast = days.map((day, index) => {
        const projected = Math.max(0, initialCash - (dailyUsage * index));
        return {
          day,
          [atm.name]: projected,
        };
      });
      
      let criticalDay = forecast.findIndex(day => {
        const value = day[atm.name] as number;
        return value < 10
      });
      criticalDay = criticalDay === -1 ? forecast.length : criticalDay;
      
      return {
        atm,
        forecast,
        criticalDay,
      };
    });
    
    const mergedForecast = days.map((day, i) => {
      const point: any = { day };
      forecasts.forEach(f => {
        point[f.atm.name] = f.forecast[i][f.atm.name];
      });
      return point;
    });
    
    return {
      forecasts,
      mergedForecast
    };
  };

  const { weeklyForecast, hourlyForecast } = generateUsageForecast();
  const { forecasts, mergedForecast } = generateCashForecast();
  
  const handleRefreshPredictions = () => {
    setLoading(true);
    setTimeout(() => {
      setPredictions(generateMaintenancePredictions());
      setLoading(false);
      toast.success('AI predictions updated');
    }, 1500);
  };
  
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold tracking-tight">AI Predictions</h1>
          <Button onClick={handleRefreshPredictions} disabled={loading}>
            {loading ? 'Updating...' : 'Refresh Predictions'}
          </Button>
        </div>
        
        <Tabs defaultValue="cash">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="cash">Cash Forecasts</TabsTrigger>
            <TabsTrigger value="usage">Usage Patterns</TabsTrigger>
            <TabsTrigger value="maintenance">Maintenance Predictions</TabsTrigger>
          </TabsList>
          
          <TabsContent value="cash" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Cash Level Forecasts</CardTitle>
                <CardDescription>Projected cash levels for the next 14 days</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-96">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={mergedForecast}
                      margin={{ top: 10, right: 30, left: 0, bottom: 30 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="day" 
                        angle={-45} 
                        textAnchor="end" 
                        height={70}
                      />
                      <YAxis 
                        label={{ 
                          value: 'Cash remaining (%)', 
                          angle: -90, 
                          position: 'insideLeft',
                          style: { textAnchor: 'middle' } 
                        }} 
                      />
                      <Tooltip />
                      <Legend />
                      {mockAtms.slice(0, 5).map((atm, i) => (
                        <Area 
                          key={atm.id}
                          type="monotone" 
                          dataKey={atm.name} 
                          stroke={
                            i === 0 ? '#1890FF' : 
                            i === 1 ? '#28C387' : 
                            i === 2 ? '#F59E0B' : 
                            i === 3 ? '#EF4444' : 
                            '#8B5CF6'
                          }
                          fill={
                            i === 0 ? '#1890FF33' : 
                            i === 1 ? '#28C38733' : 
                            i === 2 ? '#F59E0B33' : 
                            i === 3 ? '#EF444433' : 
                            '#8B5CF633'
                          }
                        />
                      ))}
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {forecasts.map(({ atm, criticalDay }) => (
                <Card key={atm.id}>
                  <CardHeader className="pb-2">
                    <CardTitle>{atm.name}</CardTitle>
                    <CardDescription>{atm.location.address}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm text-muted-foreground">Current cash level</span>
                        <span className="text-sm font-medium">
                          {atm.cashLevel === 'full' ? '100%' :
                           atm.cashLevel === 'medium' ? '60%' :
                           atm.cashLevel === 'low' ? '30%' : '5%'}
                        </span>
                      </div>
                      <Progress 
                        value={
                          atm.cashLevel === 'full' ? 100 :
                          atm.cashLevel === 'medium' ? 60 :
                          atm.cashLevel === 'low' ? 30 : 5
                        } 
                        className={
                          atm.cashLevel === 'full' || atm.cashLevel === 'medium' ? 
                            'bg-finGreen-200 [&>div]:bg-finGreen-600' : 
                          atm.cashLevel === 'low' ? 
                            'bg-amber-200 [&>div]:bg-amber-600' : 
                            'bg-red-200 [&>div]:bg-red-600'
                        }
                      />
                    </div>
                    
                    <div>
                      <p className="text-sm mb-1">
                        <span className="font-medium">Cash refill required in: </span>
                        <span className={
                          criticalDay < 3 ? 'text-red-500 font-bold' : 
                          criticalDay < 6 ? 'text-amber-500 font-bold' : 
                          'text-finGreen-600 font-bold'
                        }>
                          {criticalDay === forecasts[0].forecast.length ? '14+' : criticalDay} days
                        </span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Confidence: {85 + Math.floor(Math.random() * 10)}%
                      </p>
                    </div>
                  </CardContent>
                  <CardFooter className="pt-0">
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={() => {
                        toast("Schedule refill", {
                          description: `A cash refill for ${atm.name} would be scheduled here.`
                        });
                      }}
                    >
                      Schedule Refill
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </TabsContent>
          
          <TabsContent value="usage" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Weekly Usage Pattern</CardTitle>
                  <CardDescription>Predicted transactions and visitors by day</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={weeklyForecast}
                        margin={{ top: 10, right: 30, left: 0, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="day" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="transactions" name="Transactions" fill="#1890FF" />
                        <Bar dataKey="visitors" name="Visitors" fill="#28C387" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>Hourly Activity Pattern</CardTitle>
                  <CardDescription>Predicted activity level and wait times by hour</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={hourlyForecast}
                        margin={{ top: 10, right: 30, left: 0, bottom: 30 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis 
                          dataKey="hour" 
                          angle={-45} 
                          textAnchor="end" 
                          height={70}
                          interval={2}
                        />
                        <YAxis yAxisId="left" />
                        <YAxis yAxisId="right" orientation="right" />
                        <Tooltip />
                        <Legend />
                        <Line 
                          yAxisId="left"
                          type="monotone" 
                          dataKey="activity" 
                          name="Activity Level" 
                          stroke="#1890FF"
                          activeDot={{ r: 8 }}
                        />
                        <Line 
                          yAxisId="right"
                          type="monotone" 
                          dataKey="waitTime" 
                          name="Wait Time (min)" 
                          stroke="#F59E0B"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            <Card className="bg-blue-50 border-blue-200">
              <CardHeader>
                <CardTitle className="text-blue-800">AI Insights</CardTitle>
                <CardDescription className="text-blue-700">
                  Actionable recommendations based on usage patterns
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-white p-4 rounded-md shadow-sm">
                  <h3 className="font-medium mb-2">Peak Time Optimization</h3>
                  <p className="text-sm text-muted-foreground">
                    Consider scheduling cash refills during low activity hours (2AM-5AM) to 
                    minimize disruption. Our data shows wait times decrease by 35% when refills 
                    are done outside of banking hours.
                  </p>
                </div>
                
                <div className="bg-white p-4 rounded-md shadow-sm">
                  <h3 className="font-medium mb-2">Weekend Demand Forecasting</h3>
                  <p className="text-sm text-muted-foreground">
                    Analysis predicts a 27% increase in weekend usage for ATMs in commercial 
                    areas. Consider increasing cash levels in the MG Road and Indiranagar ATMs 
                    before weekends to prevent low-cash conditions.
                  </p>
                </div>
                
                <div className="bg-white p-4 rounded-md shadow-sm">
                  <h3 className="font-medium mb-2">Queue Management</h3>
                  <p className="text-sm text-muted-foreground">
                    Historical data suggests deploying additional support staff between
                    12PM-2PM on weekdays would reduce customer wait times by approximately 40%.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="maintenance" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {predictions.map((pred, i) => (
                <Card 
                  key={i}
                  className={pred.hardwareFailureProbability.probability > 0.15 ? 'border-red-200' : ''}
                >
                  <CardHeader>
                    <CardTitle>{pred.atmName}</CardTitle>
                    <CardDescription>Maintenance Prediction</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm text-muted-foreground">Hardware failure probability</span>
                        <span className={`text-sm font-medium ${
                          pred.hardwareFailureProbability.probability > 0.15 ? 'text-red-500' : 
                          pred.hardwareFailureProbability.probability > 0.1 ? 'text-amber-500' : 'text-finGreen-700'
                        }`}>
                          {(pred.hardwareFailureProbability.probability * 100).toFixed(1)}%
                        </span>
                      </div>
                      <Progress 
                        value={pred.hardwareFailureProbability.probability * 100} 
                        className={
                          pred.hardwareFailureProbability.probability > 0.15 ? 
                            'bg-red-100 [&>div]:bg-red-600' : 
                          pred.hardwareFailureProbability.probability > 0.1 ? 
                            'bg-amber-100 [&>div]:bg-amber-600' : 
                            'bg-finGreen-100 [&>div]:bg-finGreen-600'
                        }
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <p className="text-sm">
                        <span className="font-medium">Next recommended maintenance: </span>
                        <span className="text-finBlue-600">
                          {pred.hardwareFailureProbability.nextMaintenanceDate}
                        </span>
                      </p>
                      
                      <div className="bg-muted p-3 rounded-md">
                        <h4 className="font-medium text-sm mb-1">Suggested Actions:</h4>
                        <ul className="text-sm text-muted-foreground space-y-1">
                          {pred.hardwareFailureProbability.probability > 0.15 && (
                            <>
                              <li>• Schedule immediate hardware inspection</li>
                              <li>• Backup transaction data</li>
                              <li>• Prepare replacement parts</li>
                            </>
                          )}
                          {pred.hardwareFailureProbability.probability > 0.1 && pred.hardwareFailureProbability.probability <= 0.15 && (
                            <>
                              <li>• Schedule maintenance within 7 days</li>
                              <li>• Monitor system logs for anomalies</li>
                            </>
                          )}
                          {pred.hardwareFailureProbability.probability <= 0.1 && (
                            <>
                              <li>• Regular maintenance schedule adequate</li>
                              <li>• No immediate action required</li>
                            </>
                          )}
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <div className="flex gap-2 w-full">
                      <Button
                        variant={pred.hardwareFailureProbability.probability > 0.15 ? "default" : "outline"}
                        className={pred.hardwareFailureProbability.probability > 0.15 ? "bg-finBlue-600 hover:bg-finBlue-700 flex-1" : "flex-1"}
                        onClick={() => {
                          toast("Maintenance scheduled", {
                            description: `Maintenance for ${pred.atmName} has been scheduled.`
                          });
                        }}
                      >
                        Schedule Maintenance
                      </Button>
                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() => {
                          toast("Diagnostic requested", {
                            description: `Remote diagnostics for ${pred.atmName} have been initiated.`
                          });
                        }}
                      >
                        Run Diagnostics
                      </Button>
                    </div>
                  </CardFooter>
                </Card>
              ))}
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle>Maintenance History & Predictions</CardTitle>
                <CardDescription>Historical maintenance data with AI-projected failure points</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-96">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      margin={{ top: 10, right: 30, left: 0, bottom: 30 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="date" 
                        type="category"
                        allowDuplicatedCategory={false}
                        angle={-45} 
                        textAnchor="end" 
                        height={70}
                      />
                      <YAxis 
                        label={{ 
                          value: 'System Health Score', 
                          angle: -90, 
                          position: 'insideLeft',
                          style: { textAnchor: 'middle' } 
                        }} 
                      />
                      <Tooltip />
                      <Legend />
                      {mockAtms.slice(0, 3).map((atm, i) => {
                        const pastDates = Array.from({ length: 8 }, (_, idx) => {
                          const date = new Date();
                          date.setDate(date.getDate() - (idx * 30));
                          return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
                        }).reverse();
                        
                        const futureDates = Array.from({ length: 4 }, (_, idx) => {
                          const date = new Date();
                          date.setDate(date.getDate() + ((idx + 1) * 30));
                          return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
                        });
                        
                        const allDates = [...pastDates, ...futureDates];
                        
                        const pastData = pastDates.map((date, idx) => {
                          const baseScore = 85 + Math.random() * 10;
                          const hadMaintenance = idx % 3 === 0;
                          return {
                            date,
                            [atm.name]: hadMaintenance ? 95 : baseScore - (idx * 1.5),
                          };
                        });
                        
                        const futureData = futureDates.map((date, idx) => {
                          const lastPastScore = pastData[pastData.length - 1][atm.name] as number;
                          return {
                            date,
                            [atm.name]: Math.max(50, lastPastScore - (idx + 1) * 8),
                          };
                        });
                        
                        const data = [...pastData, ...futureData];
                        
                        const isPastDate = (date: string) => pastDates.includes(date);
                        const pastData1 = data.filter(d => isPastDate(d.date));
                        const futureData1 = data.filter(d => !isPastDate(d.date));
                        
                        return (
                          <React.Fragment key={atm.id}>
                            <Line
                              data={pastData1}
                              type="monotone"
                              dataKey={atm.name}
                              stroke={
                                i === 0 ? '#1890FF' : 
                                i === 1 ? '#28C387' : 
                                '#F59E0B'
                              }
                              strokeDasharray=""
                            />
                            <Line
                              data={futureData1}
                              type="monotone"
                              dataKey={atm.name}
                              stroke={
                                i === 0 ? '#1890FF' : 
                                i === 1 ? '#28C387' : 
                                '#F59E0B'
                              }
                              strokeDasharray="3 3"
                            />
                          </React.Fragment>
                        );
                      })}
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default AdminPredictions;
