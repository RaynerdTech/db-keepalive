// Logs into each MongoDB Atlas cluster and sends a harmless "ping"
// so Atlas sees activity and doesn't pause the free clusters.
const { MongoClient } = require("mongodb");

// Trim stray spaces/quotes that can sneak in when pasting secrets.
const clean = (s) => (s || "").trim().replace(/^['"]+|['"]+$/g, "").trim();

const clusters = {
  ClusterSoccer: clean(process.env.SOCCER_URI),
  PixelCluster: clean(process.env.PIXEL_URI),
  Designandbuildhqrecruitment: clean(process.env.DESIGNANDBUILD_URI),
};

(async () => {
  let failed = 0;
  for (const [name, uri] of Object.entries(clusters)) {
    let client;
    try {
      if (!uri) throw new Error("secret is empty / not set");
      if (!/^mongodb(\+srv)?:\/\//.test(uri))
        throw new Error(`secret doesn't start with mongodb+srv:// (starts with "${uri.slice(0, 6)}...")`);
      client = new MongoClient(uri, { serverSelectionTimeoutMS: 20000 });
      await client.connect();
      await client.db("admin").command({ ping: 1 });
      console.log(`✓ ${name}: ok`);
    } catch (e) {
      console.error(`✗ ${name}: ${e.message}`);
      failed++;
    } finally {
      if (client) await client.close().catch(() => {});
    }
  }
  process.exit(failed ? 1 : 0);
})();
