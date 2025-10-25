import { useState, useEffect } from 'react';
import { GoogleMap, LoadScript, DirectionsService, DirectionsRenderer, Marker } from '@react-google-maps/api';
import { supabase } from '../lib/supabase';

const mapContainerStyle = {
  width: '100%',
  height: '100%',
};

const center = {
  lat: 19.4326,
  lng: -99.1332,
};

interface Vehicle {
  id: string;
  name: string;
  plate: string;
  status: string;
}

function MonitorRutas() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [selectedVehicle, setSelectedVehicle] = useState<string | null>(null);
  const [directions, setDirections] = useState<google.maps.DirectionsResult | null>(null);
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [calculateRoute, setCalculateRoute] = useState(false);

  useEffect(() => {
    fetchVehicles();
  }, []);

  const fetchVehicles = async () => {
    const { data, error } = await supabase
      .from('vehicles')
      .select('*')
      .order('name');

    if (data && !error) {
      setVehicles(data);
    }
  };

  const handleCalculateRoute = () => {
    if (origin && destination) {
      setCalculateRoute(true);
    }
  };

  const directionsCallback = (result: google.maps.DirectionsResult | null, status: google.maps.DirectionsStatus) => {
    if (status === 'OK' && result) {
      setDirections(result);
      setCalculateRoute(false);
    } else {
      console.error('Error al calcular la ruta:', status);
      setCalculateRoute(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Monitor de Rutas</h1>
        <p>Visualiza y gestiona las rutas de tus unidades en tiempo real</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '24px', height: 'calc(100vh - 180px)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="card" style={{ marginBottom: 0 }}>
            <h2>Planificar Ruta</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>
                  Unidad
                </label>
                <select
                  value={selectedVehicle || ''}
                  onChange={(e) => setSelectedVehicle(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '6px',
                    border: '1px solid #d1d5db',
                    fontSize: '14px'
                  }}
                >
                  <option value="">Seleccionar unidad</option>
                  {vehicles.map(vehicle => (
                    <option key={vehicle.id} value={vehicle.id}>
                      {vehicle.name} - {vehicle.plate}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>
                  Origen
                </label>
                <input
                  type="text"
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  placeholder="Ciudad de México"
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '6px',
                    border: '1px solid #d1d5db',
                    fontSize: '14px'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>
                  Destino
                </label>
                <input
                  type="text"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="Guadalajara"
                  style={{
                    width: '100%',
                    padding: '10px',
                    borderRadius: '6px',
                    border: '1px solid #d1d5db',
                    fontSize: '14px'
                  }}
                />
              </div>

              <button
                onClick={handleCalculateRoute}
                disabled={!origin || !destination}
                style={{
                  width: '100%',
                  padding: '12px',
                  backgroundColor: '#3b82f6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '14px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  opacity: (!origin || !destination) ? 0.5 : 1
                }}
              >
                Calcular Ruta
              </button>
            </div>
          </div>

          <div className="card" style={{ marginBottom: 0, flex: 1, overflow: 'auto' }}>
            <h2>Unidades Activas</h2>
            <div className="vehicles-list">
              {vehicles.filter(v => v.status === 'active').map(vehicle => (
                <div
                  key={vehicle.id}
                  style={{
                    padding: '12px',
                    background: selectedVehicle === vehicle.id ? '#eff6ff' : '#f9fafb',
                    borderRadius: '8px',
                    border: `1px solid ${selectedVehicle === vehicle.id ? '#3b82f6' : '#e5e7eb'}`,
                    cursor: 'pointer'
                  }}
                  onClick={() => setSelectedVehicle(vehicle.id)}
                >
                  <div style={{ fontWeight: 600, fontSize: '14px', color: '#1f2937' }}>{vehicle.name}</div>
                  <div style={{ fontSize: '13px', color: '#6b7280' }}>{vehicle.plate}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: 0, padding: 0, overflow: 'hidden' }}>
          <LoadScript googleMapsApiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY || 'YOUR_API_KEY_HERE'}>
            <GoogleMap
              mapContainerStyle={mapContainerStyle}
              center={center}
              zoom={12}
            >
              {calculateRoute && origin && destination && (
                <DirectionsService
                  options={{
                    origin: origin,
                    destination: destination,
                    travelMode: google.maps.TravelMode.DRIVING,
                  }}
                  callback={directionsCallback}
                />
              )}

              {directions && (
                <DirectionsRenderer
                  options={{
                    directions: directions,
                  }}
                />
              )}

              {!directions && (
                <Marker position={center} />
              )}
            </GoogleMap>
          </LoadScript>
        </div>
      </div>
    </div>
  );
}

export default MonitorRutas;
