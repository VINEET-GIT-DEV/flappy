# Flappy Remote

A real-time, web-based Flappy Bird game where your phone is the controller.

## Features
-   **Zero-Install**: Runs entirely in the browser.
-   **Low Latency**: Optimized WebSocket communication for instant response.
-   **PWA Support**: Install the controller on your phone for a native-like experience (fullscreen, wake lock).
-   **QR Pairing**: Instant connection by scanning a code.

## Setup & Run

### Prerequisites
-   Node.js installed (v14+)
-   A laptop/desktop (Host)
-   A smartphone (Controller)
-   Both devices connected to the internet (or same LAN if server is local)

### Installation
1.  Navigate to the project directory.
2.  Install dependencies:
    ```bash
    npm install
    ```

### Running the Server
1.  Start the server:
    ```bash
    npm start
    ```
2.  The server usually runs on `http://localhost:3000`.

### Playing the Game
1.  **On your Laptop**:
    -   Open a browser to `http://localhost:3000`.
    -   Click **Start Game (Host)**.
    -   You will see a QR Code and a Room Code.

2.  **On your Phone**:
    -   **Option A**: Scan the QR Code shown on the laptop.
    -   **Option B**: Open `http://<YOUR_LAPTOP_IP>:3000` on your phone, click **Connect Phone**, and enter the 4-letter code.
    
    *Note: If running locally, you must use your computer's local IP address (e.g., 192.168.1.x) instead of 'localhost' on your phone.*

3.  **Gameplay**:
    -   Tap the large **FLAP** button on your phone to fly.
    -   Avoid pipes!

## Deployment

### 1. Hosted (Easy)
Since this application uses a Node.js backend for real-time communication (Socket.io), it cannot be hosted on static sites like GitHub Pages. You must use a platform that supports Node.js.

**Recommended Services:**
*   **Render** (Free Tier available)
*   **Railway**
*   **Heroku**
*   **Glitch**

### 2. Manual Deployment
1.  Push this code to a GitHub repository.
2.  Connect your repository to one of the services above.
3.  The build command is usually `npm install` and the start command is `npm start`.

## Contributing
1.  Fork the Project
2.  Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the Branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request

## License
Distributed under the MIT License. See `LICENSE` for more information.

