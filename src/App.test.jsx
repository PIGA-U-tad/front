import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('leaflet', () => {
  const Default = function Default() {};
  Default.prototype = { _getIconUrl: () => undefined };
  Default.mergeOptions = () => undefined;
  return { default: { Icon: { Default } } };
});

vi.mock('leaflet-geosearch', () => {
  return {
    GeoSearchControl: function GeoSearchControl() {},
    OpenStreetMapProvider: function OpenStreetMapProvider() {},
  };
});

vi.mock('react-leaflet', async () => {
  const React = (await import('react')).default;

  const MapContainer = ({ children, className }) => (
    <div data-testid="map" className={className}>
      {children}
    </div>
  );

  const TileLayer = () => null;
  const WMSTileLayer = () => null;
  const Popup = ({ children }) => <div>{children}</div>;

  const LayersControl = ({ children }) => <div>{children}</div>;
  LayersControl.BaseLayer = ({ children }) => <div>{children}</div>;
  LayersControl.Overlay = ({ children }) => <div>{children}</div>;

  return {
    MapContainer,
    TileLayer,
    LayersControl,
    WMSTileLayer,
    Popup,
    useMap: () => ({ addControl: () => undefined, removeControl: () => undefined }),
    useMapEvents: () => undefined,
  };
});

import App from './App.jsx';

describe('App', () => {
  it('renders header overlay', () => {
    render(<App />);
    expect(screen.getByText(/visor de capas/i)).toBeInTheDocument();
    expect(screen.getByTestId('map')).toBeInTheDocument();
  });
});
