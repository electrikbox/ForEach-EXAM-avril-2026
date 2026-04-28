import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import { Express } from "express";

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Sportify Pro API",
      version: "1.0.0",
      description: "API REST de gestion de séances de coaching sportif",
    },
    servers: [
      { url: "http://localhost:3000", description: "Serveur de développement" },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
  },
  apis: ["./src/routes/*.ts"],
};

const swaggerSpec = swaggerJsdoc(options);

/**
 * Monte Swagger UI sur l'application Express.
 * Rend la documentation interactive accessible sur /api-docs.
 * @param app - Instance Express sur laquelle monter Swagger
 * @returns void
 */
export function setupSwagger(app: Express): void {
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
}
