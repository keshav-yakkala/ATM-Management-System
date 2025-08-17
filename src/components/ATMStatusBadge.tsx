
import React from 'react';
import { ATMStatus, CashLevel, MaintenanceStatus } from '@/utils/mockData';

interface StatusBadgeProps {
  status: ATMStatus | CashLevel | MaintenanceStatus;
  type?: 'status' | 'cash' | 'maintenance';
}

const ATMStatusBadge: React.FC<StatusBadgeProps> = ({ status, type = 'status' }) => {
  let badgeClass = '';
  let label = status;
  
  if (type === 'status') {
    switch (status as ATMStatus) {
      case 'operational':
        badgeClass = 'status-badge-success';
        break;
      case 'low-cash':
        badgeClass = 'status-badge-warning';
        break;
      case 'maintenance':
        badgeClass = 'status-badge-warning';
        break;
      case 'offline':
        badgeClass = 'status-badge-error';
        break;
      default:
        badgeClass = 'status-badge-info';
    }
  } else if (type === 'cash') {
    switch (status as CashLevel) {
      case 'high':
        badgeClass = 'status-badge-success';
        break;
      case 'medium':
        badgeClass = 'status-badge-success';
        break;
      case 'low':
        badgeClass = 'status-badge-warning';
        break;
      case 'empty':
        badgeClass = 'status-badge-error';
        break;
      default:
        badgeClass = 'status-badge-info';
    }
  } else if (type === 'maintenance') {
    switch (status as MaintenanceStatus) {
      case 'up-to-date':
        badgeClass = 'status-badge-success';
        break;
      case 'due-soon':
        badgeClass = 'status-badge-warning';
        break;
      case 'overdue':
        badgeClass = 'status-badge-error';
        break;
      default:
        badgeClass = 'status-badge-info';
    }
  }
  
  // Format label to be more readable
  const labelText = typeof label === 'string' ? label : String(label);
  let displayLabel = labelText;
  
  if (labelText.includes('-')) {
    const parts = labelText.split('-');
    displayLabel = parts.map(part => part.charAt(0).toUpperCase() + part.slice(1)).join(' ');
  } else {
    displayLabel = labelText.charAt(0).toUpperCase() + labelText.slice(1);
  }

  return (
    <span className={badgeClass}>
      {displayLabel}
    </span>
  );
};

export default ATMStatusBadge;
