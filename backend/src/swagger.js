
import swaggerJsdoc from "swagger-jsdoc";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const options = {
  definition: {
    openapi: "3.0.3",
    info: {
      title: "Certification Approval Management System API",
      version: "1.0.0",
      description:
        "API documentation for applicant registration, certification requests, and verifier approval."
    },
    servers: [
      {
        url: "/",
        description: "Current server"
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT"
        }
      }
    }
  },
  apis: [
    path.join(__dirname, "routes", "*.js")
  ]
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;
