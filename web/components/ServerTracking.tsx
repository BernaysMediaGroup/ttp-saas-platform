'use client';

import { useEffect, useState, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { MapPin, Clock, Smartphone } from 'lucide-react';

interface ServerLocation {
  id: string;
  name: string;
  email: string;
  latitude: number;
  longitude: number;
  last_update: string;
  case_id?: string;
  case_number?: string;
  is_active: boolean;
}

export function ServerTracking() {
  const [servers, setServers] = useState<ServerLocation[]>([]);
  const [selectedServer, setSelectedServer] = useState<ServerLocation | null>(null);
  const [loading, setLoading] = useState(true);
  const mapContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchActiveServers();
    subscribeToLocationUpdates();

    return () => {
      // Cleanup subscriptions
      supabase.removeAllChannels();
    };
  }, []);

  const fetchActiveServers = async () => {
    try {
      // Get all active servers with their latest location from service attempts
      const { data: usersData, error: usersError } = await supabase
        .from('users')
        .select('id, first_name, last_name, email')
        .eq('role', 'server')
        .eq('is_active', true);

      if (usersError) throw usersError;

      // Get latest service attempts for each server (most recent locations)
      const serversWithLocations = await Promise.all(
        (usersData || []).map(async (user) => {
          const { data: attemptData } = await supabase
            .from('service_attempts')
            .select(
              `*,
              case_id,
              cases(case_number),
              server_id`
            )
            .eq('server_id', user.id)
            .order('attempt_date', { ascending: false })
            .limit(1)
            .single();

          return {
            id: user.id,
            name: `${user.first_name} ${user.last_name}`,
            email: user.email,
            latitude: attemptData?.latitude || 0,
            longitude: attemptData?.longitude || 0,
            last_update: attemptData?.attempt_date || new Date().toISOString(),
            case_id: attemptData?.case_id,
            case_number: attemptData?.cases?.case_number,
            is_active: true,
          };
        })
      );

      setServers(serversWithLocations.filter((s) => s.latitude !== 0 && s.longitude !== 0));
      setLoading(false);
    } catch (error) {
      console.error('Error fetching servers:', error);
      setLoading(false);
    }
  };

  const subscribeToLocationUpdates = () => {
    const channel = supabase
      .channel('server_locations')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'service_attempts',
        },
        (payload) => {
          // Update server location when new attempt arrives
          const newAttempt = payload.new as any;
          setServers((prev) =>
            prev.map((server) =>
              server.id === newAttempt.server_id
                ? {
                    ...server,
                    latitude: newAttempt.latitude,
                    longitude: newAttempt.longitude,
                    last_update: newAttempt.attempt_date,
                    case_id: newAttempt.case_id,
                  }
                : server
            )
          );
        }
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;

    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;

    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Server Tracking</h2>
        <p className="text-gray-600">Real-time location monitoring of process servers in the field</p>
      </div>

      {servers.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-lg p-8 text-center">
          <Smartphone className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-500">No active servers with location data</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Map placeholder */}
          <div className="lg:col-span-3 bg-white border border-gray-200 rounded-lg overflow-hidden h-96">
            <div
              ref={mapContainerRef}
              className="w-full h-full bg-gray-100 flex items-center justify-center"
            >
              <div className="text-center">
                <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600">Map integration required</p>
                <p className="text-sm text-gray-500 mt-2">
                  Integrate Mapbox, Google Maps, or Leaflet for live tracking
                </p>
              </div>
            </div>
          </div>

          {/* Server list */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-gray-900">Active Servers</h3>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {servers.map((server) => (
                <button
                  key={server.id}
                  onClick={() => setSelectedServer(server)}
                  className={`w-full text-left p-3 rounded-lg border transition-colors ${
                    selectedServer?.id === server.id
                      ? 'bg-blue-50 border-blue-300'
                      : 'bg-white border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <p className="font-medium text-gray-900">{server.name}</p>
                  {server.case_number && (
                    <p className="text-sm text-gray-600">Case: {server.case_number}</p>
                  )}
                  <div className="flex items-center text-xs text-gray-500 mt-1">
                    <Clock className="w-3 h-3 mr-1" />
                    {formatTime(server.last_update)}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Server details */}
      {selectedServer && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">{selectedServer.name}</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Email</p>
              <p className="text-sm font-medium text-gray-900">{selectedServer.email}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Last Update</p>
              <p className="text-sm font-medium text-gray-900">{formatTime(selectedServer.last_update)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Latitude</p>
              <p className="text-sm font-medium text-gray-900">{selectedServer.latitude.toFixed(6)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Longitude</p>
              <p className="text-sm font-medium text-gray-900">{selectedServer.longitude.toFixed(6)}</p>
            </div>
            {selectedServer.case_number && (
              <div className="col-span-2">
                <p className="text-sm text-gray-600">Current Case</p>
                <p className="text-sm font-medium text-gray-900">{selectedServer.case_number}</p>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="font-semibold text-blue-900 mb-2">Next Steps</h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>✓ Integrate Mapbox or Google Maps API for visual tracking</li>
          <li>✓ Add geofencing alerts for case locations</li>
          <li>✓ Implement live websocket updates for instant location changes</li>
          <li>✓ Add server activity timeline and proof of service visualization</li>
        </ul>
      </div>
    </div>
  );
}
