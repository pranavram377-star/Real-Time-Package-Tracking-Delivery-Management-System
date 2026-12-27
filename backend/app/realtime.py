from collections import defaultdict
from fastapi import WebSocket

class ConnectionManager:
    def __init__(self):
        self.connections = defaultdict(list)

    async def connect(self, tracking_number: str, websocket: WebSocket):
        await websocket.accept()
        self.connections[tracking_number].append(websocket)

    def disconnect(self, tracking_number: str, websocket: WebSocket):
        if websocket in self.connections[tracking_number]:
            self.connections[tracking_number].remove(websocket)

    async def broadcast(self, tracking_number: str, payload: dict):
        dead = []
        for ws in self.connections[tracking_number]:
            try:
                await ws.send_json(payload)
            except Exception:
                dead.append(ws)
        for ws in dead:
            self.disconnect(tracking_number, ws)

manager = ConnectionManager()
