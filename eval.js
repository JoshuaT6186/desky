const { analyze } = require("./analyze");
const emails = require("./data/emails.json");

(async () => {
  let right = 0;
  for (const e of emails) {
    try {
      const r = await analyze(e);
      const ok = r.label === e.expected;
      right += ok;
      console.log(`${ok ? "PASS" : "FAIL"}  #${e.id} expected ${e.expected}, got ${r.label}`);
    } catch (err) {
      console.log(`ERROR #${e.id} ${err.message}`);
    }
  }
  console.log(`\n${right}/${emails.length} labels correct`);
})();
