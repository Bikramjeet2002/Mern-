import crypto from 'node:crypto';

const COURIERS = ['BlueDart Express', 'Delhivery', 'FedEx Mock Courier'];
const DELIVERY_WINDOW_DAYS = 5;

// Stand-in for a real courier API (Shiprocket/Delhivery/Shippo). Same shape:
// hand over the order, get back a shipment id + human-readable tracking number.
export const mockShippingProvider = {
  async createShipment() {
    const trackingNumber = `TRK${crypto.randomInt(100000000, 999999999)}`;
    const estimatedDelivery = new Date(Date.now() + DELIVERY_WINDOW_DAYS * 24 * 60 * 60 * 1000);
    return {
      shipmentId: `mock_ship_${crypto.randomUUID()}`,
      trackingNumber,
      courierName: COURIERS[crypto.randomInt(0, COURIERS.length)],
      estimatedDelivery,
    };
  },
};
