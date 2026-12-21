import assert from "node:assert/strict";
import test from "node:test";
import { StdioBridge } from "./server/transport.js";

const reply = { jsonrpc: "2.0", id: 1, result: { text: "Olá" } };
const json = JSON.stringify(reply);

async function forward(contentType, body) {
    const messages = [];
    const bridge = new StdioBridge({ write: message => messages.push(message) });
    const response = new Response(body, { headers: { "content-type": contentType } });
    assert.equal(await bridge.forwardResponse(response), 1);
    assert.deepEqual(messages, [reply]);
}

test("SSE media types are case-insensitive and allow parameters", async () => {
    for (const type of ["text/event-stream", "Text/Event-Stream; charset=utf-8", "TEXT/EVENT-STREAM"]) {
        await forward(type, "data: " + json + "\r\n\r\n");
    }
});

test("a parameter mentioning SSE does not turn a JSON response into a stream", async () => {
    await forward('application/json; note="text/event-stream"', json);
});
