const { analyze } = require("./analyze");
const emails = require("./data/emails.json");

(async () => {
  let right = 0;
  const queue = [...emails];
  const worker = async () => { for (let e; (e = queue.shift()); ) {
    try {
      const r = await analyze(e);
      const ok = r.label === e.expected;
      right += ok;
      console.log(`${ok ? "PASS" : "FAIL"}  #${e.id} expected ${e.expected}, got ${r.label}`);
    } catch (err) {
      console.log(`ERROR #${e.id} ${err.message}`);
    }
  } };
  await Promise.all(Array.from({ length: 5 }, worker));
  console.log(`\n${right}/${emails.length} labels correct`);
})();
