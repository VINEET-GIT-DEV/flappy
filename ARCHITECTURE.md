# System Architecture

## Overview
The system consists of three main components:
1.  **Game Host (Laptop/Desktop)**: Runs the game logic and rendering.
2.  **Remote Controller (Mobile Phone)**: Captures user input and sends it to the host.
3.  **Relay Server (Node.js)**: Brokers the connection between Host and Controller using WebSockets.

## Diagram
```mermaid
sequenceDiagram
    participant Phone as Mobile Controller
    participant Server as Realtime Server
    participant Host as Laptop (Game)

    Host->>Server: connect()
    Host->>Server: create_room()
    Server-->>Host: room_created(CODE)
    Host->>Host: Display QR Code

    Phone->>Server: connect()
    Phone->>Server: join_room(CODE)
    Server-->>Phone: joined_room()
    Server-->>Host: controller_connected()

    Note over Phone, Host: Gameplay Phase

    Phone->>Phone: Detect Touch (PointerDown)
    Phone->>Server: emit(input_event, {type: 'flap', ts})
    Server->>Host: emit(input_event, {type: 'flap', ts})
    Host->>Host: Apply Logic (Jump)
    Host->>Host: Render Frame

    Note over Phone, Host: Latency Check
    Phone->>Server: ping()
    Server-->>Phone: ack (pong)
```

## Latency Optimization
1.  **WebSockets (Socket.io)**: Provides a persistent, low-overhead bidirectional channel.
2.  **Binary flow (optional)**: While JSON is used for simplicity, the payload is minimal (`{type: 'flap'}`). The underlying transport upgrades to WebSocket which uses binary framing.
3.  **Local Network Preference**: Latency is lowest when devices are on the same LAN, but the server architecture allows operation over the internet.
4.  **Pointer Events**: Using `pointerdown` instead of `click` avoids the 300ms mobile browser delay.
5.  **Optimized Rendering**: Game logic runs at 60FPS using `requestAnimationFrame` on the host, independent of network frequency.

## Component Details

### Server (Node.js + Socket.io)
-   **Role**: Signaling server and message relay.
-   **State**: Maintains a mapping of Room Codes to Socket IDs.
-   **Security**: Prevents 3rd party joins once a controller is connected.

### Host (Client)
-   **Tech**: HTML5 Canvas, Vanilla JS.
-   **Logic**: Physics engine, Collision detection, Rendering loop.
-   **Sync**: Listens for 'flap' events to trigger velocity changes.

### Controller (Client)
-   **Tech**: HTML, CSS (PWA).
-   **Features**: Haptic feedback, Wake Lock API, Touch optimization.
