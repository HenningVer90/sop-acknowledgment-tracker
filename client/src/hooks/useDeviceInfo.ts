import { useEffect, useState } from 'react';

export interface DeviceInfo {
  uuid: string;
  mac?: string;
  name?: string;
  ipAddress?: string;
  userAgent: string;
}

/**
 * Hook to capture device information for acknowledgment tracking
 * Note: MAC address cannot be reliably obtained from browser for privacy reasons
 * UUID is generated using browser fingerprinting
 */
export function useDeviceInfo(): DeviceInfo | null {
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo | null>(null);

  useEffect(() => {
    // Generate or retrieve device UUID
    const getOrCreateUUID = (): string => {
      let uuid = localStorage.getItem('device_uuid');
      if (!uuid) {
        // Generate a UUID v4
        uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
          const r = (Math.random() * 16) | 0;
          const v = c === 'x' ? r : (r & 0x3) | 0x8;
          return v.toString(16);
        });
        localStorage.setItem('device_uuid', uuid);
      }
      return uuid;
    };

    // Get device name from navigator
    const getDeviceName = (): string => {
      const userAgent = navigator.userAgent;
      if (userAgent.includes('Windows')) return 'Windows Device';
      if (userAgent.includes('Mac')) return 'Mac Device';
      if (userAgent.includes('Linux')) return 'Linux Device';
      if (userAgent.includes('Android')) return 'Android Device';
      if (userAgent.includes('iPhone') || userAgent.includes('iPad')) return 'iOS Device';
      return 'Unknown Device';
    };

    // Try to get IP address from a public API
    const getIPAddress = async (): Promise<string | undefined> => {
      try {
        const response = await fetch('https://api.ipify.org?format=json', { mode: 'no-cors' });
        if (response.ok) {
          const data = await response.json();
          return data.ip;
        }
      } catch (error) {
        console.warn('Could not fetch IP address:', error);
      }
      return undefined;
    };

    const initDeviceInfo = async () => {
      const uuid = getOrCreateUUID();
      const name = getDeviceName();
      const userAgent = navigator.userAgent;
      const ipAddress = await getIPAddress();

      setDeviceInfo({
        uuid,
        name,
        userAgent,
        ipAddress,
      });
    };

    initDeviceInfo();
  }, []);

  return deviceInfo;
}
