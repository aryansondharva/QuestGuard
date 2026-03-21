const fetch = require('node-fetch');

async function check() {
  const url = 'https://sepolia.easscan.org/graphql';
  const query = {
    query: `
      query {
        schemaRecords(where: {
          creator: { equals: "0x1BCA39bC78291D43716Ff9a59b4e5526f1Be466a" }
        }) {
          id
          schema
        }
      }
    `
  };

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(query)
    });
    
    const json = await res.json();
    
    if (json.data && json.data.schemaRecords) {
       const match = json.data.schemaRecords.find(s => s.schema.includes("trustScore"));
       if (match) {
           console.log("\n✅ FOUND YOUR UID:");
           console.log("-----------------------------------------");
           console.log(match.id);
           console.log("-----------------------------------------\n");
       } else {
           console.log("No schemas found matching 'trustScore'");
           console.log(json.data.schemaRecords);
       }
    } else {
       console.log("No schemas found or error in response:", json);
    }
  } catch (err) {
    console.error("Fetch error:", err);
  }
}

check();
