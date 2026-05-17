import { LLMock } from "@copilotkit/aimock";

const mock = new LLMock({ port: 4010 });

mock.loadFixtureDir("./mock/fixtures");

await mock.start();
console.log(`aimock listening at ${mock.url}`);

process.on("SIGINT", async () => {
  await mock.stop();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  await mock.stop();
  process.exit(0);
});
