// src/utils/WebSocketClient.js
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

let client = null;

export const connectWebSocket = (orderId, onUpdate) => {
  if (!client) {
    client = new Client({
      brokerURL: 'ws://localhost:8080/ws',
      webSocketFactory: () => new SockJS('http://localhost:8080/ws'),
    });

    client.onConnect = () => {
      client.subscribe(`/topic/orders/${orderId}`, (message) => {
        const payload = JSON.parse(message.body);
        onUpdate(payload.status);
      });
    };

    client.activate();
  }
};

export const disconnectWebSocket = () => {
  if (client) {
    client.deactivate();
    client = null;
  }
};