
import React from 'react';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import ATMStatusBadge from '@/components/ATMStatusBadge';
import { ATM } from '@/utils/mockData';

interface ATMCardProps {
  atm: ATM;
  distance?: number;
  showDetails?: boolean;
  onViewDetails?: (atmId: string) => void;
  onViewMap?: (atmId: string) => void;
}

const ATMCard: React.FC<ATMCardProps> = ({ 
  atm, 
  distance, 
  showDetails = false, 
  onViewDetails, 
  onViewMap 
}) => {
  const formatDistance = (dist?: number) => {
    if (!dist) return '';
    return dist < 1 ? `${Math.round(dist * 1000)} m` : `${dist.toFixed(1)} km`;
  };

  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-lg font-medium">{atm.name}</h3>
            <p className="text-sm text-muted-foreground">{atm.location.address}</p>
          </div>
          <ATMStatusBadge status={atm.status} />
        </div>
      </CardHeader>
      <CardContent className="pb-2">
        <div className="space-y-2">
          {distance !== undefined && (
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Distance:</span>
              <span className="font-medium">{formatDistance(distance)}</span>
            </div>
          )}
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Queue:</span>
            <span className="font-medium">{atm.queueLength} people</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Wait Time:</span>
            <span className="font-medium">{atm.avgWaitTime} min</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Cash Level:</span>
            <ATMStatusBadge status={atm.cashLevel} type="cash" />
          </div>
          
          {showDetails && (
            <>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Maintenance:</span>
                <ATMStatusBadge status={atm.maintenanceStatus} type="maintenance" />
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Uptime:</span>
                <span className="font-medium">{atm.uptime.toFixed(1)}%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Updated:</span>
                <span className="font-medium">{new Date(atm.lastUpdated).toLocaleTimeString()}</span>
              </div>
            </>
          )}
        </div>
      </CardContent>
      <CardFooter className="pt-2">
        <div className="flex justify-between w-full gap-2">
          {!showDetails && onViewDetails && (
            <Button 
              variant="outline" 
              className="flex-1" 
              onClick={() => onViewDetails(atm.id)}
            >
              Details
            </Button>
          )}
          <Button 
            onClick={() => onViewMap && onViewMap(atm.id)} 
            className="flex-1 bg-finBlue-600 hover:bg-finBlue-700"
          >
            View on Map
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
};

export default ATMCard;
