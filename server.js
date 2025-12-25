import { WebSocketServer } from "ws";
import http from "http";

const PORT = 8080;

// Lista de eventos permitidos (baseado no quadro)
const ALLOWED_EVENTS = [
  "qrcode.updated",
  "connection.update",
  "messages.set",
  "messages.upsert",
  "messages.update",
  "send.message",
  "contacts.set",
  "contacts.upsert",
  "contacts.update",
  "presence.update",
  "chats.set",
  "chats.update",
  "chats.upsert",
  "chats.delete",
  "groups.upsert",
  "groups.update",
  "group-participants.update",
  "refresh.token",
  "call.upsert",
  "labels.association",
  "labels.edit"
];

// Criar servidor HTTP
const server = http.createServer((req, res) => {

  // Receber webhook
  if (req.method === "POST" && req.url === "/webhook") {
    let body = "";

    req.on("data", chunk => {
      body += chunk.toString();
    });

    req.on("end", () => {
      console.log("?? Webhook recebido:", body);

      let jsonData;
      try {
        jsonData = JSON.parse(body); // tentar converter
      } catch (err) {
        console.log("? JSON inválido recebido no webhook");
        res.writeHead(400);
        return res.end("Invalid JSON");
      }

      const eventType = jsonData.event;

      // Validar se o evento está na lista de eventos permitidos
      if (!ALLOWED_EVENTS.includes(eventType)) {
        console.log("?? Evento ignorado:", eventType);
      } else {
        console.log("? Evento válido recebido:", eventType);

        // Enviar para os WebSocket conectados
        wss.clients.forEach(client => {
          if (client.readyState === 1) {
            client.send(JSON.stringify(jsonData));
          }
        });
      }

      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ status: "ok" }));
    });

    return;
  }

  res.writeHead(404);
  res.end("Not found");
});

// Criar WebSocket atrelado ao servidor HTTP
const wss = new WebSocketServer({ server });

wss.on("connection", (ws) => {
  console.log("?? Cliente conectado via WebSocket");

  ws.send("?? Conectado ao servidor WebSocket + Webhook");

  ws.on("close", () => {
    console.log("?? Cliente desconectado");
  });
});

// Iniciar servidor
server.listen(PORT, () => {
  console.log(`?? Servidor rodando na porta ${PORT}`);
  console.log(`?? Webhook: POST http://localhost:${PORT}/webhook`);
  console.log(`?? WebSocket: ws://localhost:${PORT}`);
});
