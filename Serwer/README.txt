PROJECT ZERO - LAN SERVER
=========================

REQUIREMENTS
- Windows 10/11 PC
- Node.js LTS installed (https://nodejs.org/)
- Phone and PC connected to the same Wi-Fi/LAN

START
1. Keep the complete PROJECT ZERO game folder together.
2. Double-click launchserw.bat in the main game folder.
3. On the first run, allow Node.js through Windows Firewall on Private networks.
4. Read the LAN address printed in the console, for example http://192.168.1.100:8080.
5. Open that address in the phone browser. The game files will load from the PC.
6. Start the game, open Settings > MULTI · LAN, enter the PC address and press CONNECT.

NOTES
- This is a local-network server. It does not expose a public internet server.
- Do not create router port-forwarding rules.
- The current milestone tests hosting and client connection/lobby presence.
  Player movement, weapons, damage and match state are NOT synchronized yet.
- Browser-based automatic LAN discovery is restricted. Use the printed PC IP address
  (or the address saved by the game) for now.
- If the phone cannot connect, check that both devices use the same Wi-Fi and that
  Windows Firewall allows Node.js on Private networks.
- Default port: 8080. Change it in config.json if another app uses that port.
