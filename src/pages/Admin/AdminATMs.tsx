
import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Table, 
  TableBody, 
  TableCaption, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { mockAtms } from '@/utils/mockData';
import ATMStatusBadge from '@/components/ATMStatusBadge';
import { toast } from '@/components/ui/sonner';

const AdminATMs: React.FC = () => {
  const [atms, setAtms] = useState([...mockAtms]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string | null>(null);
  
  const filteredATMs = atms.filter(atm => {
    const matchesSearch = atm.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         atm.location.address.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus ? atm.status === filterStatus : true;
    return matchesSearch && matchesFilter;
  });
  
  const handleRefill = (atmId: string) => {
    setAtms(atms.map(atm => {
      if (atm.id === atmId) {
        return {
          ...atm,
          cashLevel: 'full',
          status: atm.status === 'low-cash' ? 'operational' : atm.status
        };
      }
      return atm;
    }));
    
    toast.success('Cash refill scheduled');
  };
  
  const handleMaintenance = (atmId: string) => {
    setAtms(atms.map(atm => {
      if (atm.id === atmId) {
        return {
          ...atm,
          status: atm.status === 'operational' ? 'maintenance' : 'operational',
        };
      }
      return atm;
    }));
    
    toast.success('Maintenance status updated');
  };
  
  const handleReset = (atmId: string) => {
    setAtms(atms.map(atm => {
      if (atm.id === atmId) {
        return {
          ...atm,
          status: 'operational',
          maintenanceStatus: 'good',
        };
      }
      return atm;
    }));
    
    toast.success('ATM reset successful');
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold tracking-tight">ATM Management</h1>
          <Button onClick={() => setAtms([...mockAtms])}>Reset All</Button>
        </div>
        
        {/* Filters */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle>Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Search ATMs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <Button 
                  variant={filterStatus === null ? "default" : "outline"}
                  onClick={() => setFilterStatus(null)}
                  className="whitespace-nowrap"
                >
                  All
                </Button>
                <Button 
                  variant={filterStatus === 'operational' ? "default" : "outline"}
                  onClick={() => setFilterStatus('operational')}
                  className="bg-finGreen-600 hover:bg-finGreen-700 text-white whitespace-nowrap"
                >
                  Operational
                </Button>
                <Button 
                  variant={filterStatus === 'low-cash' ? "default" : "outline"}
                  onClick={() => setFilterStatus('low-cash')}
                  className="bg-amber-500 hover:bg-amber-600 text-white whitespace-nowrap"
                >
                  Low Cash
                </Button>
                <Button 
                  variant={filterStatus === 'maintenance' ? "default" : "outline"}
                  onClick={() => setFilterStatus('maintenance')}
                  className="bg-amber-500 hover:bg-amber-600 text-white whitespace-nowrap"
                >
                  Maintenance
                </Button>
                <Button 
                  variant={filterStatus === 'offline' ? "default" : "outline"}
                  onClick={() => setFilterStatus('offline')}
                  className="bg-red-500 hover:bg-red-600 text-white whitespace-nowrap"
                >
                  Offline
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* ATM Table */}
        <Card>
          <CardContent className="pt-6">
            <Table>
              <TableCaption>List of all ATMs in the system</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Cash Level</TableHead>
                  <TableHead>Maintenance</TableHead>
                  <TableHead>Queue</TableHead>
                  <TableHead>Last Updated</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredATMs.map((atm) => (
                  <TableRow key={atm.id}>
                    <TableCell className="font-medium">{atm.name}</TableCell>
                    <TableCell>
                      <div>
                        <div>{atm.location.address}</div>
                        <div className="text-xs text-muted-foreground">{atm.location.city}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <ATMStatusBadge status={atm.status} />
                    </TableCell>
                    <TableCell>
                      <ATMStatusBadge status={atm.cashLevel} type="cash" />
                    </TableCell>
                    <TableCell>
                      <ATMStatusBadge status={atm.maintenanceStatus} type="maintenance" />
                    </TableCell>
                    <TableCell>{atm.queueLength} people</TableCell>
                    <TableCell>{new Date(atm.lastUpdated).toLocaleTimeString()}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="outline" size="sm">Actions</Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuLabel>ATM Operations</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => handleRefill(atm.id)}>
                            Schedule Refill
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleMaintenance(atm.id)}>
                            {atm.status === 'maintenance' ? 'Complete Maintenance' : 'Schedule Maintenance'}
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleReset(atm.id)}>
                            Reset ATM
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem>View Details</DropdownMenuItem>
                          <DropdownMenuItem>View Logs</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
                
                {filteredATMs.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-6 text-muted-foreground">
                      No ATMs found matching your criteria
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default AdminATMs;
