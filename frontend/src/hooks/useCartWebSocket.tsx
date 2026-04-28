import { useEffect, useRef, useCallback, useState } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

interface CartUpdateData {
  type: 'created' | 'updated' | 'deleted';
  cartProduct?: any;
  cartProductId?: number;
  cart?: Record<string, any>;
}

interface UseCartWebSocketReturn {
  isConnected: boolean;
  disconnect: () => void;
}

export const useCartWebSocket = (
  cartToken: string | null,
  userId: number | null,
  onCartUpdate: (data: CartUpdateData) => void
): UseCartWebSocketReturn => {
  const clientRef = useRef<Client | null>(null);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const reconnectTimeoutRef = useRef<number | null>(null);
  const isConnectingRef = useRef<boolean>(false);

  const connect = useCallback(() => {
    // Prevent multiple connection attempts
    if (isConnectingRef.current || (clientRef.current && clientRef.current.active)) {
      return;
    }

    isConnectingRef.current = true;
    console.log('🔄 Attempting WebSocket connection...');
    console.log('📋 Connection details:', { cartToken: cartToken?.substring(0, 6) + '...', userId });

    const client = new Client({
      webSocketFactory: () => new SockJS('http://localhost:8080/ws'),
      debug: (str: string) => {
        console.log('🔧 STOMP Debug:', str);
      },
      reconnectDelay: 0,
      heartbeatIncoming: 0,
      heartbeatOutgoing: 0,
      connectHeaders: {
        'cart-token': cartToken || '',
        'user-id': userId?.toString() || ''
      },
    });

    client.onConnect = (frame) => {
      console.log('🟢 WebSocket Connected successfully');
      console.log('📊 Connection frame:', frame);
      setIsConnected(true);
      isConnectingRef.current = false;

      // Clear any reconnection timeout
      if (reconnectTimeoutRef.current) {
        window.clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }

      // Subscribe to cart updates
      try {
        if (userId) {
          const userTopic = `/user/topic/cart-updates`;
          console.log('👤 Subscribing to user topic:', userTopic);
          client.subscribe(userTopic, (message) => {
            console.log('📦 Cart update received (user):', message);
            const data: CartUpdateData = JSON.parse(message.body);
            console.log('📦 Parsed data (user):', data);
            onCartUpdate(data);
          });
        } else if (cartToken) {
          const tokenTopic = `/topic/cart-updates/${cartToken}`;
          console.log('🎫 Subscribing to token topic:', tokenTopic);
          client.subscribe(tokenTopic, (message) => {
            console.log('📦 Cart update received (token):', message);
            const data: CartUpdateData = JSON.parse(message.body);
            console.log('📦 Parsed data (token):', data);
            onCartUpdate(data);
          });
        } else {
          console.warn('⚠️ No userId or cartToken available for subscription');
        }
      } catch (error) {
        console.error('❌ Error subscribing to cart updates:', error);
      }
    };

    client.onStompError = (frame) => {
      console.error('🔴 STOMP error:', frame);
      setIsConnected(false);
      isConnectingRef.current = false;
      scheduleReconnect();
    };

    client.onWebSocketError = (error) => {
      console.error('🔴 WebSocket error:', error);
      setIsConnected(false);
      isConnectingRef.current = false;
      scheduleReconnect();
    };

    client.onDisconnect = (frame) => {
      console.log('🔴 WebSocket Disconnected:', frame?.headers?.['message'] || 'Connection closed');
      setIsConnected(false);
      isConnectingRef.current = false;
      scheduleReconnect();
    };

    clientRef.current = client;
    client.activate();
  }, [cartToken, userId, onCartUpdate]);

  const scheduleReconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) return;

    reconnectTimeoutRef.current = window.setTimeout(() => {
      reconnectTimeoutRef.current = null;
      if (!isConnected && (cartToken || userId)) {
        console.log('🔄 Attempting to reconnect...');
        connect();
      }
    }, 5000);
  }, [connect, isConnected, cartToken, userId]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      window.clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    if (clientRef.current) {
      clientRef.current.deactivate();
      clientRef.current = null;
    }
    
    setIsConnected(false);
    isConnectingRef.current = false;
  }, []);

  useEffect(() => {
    if (cartToken || userId) {
      connect();
    } else {
      disconnect();
    }

    return () => {
      disconnect();
    };
  }, [cartToken, userId, connect, disconnect]);

  return {
    isConnected,
    disconnect
  };
};