PROJECT ZERO - LAN SERVER
=========================

REQUIREMENTS
- Windows 10/11 PC
- Node.js LTS installed (https://nodejs.org/)
- Host PC and phone connected to the same Wi-Fi/LAN

START THE HOST
1. Keep the complete PROJECT ZERO game folder together.
2. Double-click launchserw.bat in the main game folder.
3. On the first run, allow Node.js through Windows Firewall on Private networks.
4. Read the LAN address printed in the console, for example http://192.168.1.100:8080. The address is shown automatically; use its IP and port.

JOIN FROM THE HOST PC
1. Open http://localhost:8080 in the PC browser.
2. Wait for the game files to load, then start a team.
3. Open Settings > MULTI · LAN.
4. Enter 127.0.0.1:8080 and press CONNECT.

JOIN FROM A PHONE
1. Open the LAN address printed by the server in the phone browser.
2. Wait for the game files to load, then start a team.
3. Open Settings > MULTI · LAN.
4. Enter the PC's LAN address and port exactly as printed by the server (for example 192.168.1.100:8080), then press CONNECT.

NOTES
- This is a local-network server. It does not expose a public internet server.
- Do not create router port-forwarding rules.
- The current milestone tests hosting, client connections and connected-player count.
  Player movement, weapons, damage and match state are NOT synchronized yet.
- Browser-based automatic LAN discovery is restricted. Use the printed PC IP address
  for now. The game remembers the last successfully connected server.
- If the phone cannot connect, check that both devices use the same Wi-Fi and that
  Windows Firewall allows Node.js on Private networks.
- Address format: IPv4:PORT (for example 192.168.1.100:8080).
- Allowed port range: 1024-65532. Default port: 8080. Change "port" in config.json if another app uses that port.
- The server refuses to start if the configured port is outside the allowed range.
