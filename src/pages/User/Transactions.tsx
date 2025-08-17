
import React from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import TransactionHistory from '@/components/TransactionHistory';

const Transactions: React.FC = () => {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold tracking-tight">Transactions</h1>
        </div>
        <TransactionHistory />
      </div>
    </DashboardLayout>
  );
};

export default Transactions;
