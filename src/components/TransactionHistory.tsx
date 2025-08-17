
import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Transaction {
  id: string;
  date: string;
  type: string;
  amount: number;
  status: 'success' | 'pending' | 'failed';
}

// Mock transactions data
const mockTransactions: Transaction[] = [
  {
    id: '1',
    date: '2024-04-27 10:30 AM',
    type: 'Withdrawal',
    amount: 200,
    status: 'success',
  },
  {
    id: '2',
    date: '2024-04-27 11:15 AM',
    type: 'Balance Check',
    amount: 0,
    status: 'success',
  },
  {
    id: '3',
    date: '2024-04-27 12:00 PM',
    type: 'Withdrawal',
    amount: 500,
    status: 'pending',
  },
];

const TransactionHistory: React.FC = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Transactions</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mockTransactions.map((transaction) => (
              <TableRow key={transaction.id}>
                <TableCell>{transaction.date}</TableCell>
                <TableCell>{transaction.type}</TableCell>
                <TableCell>₹{transaction.amount}</TableCell>
                <TableCell>
                  <span
                    className={`px-2 py-1 rounded-full text-xs ${
                      transaction.status === 'success'
                        ? 'bg-green-100 text-green-800'
                        : transaction.status === 'pending'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {transaction.status}
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export default TransactionHistory;
