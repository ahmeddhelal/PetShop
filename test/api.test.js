const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const apiScript = fs.readFileSync(path.join(__dirname, "..", "views", "js", "api.js"), "utf8");
const context = vm.createContext({});
vm.runInContext(apiScript, context);

test("non-JSON Forbidden response explains how to start the Express server", async () => {
  await assert.rejects(
    context.parseApiResponse({
      status: 403,
      text: async () => "Forbidden."
    }),
    /Start PetShop with `npm start` and open http:\/\/localhost:3000/
  );
});

test("JSON API responses remain parseable", async () => {
  const result = await context.parseApiResponse({
    status: 200,
    text: async () => '{"products":[]}'
  });

  assert.deepEqual(JSON.parse(JSON.stringify(result)), { products: [] });
});
