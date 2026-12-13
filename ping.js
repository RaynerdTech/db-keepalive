// Logs into each MongoDB Atlas cluster and sends a harmless "ping"
// so Atlas sees activity and doesn't pause the free clusters.
const { MongoClient } = require("mongodb");

const clusters = {
  ClusterSoccer: process.env.SOCCER_URI,
  PixelCluster: process.env.PIXEL_URI,
  Designandbuildhqrecruitment: process.env.DESIGNANDBUILD_URI,
};

(async () => {
  let failed = 0;
  for (const [name, uri] of Object.entries(clusters)) {
    if (!uri) { console.error(`✗ ${name}: secret not set`); failed++; continue; }
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 20000 });
    try {
      await client.connect();
      await client.db("admin").command({ ping: 1 });
      console.log(`✓ ${name}: ok`);
    } catch (e) {
      console.error(`✗ ${name}: ${e.message}`);
      failed++;
    } finally {
      await client.close().catch(() => {});
    }
  }
  process.exit(failed ? 1 : 0);
})();
