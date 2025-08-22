'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useReservations } from '@/services/api';
import { Clock, Users, Search, Plus } from 'lucide-react';
import * as dayjs from 'dayjs';

export function ReservationsSidebar() {
  const { data: reservations = [], isLoading } = useReservations();
  const [searchTerm, setSearchTerm] = React.useState('');

  const filteredReservations = reservations.filter(reservation =>
    reservation.guestName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-blue-500';
      case 'checked-in': return 'bg-green-500';
      case 'pending': return 'bg-yellow-500';
      case 'completed': return 'bg-gray-500';
      case 'cancelled': return 'bg-red-500';
      case 'no-show': return 'bg-red-700';
      default: return 'bg-gray-400';
    }
  };

  const formatTime = (dateString: string) => {
    return dayjs(dateString).format('h:mm A');
  };

  const formatDate = (dateString: string) => {
    return dayjs(dateString).format('MMM D');
  };

  if (isLoading) {
    return (
      <div className="w-80 border-l bg-background p-4">
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-20 bg-muted animate-pulse rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-80 border-l bg-background flex flex-col h-full">
      <div className="p-4 border-b">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">Reservations</h2>
          <Button size="sm" variant="outline">
            <Plus className="h-4 w-4 mr-1" />
            New
          </Button>
        </div>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input 
            placeholder="Search guests..." 
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-3">
          {filteredReservations.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-muted-foreground">
                {searchTerm ? 'No reservations found' : 'No reservations today'}
              </div>
            </div>
          ) : (
            filteredReservations.map((reservation) => (
              <Card key={reservation.id} className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-medium">{reservation.guestName}</h3>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Users className="h-3 w-3" />
                        <span>{reservation.partySize} guests</span>
                        <Clock className="h-3 w-3 ml-2" />
                        <span>{formatTime(reservation.startTime)}</span>
                      </div>
                    </div>
                    <Badge variant="outline" className="gap-1">
                      <div className={`w-2 h-2 rounded-full ${getStatusColor(reservation.status)}`} />
                      <span className="capitalize">{reservation.status}</span>
                    </Badge>
                  </div>

                  {reservation.tableId && (
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <span>Table:</span>
                      <Badge variant="secondary">{reservation.tableId}</Badge>
                    </div>
                  )}

                  {reservation.notes && (
                    <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                      {reservation.notes}
                    </p>
                  )}

                  <div className="flex items-center justify-between mt-3 pt-2 border-t">
                    <span className="text-xs text-muted-foreground">
                      {formatDate(reservation.startTime)}
                    </span>
                    <div className="flex gap-1">
                      {reservation.status === 'pending' && (
                        <Button size="sm" variant="outline">
                          Assign Table
                        </Button>
                      )}
                      {reservation.status === 'confirmed' && (
                        <Button size="sm" variant="outline">
                          Check In
                        </Button>
                      )}
                      {reservation.status === 'checked-in' && (
                        <Button size="sm" variant="outline">
                          Complete
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}