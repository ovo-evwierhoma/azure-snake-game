const { app } = require("@azure/functions");
const { CosmosClient } = require("@azure/cosmos");
const crypto = require("crypto");

const client = new CosmosClient(process.env.COSMOS_CONNECTION_STRING);
const container = client.database("SnakeGameDB").container("HighScores");

app.http("scores", {
    methods: ["GET", "POST"],
    authLevel: "anonymous",
    handler: async (request, context) => {
        try {
            if (request.method === "GET") {
                const query = "SELECT TOP 5 c.score, c.completedAt FROM c WHERE c.gameType = 'snake' ORDER BY c.score DESC";
                const { resources } = await container.items.query(query).fetchAll();
                return { status: 200, jsonBody: resources };
            }

            if (request.method === "POST") {
                const body = await request.json();
                const score = Number(body.score);

                if (!Number.isFinite(score) || score <= 0) {
                    return { status: 400, jsonBody: { error: "Valid score > 0 required" } };
                }

                const item = {
                    id: crypto.randomUUID(),
                    gameType: "snake",
                    score: score,
                    completedAt: new Date().toISOString()
                };

                await container.items.create(item);
                return { status: 201, jsonBody: item };
            }
        } catch (err) {
            context.error("Cosmos DB Error:", err);
            return { status: 500, jsonBody: { error: "Database operation failed" } };
        }
    }
});
