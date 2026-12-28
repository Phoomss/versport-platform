export function connectSocketIoLive(url) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url);
    let ackSeq = 1;
    const pendingAcks = new Map();
    const listeners = new Map();
    let closed = false;

    const client = {
      get isClosed() {
        return closed;
      },
      on(eventName, fn) {
        if (!listeners.has(eventName)) listeners.set(eventName, []);
        listeners.get(eventName).push(fn);
      },
      emitWithAck(eventName, payload) {
        return new Promise((resAck, rejAck) => {
          const id = ackSeq++;
          const timer = setTimeout(() => {
            pendingAcks.delete(id);
            rejAck(new Error(`Socket.IO ack timeout for ${eventName}`));
          }, 5000);
          pendingAcks.set(id, (data) => {
            clearTimeout(timer);
            resAck(data);
          });
          ws.send(`42/live,${id}${JSON.stringify([eventName, payload])}`);
        });
      },
      close() {
        ws.close();
      },
    };

    const connectTimer = setTimeout(() => reject(new Error('Socket.IO connect timeout')), 5000);

    ws.onmessage = (evt) => {
      const msg = String(evt.data);
      if (msg === '2') {
        ws.send('3'); // Engine.IO pong
        return;
      }
      if (msg.startsWith('0')) {
        ws.send('40/live,'); // Connect to /live namespace
        return;
      }
      if (msg.startsWith('40/live')) {
        clearTimeout(connectTimer);
        resolve(client);
        return;
      }
      if (msg.startsWith('43/live,')) {
        const rest = msg.slice('43/live,'.length);
        const bracketIdx = rest.indexOf('[');
        const id = Number(rest.slice(0, bracketIdx));
        const parsed = JSON.parse(rest.slice(bracketIdx));
        const cb = pendingAcks.get(id);
        if (cb) {
          pendingAcks.delete(id);
          cb(parsed[0]);
        }
        return;
      }
      if (msg.startsWith('42/live,')) {
        const parsed = JSON.parse(msg.slice('42/live,'.length));
        const [eventName, payload] = parsed;
        for (const fn of listeners.get(eventName) ?? []) {
          fn(payload);
        }
      }
    };

    ws.onclose = () => {
      closed = true;
      for (const fn of listeners.get('__close') ?? []) {
        fn();
      }
    };

    ws.onerror = (err) => {
      clearTimeout(connectTimer);
      reject(err);
    };
  });
}
