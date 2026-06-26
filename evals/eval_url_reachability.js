const labs = require("../output/labs.json");

const total = labs.length;
const reachable = labs.filter(l => l.verification.lab_url_reachable).length;
const status200 = labs.filter(l => l.verification.lab_url_status_code === 200).length;

console.log("====== URL Reachability Eval ======");
console.log(`Total labs:        ${total}`);
console.log(`Reachable (2xx):   ${reachable} (${((reachable/total)*100).toFixed(1)}%)`);
console.log(`Status 200:        ${status200} (${((status200/total)*100).toFixed(1)}%)`);
console.log(`Unreachable:       ${total - reachable}`);
console.log("===================================");